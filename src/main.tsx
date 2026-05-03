import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

/**
 * Import order matters for CSS cascade:
 *  1. Bootstrap base (resets, utilities, components)
 *  2. Bootstrap icons
 *  3. theme.css  ← our CSS variable overrides — must come AFTER Bootstrap
 *     so our custom properties win the cascade without !important abuse.
 */
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './styles/theme.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
