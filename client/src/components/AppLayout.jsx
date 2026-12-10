import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';

// Layout for logged-in pages: navbar on top, page content below.
export default function AppLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>
      <footer className="text-center text-muted small py-3">
        Job Tracker &middot; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
