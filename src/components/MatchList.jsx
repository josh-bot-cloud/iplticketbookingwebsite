import React from "react";
import MatchCard from "./MatchCard.jsx";

export default function MatchList({
  matches,
  teams,
  teamColors,
  ticketPrices,
  selectedMatchId,
  onSelectMatch,
  filter,
  onFilterChange,
  view,
  onViewChange
}) {
  const visibleMatches =
    filter === "all"
      ? matches
      : matches.filter(
          (match) => match.homeCode === filter || match.awayCode === filter
        );

  return (
    <>
      <div className="schedule-toolbar" aria-label="Match schedule controls">
        <label htmlFor="teamFilter">Filter by team</label>
        <select
          id="teamFilter"
          value={filter}
          onChange={(event) => onFilterChange(event.target.value)}
        >
          <option value="all">All teams</option>
          {teams.map((team) => (
            <option key={team.code} value={team.code}>
              {team.name}
            </option>
          ))}
        </select>
        <div className="view-controls" role="group" aria-label="Match display style">
          {["grid", "list"].map((display) => (
            <button
              className={`view-button${view === display ? " is-active" : ""}`}
              type="button"
              aria-pressed={view === display}
              key={display}
              onClick={() => onViewChange(display)}
            >
              {display === "grid" ? "Grid View" : "List View"}
            </button>
          ))}
        </div>
      </div>

      <div className={`match-grid${view === "list" ? " is-list" : ""}`}>
        {visibleMatches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            teamColors={teamColors}
            ticketPrices={ticketPrices}
            selected={selectedMatchId === match.id}
            onSelect={onSelectMatch}
          />
        ))}
      </div>
      {visibleMatches.length === 0 && (
        <p className="empty-schedule" role="status">
          No sample matches are listed for this team yet.
        </p>
      )}
    </>
  );
}
