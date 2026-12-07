
import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">P</span>
          <span>
            <strong>PahayagLumina</strong>
            <small>Campus Paper Workflow</small>
          </span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/articles">Articles</NavLink>
          <NavLink to="/login">Login</NavLink>
          <Link to="/register" className="navbar-register">
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
