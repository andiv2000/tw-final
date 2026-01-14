import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import EventSearch from './pages/EventSearch';
import EventDetails from './pages/EventDetails';
import UserDashboard from './pages/UserDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import CreateEvent from './pages/CreateEvent';
import EditEvent from './pages/EditEvent';
import EventChat from './pages/EventChat';
import './styles/App.css';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    
    setLoading(false);
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Router>
      <Navigation user={user} onLogout={handleLogout} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/" /> : <Register onLogin={handleLogin} />} 
          />
          <Route path="/events" element={<EventSearch user={user} />} />
          <Route path="/events/:id" element={<EventDetails user={user} />} />
          <Route 
            path="/dashboard" 
            element={user && user.user_type === 'participant' ? <UserDashboard user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/organizer" 
            element={user && user.user_type === 'organizer' ? <OrganizerDashboard user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/create-event" 
            element={user && user.user_type === 'organizer' ? <CreateEvent user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/edit-event/:id" 
            element={user && user.user_type === 'organizer' ? <EditEvent user={user} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/events/:id/chat" 
            element={user ? <EventChat user={user} /> : <Navigate to="/login" />} 
          />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
