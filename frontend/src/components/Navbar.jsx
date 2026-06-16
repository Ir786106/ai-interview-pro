import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="nav-shell">
      <Link className="brand" to="/">
        <span className="brand-mark">AI</span>
        <span>AI Interview</span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/practice">Practice</NavLink>
        <NavLink to="/mcq">MCQ</NavLink>
        <NavLink to="/video">Video</NavLink>
        <NavLink to="/reports">Reports</NavLink>
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <button className="ghost-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link className="primary-btn small" to="/register">Start Free</Link>
          </>
        )}
      </nav>
    </header>
  );
}
