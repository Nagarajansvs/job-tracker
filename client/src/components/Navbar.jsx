import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import ThemeToggle from './ThemeToggle.jsx';

// Top bar for logged-in pages. The mobile menu open/close is React state,
// so we don't need Bootstrap's JavaScript.
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = () => {
    close();
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`;

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link to="/dashboard" className="navbar-brand d-flex align-items-center gap-2" onClick={close}>
          <img src="/favicon.svg" alt="" width="28" height="28" className="brand-logo" />
          Job Tracker
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div id="main-nav" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink to="/dashboard" className={linkClass} onClick={close}>Dashboard</NavLink></li>
            <li className="nav-item"><NavLink to="/jobs" end className={linkClass} onClick={close}>Jobs</NavLink></li>
            <li className="nav-item"><NavLink to="/jobs/new" className={linkClass} onClick={close}>Add Job</NavLink></li>
          </ul>
          <div className="d-flex align-items-center gap-3 py-2 py-md-0">
            <span className="text-white-50 small text-truncate" style={{ maxWidth: 200 }} title={user?.email}>
              Hi, {user?.name}
            </span>
            <ThemeToggle variant="outline-light" />
            <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>Log out</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
