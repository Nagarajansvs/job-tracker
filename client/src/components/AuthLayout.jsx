import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';

// Centered card used by Login, Register, Forgot/Reset password, Verify email.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page position-relative d-flex align-items-center justify-content-center px-3 py-5">
      <ThemeToggle className="position-absolute top-0 end-0 m-3" />
      <div className="w-100" style={{ maxWidth: 420 }}>
        <Link to="/" className="d-flex align-items-center justify-content-center gap-2 mb-4 text-decoration-none">
          <img src="/favicon.svg" alt="" width="36" height="36" />
          <span className="fs-4 fw-semibold text-body">Job Tracker</span>
        </Link>
        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <h1 className="h4 mb-1">{title}</h1>
            {subtitle && <p className="text-muted mb-4">{subtitle}</p>}
            {children}
          </div>
        </div>
        {footer && <div className="text-center mt-3 small">{footer}</div>}
      </div>
    </div>
  );
}
