import React, { useEffect, useMemo, useState } from "react";
import Hero from "./components/Hero.jsx";
import MatchList from "./components/MatchList.jsx";
import Navbar from "./components/Navbar.jsx";
import { supabase, supabaseConfigError } from "./supabase.js";
import "./App.css";

import fireworksImage from "../assets/matches/stadium-fireworks.jpg";
import nightMatchImage from "../assets/matches/night-cricket-match.jpg";

const standOptions = [
  { stand: "General Stand", label: "General", priceColumn: "general_price" },
  { stand: "Premium Stand", label: "Premium", priceColumn: "premium_price" },
  { stand: "VIP Stand", label: "VIP", priceColumn: "vip_price" }
];

const teamColors = {
  CSK: "#f2b51d",
  MI: "#1687ff",
  RCB: "#ed334e",
  KKR: "#a77bff",
  RR: "#ef63a4",
  SRH: "#ff812e"
};

const matchDateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Kolkata"
});

const matchTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata"
});

function mapMatch(row) {
  const isRcbMatch = row.home_code === "RCB" || row.away_code === "RCB";
  const matchDate = new Date(row.match_date);

  return {
    id: row.id,
    homeCode: row.home_code,
    home: row.home_team,
    awayCode: row.away_code,
    away: row.away_team,
    date: `${matchDateFormatter.format(matchDate)} · sample`,
    time: `${matchTimeFormatter.format(matchDate)} IST`,
    venue: row.venue,
    city: row.city,
    availableSeats: row.available_seats,
    image: isRcbMatch ? fireworksImage : nightMatchImage,
    imageAlt: isRcbMatch
      ? "Colorful fireworks above a packed stadium at night"
      : "Night cricket match at a packed professional stadium",
    imageCaption: isRcbMatch
      ? "MATCHDAY CELEBRATION"
      : "PRO MATCHDAY ATMOSPHERE",
    prices: Object.fromEntries(
      standOptions.map(({ stand, priceColumn }) => [stand, row[priceColumn]])
    )
  };
}

