import { Link, NavLink } from 'react-router-dom';

// For now every link is shown. Once the app knows who is logged in, the links are
// filtered by role.
export default function NavBar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        HustleHub+
      </Link>
      <nav className="nav-links" aria-label="Main">
        <NavLink to="/gigs">Gigs</NavLink>
        <NavLink to="/freelancer/gigs">My gigs</NavLink>
        <NavLink to="/bookings">Bookings</NavLink>
        <NavLink to="/transactions">Payments</NavLink>
        <NavLink to="/freelancer/income">Income</NavLink>
        <NavLink to="/admin/users">Users</NavLink>
        <NavLink to="/login">Log in</NavLink>
        <NavLink to="/register">Register</NavLink>
      </nav>
    </header>
  );
}
