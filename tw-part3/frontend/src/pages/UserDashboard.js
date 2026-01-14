import React, { useState, useEffect } from 'react';
import { eventsAPI, participantsAPI } from '../services/api';
import '../styles/Dashboard.css';

function UserDashboard({ user }) {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const response = await participantsAPI.getUserRegistrations();
      const regIds = response.data.registrations.map((r) => r.event_id);
      
      // Fetch full event details
      const eventPromises = regIds.map((eid) => eventsAPI.getById(eid));
      const eventResponses = await Promise.all(eventPromises);
      const events = eventResponses.map((r) => r.data);
      
      setRegistrations(events);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnregister = async (eventId) => {
    if (window.confirm('Are you sure you want to unregister from this event?')) {
      try {
        // Get participant ID and cancel
        const response = await participantsAPI.getUserRegistrations();
        const participant = response.data.registrations.find((r) => r.event_id === eventId);
        if (participant) {
          await participantsAPI.cancel(participant.id);
          fetchRegistrations();
          alert('Unregistered successfully');
        }
      } catch (error) {
        alert('Error unregistering');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>My Dashboard</h1>
        <p>Welcome back, {user?.full_name}</p>
      </div>

      <div className="dashboard-content">
        <section className="dashboard-section">
          <h2>My Registrations</h2>
          {loading ? (
            <p>Loading your registrations...</p>
          ) : registrations.length > 0 ? (
            <div className="registrations-list">
              {registrations.map((event) => (
                <div key={event.id} className="registration-card">
                  <div className="registration-image">
                    <img
                      src={event.cover_image_url || event.image_url || '/placeholder.jpg'}
                      alt={event.title}
                    />
                  </div>
                  <div className="registration-details">
                    <h3>{event.title}</h3>
                    <p className="event-category">{event.category}</p>
                    <div className="registration-meta">
                      <span>📅 {formatDate(event.start_date)}</span>
                      {event.location && <span>📍 {event.location}</span>}
                      <span className="event-type">{event.event_type}</span>
                    </div>
                  </div>
                  <div className="registration-actions">
                    <a href={`/events/${event.id}`} className="btn-view">
                      View Event
                    </a>
                    <a href={`/events/${event.id}/chat`} className="btn-chat">
                      Chat
                    </a>
                    <button
                      className="btn-unregister"
                      onClick={() => handleUnregister(event.id)}
                    >
                      Unregister
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>You haven't registered for any events yet</p>
              <a href="/events" className="btn-primary">
                Browse Events
              </a>
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <h2>Quick Stats</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{registrations.length}</div>
              <div className="stat-label">Events Registered</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {registrations.filter((e) => new Date(e.end_date) > new Date()).length}
              </div>
              <div className="stat-label">Upcoming</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {registrations.filter((e) => new Date(e.end_date) <= new Date()).length}
              </div>
              <div className="stat-label">Attended</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default UserDashboard;
