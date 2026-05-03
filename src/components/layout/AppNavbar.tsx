import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

interface NavbarProps {
  isAuthenticated?: boolean;
  userName?: string;
}

/**
 * AppNavbar
 * Top navigation bar. Fully Bootstrap-driven.
 * Conditionally renders auth vs post-login states.
 */
export const AppNavbar: React.FC<NavbarProps> = ({
  isAuthenticated = false,
  userName,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('ms_token');
    localStorage.removeItem('ms_user');
    navigate('/login');
  };

  const navLinkClass = (path: string) =>
    `nav-link ${location.pathname === path ? 'active fw-semibold' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg sticky-top">
      <div className="container">
        {/* Brand */}
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="4" fill="#1B3A6B" />
            <path d="M6 20L14 8L22 20H6Z" fill="white" fillOpacity="0.9" />
            <rect x="11" y="15" width="6" height="5" fill="#1B3A6B" />
          </svg>
          <span>MeridianSquare</span>
        </Link>

        {/* Mobile toggler */}
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-5`} />
        </button>

        {/* Nav links */}
        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          {isAuthenticated ? (
            <>
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                <li className="nav-item">
                  <Link to="/properties" className={navLinkClass('/properties')}>
                    Properties
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/portfolio" className={navLinkClass('/portfolio')}>
                    Portfolio
                  </Link>
                </li>
              </ul>

              <div className="d-flex align-items-center gap-3">
                <div className="dropdown">
                  <button
                    className="btn btn-link text-dark d-flex align-items-center gap-2 text-decoration-none p-0"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <div
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                      style={{ width: 32, height: 32, fontSize: '0.75rem', fontWeight: 700 }}
                    >
                      {userName ? userName.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="d-none d-lg-inline small fw-medium">{userName}</span>
                    <i className="bi bi-chevron-down small" />
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow-sm border">
                    <li>
                      <span className="dropdown-item-text small text-muted">{userName}</span>
                    </li>
                    <li><hr className="dropdown-divider my-1" /></li>
                    <li>
                      <Link to="/profile" className="dropdown-item small">
                        <i className="bi bi-person me-2" />Profile
                      </Link>
                    </li>
                    <li>
                      <button className="dropdown-item small text-danger" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2" />Sign out
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <div className="ms-auto d-flex align-items-center gap-2">
              <Link to="/login" className="btn btn-outline-primary btn-sm">
                Sign in
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
