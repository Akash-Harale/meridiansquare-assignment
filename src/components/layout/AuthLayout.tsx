import React from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  children: React.ReactNode;
}

/**
 * AuthLayout
 * Wraps all auth pages (Sign Up, Login, OTP).
 * Provides centred card, brand header, and footer links.
 */
export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="auth-wrapper">
      {/* Brand */}
      <div className="text-center mb-4">
        <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none">
          <svg width="36" height="36" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="4" fill="#1B3A6B" />
            <path d="M6 20L14 8L22 20H6Z" fill="white" fillOpacity="0.9" />
            <rect x="11" y="15" width="6" height="5" fill="#1B3A6B" />
          </svg>
          <span
            style={{
              fontFamily: 'Helvetica Neue, Arial, sans-serif',
              fontWeight: 700,
              fontSize: '1.125rem',
              color: '#1B3A6B',
              letterSpacing: '-0.01em',
            }}
          >
            MeridianSquare
          </span>
        </Link>
        <p className="text-muted small mt-1 mb-0">
          Regulated Real-World Asset Platform
        </p>
      </div>

      {/* Card */}
      <div className="auth-card">
        <div className="card border shadow-sm">
          <div className="card-body p-4 p-sm-5">{children}</div>
        </div>
      </div>

      {/* Footer */}
      <p className="text-muted small mt-4 text-center">
        &copy; {new Date().getFullYear()} MeridianSquare Global. All rights reserved.
        <br />
        <Link to="/terms" className="text-muted">Terms</Link>
        {' · '}
        <Link to="/privacy" className="text-muted">Privacy</Link>
        {' · '}
        <Link to="/regulatory" className="text-muted">Regulatory Disclosures</Link>
      </p>
    </div>
  );
};
