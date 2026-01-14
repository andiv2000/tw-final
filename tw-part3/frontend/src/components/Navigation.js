import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Navigation.css';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-icon">📅</span>
          <span className="logo-text">EventHub</span>
        </Link>

        <ul className="nav-menu">
          <li>
            <Link to="/">Home</Link>
          </li>
          <li>
            <Link to="/events">Browse Events</Link>
          </li>
          {user ? (
            <>
              {user.user_type === 'participant' && (
                <>
                  <li>
                    <Link to="/dashboard">My Dashboard</Link>
                  </li>
                </>
              )}
              {user.user_type === 'organizer' && (
                <>
                  <li>
                    <Link to="/organizer">Organizer Dashboard</Link>
                  </li>
                  <li>
                    <Link to="/create-event" className="btn-create">
                      Create Event
                    </Link>
                  </li>
                </>
              )}
              <li className="user-menu">
                <span className="user-name">{user.full_name}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="btn-login">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="btn-register">
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
}

export default Navigation;
