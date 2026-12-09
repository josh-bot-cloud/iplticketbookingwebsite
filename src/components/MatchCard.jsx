import React from "react";

const teamLogoPaths = {
  CSK: "M24 4 29 17 43 18 32 27 36 41 24 33 12 41 16 27 5 18 19 17Z",
  MI: "M24 5C16 15 12 20 12 27a12 12 0 0 0 24 0c0-7-4-12-12-22Z",
  RCB: "M24 5 29 15 40 11 36 23 43 30 31 32 29 43 21 35 10 40 13 28 5 21 17 18Z",
  KKR: "M11 35 15 12 24 19 33 12 37 35 24 42Z",
  RR: "M8 35V15l9 8 7-13 7 13 9-8v20Z",
  SRH: "M24 5c4 8 11 13 9 23a10 10 0 0 1-19 0c0-5 3-9 6-13 0 5 2 7 4 8 3-5 2-11 0-18Z"
};

function TeamBadge({ code, name, teamColors }) {
  return (
    <span className="team-side">
      <span
        className="team-emblem"
        style={{ "--team-color": teamColors[code] }}
        aria-hidden="true"
      >
        <svg className="team-emblem-icon" viewBox="0 0 48 48">
          <path d={teamLogoPaths[code]} />
        </svg>
        <strong>{code}</strong>
      </span>
      <strong>{name}</strong>
      <small>{code}</small>
    </span>
  );
}

export default function MatchCard({
  match,
  selected,
  onSelect,
  teamColors,
  standOptions
}) {
  return (
    <button
      className={`fixture-card${selected ? " selected" : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(match.id)}
    >
      <span
        className="fixture-photo"
        style={{
          "--home-color": teamColors[match.homeCode],
          "--away-color": teamColors[match.awayCode]
        }}
      >
        <img src={match.image} alt={match.imageAlt} loading="lazy" />
        <span className="fixture-photo-caption">{match.imageCaption}</span>
      </span>
      <span className="fixture-topline">
        <span>UPCOMING SAMPLE · {match.homeCode} vs {match.awayCode}</span>
        <span className="sample-dot">SAMPLE</span>
      </span>
      <span className="matchup">
        <TeamBadge
          code={match.homeCode}
          name={match.home}
          teamColors={teamColors}
        />
        <span className="versus">VS</span>
        <TeamBadge
          code={match.awayCode}
          name={match.away}
          teamColors={teamColors}
        />
      </span>
      <span className="match-meta">
        <span>
          <i aria-hidden="true">◷</i>
          <span>
            <strong>{match.date}</strong>
            <small>{match.time}</small>
          </span>
        </span>
        <span>
          <i aria-hidden="true">⌖</i>
          <span>
            <strong>{match.venue}</strong>
            <small>{match.city}</small>
          </span>
        </span>
      </span>
      <span className="fixture-bottom">
        <span className="fixture-prices">
          <strong>Ticket prices / ticket</strong>
          <small>
            {standOptions
              .map(
                ({ label, stand }) =>
                  `${label} ₹${Number(match.prices[stand]).toLocaleString("en-IN")}`
              )
              .join(" · ")}
          </small>
          <small>{match.availableSeats.toLocaleString("en-IN")} seats available</small>
        </span>
        <span className="fixture-link">Choose match ↗</span>
      </span>
    </button>
  );
}
