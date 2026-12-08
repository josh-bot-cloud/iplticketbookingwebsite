import React, { useState } from "react";
import Hero from "./components/Hero.jsx";
import MatchList from "./components/MatchList.jsx";
import Navbar from "./components/Navbar.jsx";
import "./App.css";

import fireworksImage from "../assets/matches/stadium-fireworks.jpg";
import nightMatchImage from "../assets/matches/night-cricket-match.jpg";

const teams = [
  { code: "CSK", name: "Chennai Super Kings", city: "Chennai" },
  { code: "MI", name: "Mumbai Indians", city: "Mumbai" },
  { code: "RCB", name: "Royal Challengers Bengaluru", city: "Bengaluru" },
  { code: "KKR", name: "Kolkata Knight Riders", city: "Kolkata" },
  { code: "RR", name: "Rajasthan Royals", city: "Jaipur" },
  { code: "SRH", name: "Sunrisers Hyderabad", city: "Hyderabad" }
];

const ticketPrices = [
  { stand: "General Stand", label: "General", price: 1500 },
  { stand: "Premium Stand", label: "Premium", price: 2800 },
  { stand: "VIP Stand", label: "VIP", price: 4500 }
];

const teamColors = {
  CSK: "#f2b51d",
  MI: "#1687ff",
  RCB: "#ed334e",
  KKR: "#a77bff",
  RR: "#ef63a4",
  SRH: "#ff812e"
};

const matches = [
  {
    id: "rcb-mi",
    homeCode: "RCB",
    home: "Royal Challengers Bengaluru",
    awayCode: "MI",
    away: "Mumbai Indians",
    date: "Apr 10, 2027 · sample",
    time: "7:30 PM IST",
    venue: "M. Chinnaswamy Stadium",
    city: "Bengaluru",
    image: fireworksImage,
    imageAlt: "Colorful fireworks above a packed stadium at night",
    imageCaption: "MATCHDAY CELEBRATION"
  },
  {
    id: "csk-kkr",
    homeCode: "CSK",
    home: "Chennai Super Kings",
    awayCode: "KKR",
    away: "Kolkata Knight Riders",
    date: "Apr 11, 2027 · sample",
    time: "7:30 PM IST",
    venue: "M. A. Chidambaram Stadium",
    city: "Chennai",
    image: nightMatchImage,
    imageAlt: "Night cricket match at a packed professional stadium",
    imageCaption: "PRO MATCHDAY ATMOSPHERE"
  },
  {
    id: "rr-srh",
    homeCode: "RR",
    home: "Rajasthan Royals",
    awayCode: "SRH",
    away: "Sunrisers Hyderabad",
    date: "Apr 12, 2027 · sample",
    time: "3:30 PM IST",
    venue: "Sawai Mansingh Stadium",
    city: "Jaipur",
    image: nightMatchImage,
    imageAlt: "Night cricket match at a packed professional stadium",
    imageCaption: "PRO MATCHDAY ATMOSPHERE"
  },
  {
    id: "srh-csk",
    homeCode: "SRH",
    home: "Sunrisers Hyderabad",
    awayCode: "CSK",
    away: "Chennai Super Kings",
    date: "Apr 14, 2027 · sample",
    time: "7:30 PM IST",
    venue: "Rajiv Gandhi International Stadium",
    city: "Hyderabad",
    image: nightMatchImage,
    imageAlt: "Night cricket match at a packed professional stadium",
    imageCaption: "PRO MATCHDAY ATMOSPHERE"
  },
  {
    id: "kkr-rcb",
    homeCode: "KKR",
    home: "Kolkata Knight Riders",
    awayCode: "RCB",
    away: "Royal Challengers Bengaluru",
    date: "Apr 15, 2027 · sample",
    time: "7:30 PM IST",
    venue: "Eden Gardens",
    city: "Kolkata",
    image: fireworksImage,
    imageAlt: "Colorful fireworks above a packed stadium at night",
    imageCaption: "MATCHDAY CELEBRATION"
  },
  {
    id: "mi-rr",
    homeCode: "MI",
    home: "Mumbai Indians",
    awayCode: "RR",
    away: "Rajasthan Royals",
    date: "Apr 16, 2027 · sample",
    time: "7:30 PM IST",
    venue: "Wankhede Stadium",
    city: "Mumbai",
    image: nightMatchImage,
    imageAlt: "Night cricket match at a packed professional stadium",
    imageCaption: "PRO MATCHDAY ATMOSPHERE"
  }
];

const standPrices = Object.fromEntries(
  ticketPrices.map(({ stand, price }) => [stand, price])
);

const initialStandings = [...teams];

function App() {
  const [matchFilter, setMatchFilter] = useState("all");
  const [view, setView] = useState("grid");
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [stand, setStand] = useState("");
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookings, setBookings] = useState([]);

  const selectedMatch = matches.find((match) => match.id === selectedMatchId);
  const pricePerTicket = standPrices[stand] || 0;
  const total = pricePerTicket * ticketCount;

  function selectTeam(code) {
    setMatchFilter(code);
    document.getElementById("matches")?.scrollIntoView({ behavior: "smooth" });
  }

  function submitBooking(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    if (!selectedMatch || !name || !email || !phone || !stand) {
      setBookingMessage("Please complete your details and choose a match and stand.");
      return;
    }

    const booking = {
      name,
      match: `${selectedMatch.homeCode} vs ${selectedMatch.awayCode}`,
      stand,
      ticketCount
    };

    setBookings((currentBookings) => [booking, ...currentBookings]);
    setBookingMessage(
      `Demo booking confirmed, ${name}! Your preview is for ${ticketCount} ${
        ticketCount === 1 ? "ticket" : "tickets"
      } in ${stand} for ${booking.match}. Estimated total: ₹${total.toLocaleString(
        "en-IN"
      )}. No payment was collected and no real ticket was issued.`
    );
  }

  return (
    <>
      <Navbar />
      <main>
        <Hero />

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
          <MatchList
            matches={matches}
            teams={teams}
            teamColors={teamColors}
            ticketPrices={ticketPrices}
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
                {initialStandings.map((team, index) => (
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
                    {match.homeCode} vs {match.awayCode}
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
                {ticketPrices.map(({ stand, label, price }) => (
                  <option value={stand} key={stand}>
                    {label} Stand — ₹{price.toLocaleString("en-IN")} per ticket
                  </option>
                ))}
              </select>

              <button type="submit" className="btn primary">
                Book Tickets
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
              bookings.map((booking, index) => (
                <li key={`${booking.match}-${index}`}>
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
