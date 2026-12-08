import React, { useState } from "react";

const links = [
  { href: "#home", label: "Home" },
  { href: "#matches", label: "Matches" },
  { href: "#teams", label: "Teams" },
  { href: "#contact", label: "Contact" }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header>
      <nav
        className={menuOpen ? "menu-open" : ""}
        aria-label="Main navigation"
      >
        <a className="brand" href="#home" aria-label="IPL Arena home" onClick={closeMenu}>
          <span className="brand-mark">IPL</span>
          <span className="brand-name">
            TICKET <strong>ARENA</strong>
          </span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primaryNav"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>
        <ul className="nav-links" id="primaryNav">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a className="nav-cta" href="#booking" onClick={closeMenu}>
              Book Tickets <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
