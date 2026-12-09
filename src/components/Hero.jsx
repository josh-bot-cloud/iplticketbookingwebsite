import React from "react";

export default function Hero({ matches, matchesLoading }) {
  const featuredMatch = matches[0];
  const availabilityLabel = matchesLoading
    ? "Loading live seat availability…"
    : featuredMatch
      ? `${featuredMatch.homeCode} vs ${featuredMatch.awayCode} · LIVE`
      : "Live seat availability";
  const availabilityText = matchesLoading
    ? "Loading…"
    : featuredMatch
      ? `${featuredMatch.availableSeats.toLocaleString("en-IN")} seats available`
      : "Unavailable right now";

  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="eyebrow">The biggest cricket party</span>
        <h1>
          Experience the
          <br />
          <span>stadium energy live.</span>
        </h1>
        <p>
          Every cheer, every boundary, every unforgettable moment. Pick a team,
          explore the matchday atmosphere, and plan your next cricket experience.
        </p>
        <div className="hero-actions">
          <a href="#matches" className="btn primary">
            Explore matches <span aria-hidden="true">↘</span>
          </a>
          <a href="#booking" className="btn secondary">
            <span aria-hidden="true">▶</span> Book tickets
          </a>
        </div>
        <p className="demo-caption">
          A fan-made demo experience · No official fixtures or real tickets
        </p>
      </div>
      <div className="hero-art">
        <div className="stadium-orbit orbit-one" aria-hidden="true" />
        <div className="stadium-orbit orbit-two" aria-hidden="true" />
        <div className="hero-ball" aria-hidden="true">IPL</div>
        <div className="hero-art-caption" aria-hidden="true">
          <span>✦</span> SIX TEAMS. ONE LEAGUE.
        </div>
        <div className="hero-score" aria-live="polite">
          <span>{availabilityLabel}</span>
          <strong>{availabilityText}</strong>
        </div>
      </div>
    </section>
  );
}