function App() {
  const [matchFilter, setMatchFilter] = useState("all");
  const [view, setView] = useState("grid");
  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [matchesError, setMatchesError] = useState("");
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [stand, setStand] = useState("");
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (!supabase) {
      setMatchesError(supabaseConfigError);
      setMatchesLoading(false);
      return undefined;
    }

    let active = true;
    const fetchMatches = async (initialLoad = false) => {
      if (initialLoad && active) {
        setMatchesLoading(true);
      }

      try {
        const { data, error } = await supabase
          .from("matches")
          .select("*")
          .order("match_date", { ascending: true });

        if (error) {
          throw error;
        }

        if (active) {
          setMatches(data.map(mapMatch));
          setMatchesError("");
        }
      } catch (error) {
        console.error("Could not load matches from Supabase.", error);
        if (active) {
          setMatchesError(error.message || "Could not load matches.");
        }
      } finally {
        if (initialLoad && active) {
          setMatchesLoading(false);
        }
      }
    };

    void fetchMatches(true);

    const channel = supabase
      .channel("matches-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches" },
        () => {
          void fetchMatches();
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          const message = "Live match updates could not be connected.";
          console.error(message, status);
          if (active) {
            setMatchesError(message);
          }
        }
      });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const teams = useMemo(() => {
    const teamsByCode = new Map();
    matches.forEach((match) => {
      const homeTeam = teamsByCode.get(match.homeCode);
      teamsByCode.set(match.homeCode, {
        ...homeTeam,
        code: match.homeCode,
        name: match.home,
        city: match.city
      });
      if (!teamsByCode.has(match.awayCode)) {
        teamsByCode.set(match.awayCode, {
          code: match.awayCode,
          name: match.away,
          city: ""
        });
      }
    });
    return Array.from(teamsByCode.values());
  }, [matches]);

  const selectedMatch = matches.find((match) => match.id === selectedMatchId);
  const pricePerTicket = selectedMatch?.prices[stand] || 0;
  const total = pricePerTicket * ticketCount;

  function selectTeam(code) {
    setMatchFilter(code);
    document.getElementById("matches")?.scrollIntoView({ behavior: "smooth" });
  }

  async function submitBooking(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const ticketQuantity = Number(formData.get("ticketCount"));

    if (
      !selectedMatch ||
      name.length < 2 ||
      name.length > 80 ||
      !email ||
      !/^[0-9+()\s-]{7,20}$/.test(phone) ||
      !stand ||
      !selectedMatch.prices[stand] ||
      !Number.isInteger(ticketQuantity) ||
      ticketQuantity < 1 ||
      ticketQuantity > 5
    ) {
      setBookingMessage("Please complete your details and choose a match and stand.");
      return;
    }

    if (!supabase) {
      setBookingMessage(supabaseConfigError);
      return;
    }

    if (ticketQuantity > selectedMatch.availableSeats) {
      setBookingMessage("There are not enough seats available for this match.");
      return;
    }

    setBookingInProgress(true);
    setBookingMessage("");
    try {
      const { data, error } = await supabase.rpc("book_tickets", {
        p_match_id: selectedMatch.id,
        p_customer_name: name,
        p_customer_email: email,
        p_customer_phone: phone,
        p_ticket_count: ticketQuantity,
        p_stand_category: stand
      });

      if (error) {
        throw error;
      }

      const result = Array.isArray(data) ? data[0] : data;
      if (!result) {
        throw new Error("Supabase did not return a booking confirmation.");
      }

      const booking = {
        id: result.booking_id,
        name,
        match: `${selectedMatch.homeCode} vs ${selectedMatch.awayCode}`,
        stand,
        ticketCount: ticketQuantity
      };
      setBookings((currentBookings) => [booking, ...currentBookings]);
      setMatches((currentMatches) =>
        currentMatches.map((match) =>
          match.id === result.match_id
            ? { ...match, availableSeats: result.available_seats }
            : match
        )
      );
      setBookingMessage(
        `Booking confirmed, ${name}! ${ticketQuantity} ${
          ticketQuantity === 1 ? "ticket" : "tickets"
        } in ${stand} for ${booking.match}. Total: ₹${Number(
          result.total_price
        ).toLocaleString("en-IN")}.`
      );
    } catch (error) {
      console.error("Could not complete the ticket booking.", error);
      setBookingMessage(error.message || "Booking failed. Please try again.");
    } finally {
      setBookingInProgress(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero matches={matches} matchesLoading={matchesLoading} />

        <section className="notice-strip" aria-label="Schedule information">
          <span className="notice-icon" aria-hidden="true">i</span>
          <p>
            <strong>Fixture notice:</strong> Matchups on this page are examples.
            Official fixtures, dates, venues, and prices have not been verified.
          </p>
          <a href="#matches">
            Explore schedule <span aria-hidden="true">→</span>
          </a>
        </section>

        <section id="matches" className="matches-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Coming up</span>
              <h2>Upcoming matches</h2>
              <p>
                Browse sample fixtures for 2027. Dates and matchups are
                illustrative, not official IPL announcements.
              </p>
            </div>
            <span className="section-status"><i /> UPCOMING SAMPLE LISTINGS</span>
          </div>
          {matchesLoading && <p role="status">Loading matches from Supabase…</p>}
          {matchesError && <p role="alert">{matchesError}</p>}
          <MatchList
            matches={matches}
            teams={teams}
            teamColors={teamColors}
            standOptions={standOptions}
            selectedMatchId={selectedMatchId}
            onSelectMatch={(matchId) => {
              setSelectedMatchId(matchId);
              setBookingMessage("");
            }}
            filter={matchFilter}
            onFilterChange={setMatchFilter}
            view={view}
            onViewChange={setView}
          />
          <div className="filter-panel">
            <p>
              {selectedMatch
                ? `${selectedMatch.homeCode} vs ${selectedMatch.awayCode} selected. Continue to the booking form.`
                : "Select a sample matchup from the lineup or in the booking form."}
            </p>
            <a href="#booking" className="btn primary">
              Continue to booking <span aria-hidden="true">↗</span>
            </a>
          </div>
          <p id="matchDetails" aria-live="polite">
            {selectedMatch
              ? `${selectedMatch.home} vs ${selectedMatch.away} · ${selectedMatch.date} · ${selectedMatch.time} · ${selectedMatch.venue}, ${selectedMatch.city}`
              : "Choose one of the sample matchups above to see its details."}
          </p>
        </section>

        <section className="points-section" id="points-table">
          <div className="section-heading">
            <div>
              <span className="section-kicker">The race for the playoffs</span>
              <h2>Points table</h2>
              <p>
                Illustrative standings for this fan-made demo — not current
                official results.
              </p>
            </div>
            <span className="section-status">SAMPLE STANDINGS</span>
          </div>
          <div className="table-wrap">
            <table className="points-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Team</th>
                  <th scope="col">P</th>
                  <th scope="col">W</th>
                  <th scope="col">L</th>
                  <th scope="col">NRR</th>
                  <th scope="col">Pts</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team, index) => (
                  <tr key={team.code}>
                    <td>{index + 1}</td>
                    <th scope="row">
                      <span className="table-team">
                        <i className={`team-dot ${team.code.toLowerCase()}`} />
                        {team.name}
                      </span>
                    </th>
                    <td>0</td><td>0</td><td>0</td><td>—</td><td>0</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="teams-section" id="teams">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Pick your side</span>
              <h2>Six teams. One passion.</h2>
              <p>Choose a team to find a sample matchup featuring them.</p>
            </div>
            <span className="section-status">SAMPLE TEAMS</span>
          </div>
          <div className="team-grid">
            {teams.map((team) => (
              <article className="team-card" key={team.code}>
                <span className="team-card-code">{team.code}</span>
                <span className="team-card-star" aria-hidden="true">✦</span>
                <span className="team-card-emblem">{team.code}</span>
                <h3>{team.name}</h3>
                <p>{team.city}</p>
                <button
                  className="team-select"
                  type="button"
                  onClick={() => selectTeam(team.code)}
                >
                  View sample match ↗
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="booking" id="booking">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Your matchday starts here</span>
              <h2>Plan your experience</h2>
            </div>
            <span className="section-status">DEMO BOOKING ONLY</span>
          </div>
          <div className="booking-container">
            <form className="booking-form" onSubmit={submitBooking}>
              <p className="form-intro">
                Choose a sample match, stand, and ticket quantity to preview
                your booking total.
              </p>
              <label htmlFor="match">Choose a Match:</label>
              <select
                id="match"
                name="match"
                value={selectedMatchId}
                onChange={(event) => {
                  setSelectedMatchId(event.target.value);
                  setBookingMessage("");
                }}
                required
              >
                <option value="">-- Select Match --</option>
                {matches.map((match) => (
                  <option value={match.id} key={match.id}>
                    {match.homeCode} vs {match.awayCode} · {match.availableSeats} seats
                  </option>
                ))}
              </select>

              <label htmlFor="name">Name:</label>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                placeholder="Enter your full name"
                minLength="2"
                maxLength="80"
                required
              />

              <label htmlFor="email">Email:</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                placeholder="Enter your email address"
                maxLength="254"
                required
              />

              <label htmlFor="phone">Phone Number:</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                autoComplete="tel"
                placeholder="Enter your phone number"
                minLength="7"
                maxLength="20"
                pattern={"[0-9+\\s\\(\\)\\-]{7,20}"}
                title="Enter 7 to 20 characters using digits, spaces, +, parentheses, or hyphens."
                required
              />

              <label htmlFor="ticketCount">Number of Tickets:</label>
              <input
                type="number"
                id="ticketCount"
                name="ticketCount"
                min="1"
                max="5"
                step="1"
                value={ticketCount}
                onChange={(event) =>
                  setTicketCount(Math.min(5, Math.max(1, Number(event.target.value) || 1)))
                }
                required
              />

              <label htmlFor="stand">Stand Category:</label>
              <select
                id="stand"
                name="stand"
                value={stand}
                onChange={(event) => setStand(event.target.value)}
                required
              >
                <option value="">-- Select Stand Category --</option>
                {standOptions.map(({ stand, label }) => (
                  <option value={stand} key={stand}>
                    {label} Stand — ₹
                    {Number(selectedMatch?.prices[stand] || 0).toLocaleString("en-IN")} per ticket
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="btn primary"
                disabled={bookingInProgress || matchesLoading || !selectedMatch}
              >
                {bookingInProgress ? "Booking…" : "Book Tickets"}
              </button>
              <p className="form-status" role="status" aria-live="polite">
                {bookingMessage}
              </p>
            </form>

            <aside className="summary">
              <span className="section-kicker">Your selection</span>
              <h3>Booking summary</h3>
              {selectedMatch && stand ? (
                <p aria-live="polite" aria-atomic="true">
                  <strong>{selectedMatch.homeCode} vs {selectedMatch.awayCode}</strong>
                  <br />
                  {ticketCount} {ticketCount === 1 ? "ticket" : "tickets"} · {stand}
                  <br />
                  ₹{pricePerTicket.toLocaleString("en-IN")} each × {ticketCount}
                  <br />
                  <strong>Estimated total: ₹{total.toLocaleString("en-IN")}</strong>
                  <br />
                  {selectedMatch.availableSeats.toLocaleString("en-IN")} seats currently available
                </p>
              ) : (
                <p aria-live="polite" aria-atomic="true">
                  Select a match and stand to see your booking summary.
                </p>
              )}
              <p className="demo-caption">
                Demo prices only. No payment is collected and no real ticket is issued.
              </p>
            </aside>
          </div>
        </section>

        <section id="my-bookings">
          <h2>Recent demo bookings</h2>
          <ul id="my-bookings-list">
            {bookings.length === 0 ? (
              <li>No bookings yet. Your recent ticket confirmations will appear here.</li>
            ) : (
              bookings.map((booking) => (
                <li key={booking.id}>
                  {booking.name} · {booking.ticketCount}{" "}
                  {booking.ticketCount === 1 ? "ticket" : "tickets"} for{" "}
                  {booking.match} · {booking.stand} · Demo only
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="guidelines" id="guidelines">
          <div className="section-heading">
            <div>
              <span className="section-kicker">Know the game</span>
              <h2>Guidelines &amp; tournament format</h2>
              <p>A quick guide to the rules, matchday, and league structure.</p>
            </div>
          </div>
          <div className="guideline-container">
            <article className="guideline-card">
              <h3>IPL rules</h3>
              <ul>
                <li>Each side bats for up to 20 overs.</li>
                <li>Standard limited-overs laws apply, including powerplays.</li>
                <li>Teams earn points for wins; ties and no-results follow competition rules.</li>
                <li>Follow venue entry, security, and ticket conditions on matchday.</li>
              </ul>
            </article>
            <article className="guideline-card">
              <h3>Match format</h3>
              <ul>
                <li>Two teams play one innings each in a T20 league fixture.</li>
                <li>Each innings has a maximum of 20 six-ball overs.</li>
                <li>A tied knockout match may use a Super Over under tournament rules.</li>
                <li>Play may be adjusted for weather under the competition&apos;s playing conditions.</li>
              </ul>
            </article>
            <article className="guideline-card">
              <h3>Tournament information</h3>
              <ul>
                <li>League standings are decided by points, with net run rate used as a tie-breaker.</li>
                <li>The top sides progress to the playoff stage.</li>
                <li>Official schedules, standings, and venue policies can change.</li>
                <li>This page is an independent fan-made demo, not an official IPL source.</li>
              </ul>
            </article>
          </div>
        </section>
      </main>
      <footer id="contact">
        <a className="brand" href="#home" aria-label="IPL Arena home">
          <span className="brand-mark">IPL</span>
          <span className="brand-name">
            TICKET <strong>ARENA</strong>
          </span>
        </a>
        <p>Fan-made demo experience · Not affiliated with the IPL or any team.</p>
      </footer>
    </>
  );
}

export default App;
