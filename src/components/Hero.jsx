import React from "react";

export default function Hero() {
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
      <div className="hero-art" aria-hidden="true">
        <div className="stadium-orbit orbit-one" />
        <div className="stadium-orbit orbit-two" />
        <div className="hero-ball">IPL</div>
        <div className="hero-art-caption">
          <span>✦</span> SIX TEAMS. ONE LEAGUE.
        </div>
        <div className="hero-score">
          <span>THE NEXT MATCHDAY</span>
          <strong>STARTS HERE</strong>
        </div>
      </div>
    </section>
  );
}
