import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { DEPARTMENTS } from '../api/catalog.js';

export default function Header() {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  function submitSearch(event) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <button
          type="button"
          className="icon-button site-header__menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </svg>
        </button>

        <Link to="/" className="brand" aria-label="Lumen home">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Lumen</span>
        </Link>

        <nav className="site-nav" aria-label="Departments">
          <NavLink to="/" end className="site-nav__link">
            Shop all
          </NavLink>
          {DEPARTMENTS.slice(0, 4).map((department) => (
            <Link key={department.slug} to={`/?category=${department.slug}`} className="site-nav__link">
              {department.label}
            </Link>
          ))}
        </nav>

        <form className="search" role="search" onSubmit={submitSearch}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="search__icon">
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
            <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the store"
            aria-label="Search the store"
          />
        </form>

        <Link to="/cart" className="cart-button" aria-label={`Cart, ${count} items`}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path
              d="M4 7h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 7z"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
            />
            <path d="M9 7a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
          {count > 0 ? <span className="cart-button__count">{count}</span> : null}
        </Link>
      </div>

      {menuOpen ? (
        <div className="mobile-menu">
          <form className="search search--mobile" role="search" onSubmit={submitSearch}>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the store"
              aria-label="Search the store"
            />
          </form>
          <Link to="/" className="mobile-menu__link">
            Shop all
          </Link>
          {DEPARTMENTS.map((department) => (
            <Link key={department.slug} to={`/?category=${department.slug}`} className="mobile-menu__link">
              {department.label}
            </Link>
          ))}
        </div>
      ) : null}
    </header>
  );
}
