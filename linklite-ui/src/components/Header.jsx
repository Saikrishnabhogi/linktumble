import { useState } from 'react';

export const ChainLogo = () => (
  <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path
      d="M10 13a5 5 0 0 0 7.5 4.5H17a5 5 0 0 0 7.5-4.5h0a5 5 0 0 0-7.5-4.5h0a5 5 0 0 0-7.5 4.5ZM13 3a6 6 0 0 0-6 6v3a6 6 0 0 0 12 0v-3a6 6 0 0 0-6-6ZM19 21a6 6 0 0 0 6-6v-3a6 6 0 0 0-12 0v3a6 6 0 0 0 6 6Z"
      stroke="#A3D900"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const NAV_ITEMS = [
  { key: 'home', label: 'Home' },
  { key: 'links', label: 'My Links' },
  { key: 'about', label: 'About' },
];

export default function Header({ activeView, onChangeView }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (key) => {
    onChangeView(key);
    setIsMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-inner">
        <button
          className="logo"
          type="button"
          onClick={() => handleNavClick('home')}
          aria-label="LinkTumble home"
        >
          <ChainLogo />
          <span className="logo-text">Link<span className="lime">Tumble</span></span>
        </button>

        <nav className={`nav ${isMenuOpen ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`nav-link ${activeView === item.key ? 'active' : ''}`}
              type="button"
              onClick={() => handleNavClick(item.key)}
              aria-pressed={activeView === item.key}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          className="menu-toggle"
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <span className="hamburger" />
          <span className="sr-only">Menu</span>
        </button>
      </div>
    </header>
  );
}
