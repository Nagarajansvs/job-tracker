import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center min-vh-100 px-3">
      <div className="display-1 fw-bold text-primary">404</div>
      <h1 className="h4">Page not found</h1>
      <p className="text-muted">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </div>
  );
}
