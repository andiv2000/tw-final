import React, { useState, useEffect } from 'react';
import { eventsAPI, participantsAPI } from '../services/api';
import '../styles/Dashboard.css';

function OrganizerDashboard({ user }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (selectedEvent) {
      fetchEventParticipants(selectedEvent.id);
    }
  }, [selectedEvent]);

  const fetchEvents = async () => {
    try {
      const response = await eventsAPI.getOrganizerEvents();
      setEvents(response.data.events);
      if (response.data.events.length > 0) {
        setSelectedEvent(response.data.events[0]);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEventParticipants = async (eventId) => {
    try {
      const response = await participantsAPI.getEventParticipants(eventId);
      setParticipants(response.data.participants);
    } catch (error) {
      console.error('Error fetching participants:', error);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await eventsAPI.delete(eventId);
        fetchEvents();
        alert('Event deleted successfully');
      } catch (error) {
        alert('Error deleting event');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="dashboard organizer-dashboard">
      <div className="dashboard-header">
        <h1>Organizer Dashboard</h1>
        <p>Manage your events and participants</p>
        <a href="/create-event" className="btn-primary">
          + Create New Event
        </a>
      </div>

      <div className="dashboard-content">
        {loading ? (
          <p>Loading your events...</p>
        ) : (
          <div className="organizer-layout">
            <div className="events-sidebar">
              <h3>My Events</h3>
              {events.length > 0 ? (
                <div className="events-list">
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className={`event-item ${selectedEvent?.id === event.id ? 'active' : ''}`}
                      onClick={() => setSelectedEvent(event)}
                    >
                      <h4>{event.title}</h4>
                      <p>{formatDate(event.start_date)}</p>
                      <span className="participant-badge">
                        {event.current_participants} registered
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty">No events yet</p>
              )}
            </div>

            {selectedEvent && (
              <div className="event-manager">
                <div className="event-overview">
                  <h2>{selectedEvent.title}</h2>
                  <div className="overview-grid">
                    <div className="overview-card">
                      <div className="overview-value">{selectedEvent.current_participants}</div>
                      <div className="overview-label">Participants</div>
                    </div>
                    <div className="overview-card">
                      <div className="overview-value">
                        {selectedEvent.max_participants || '∞'}
                      </div>
                      <div className="overview-label">Capacity</div>
                    </div>
                    <div className="overview-card">
                      <div className="overview-value">{selectedEvent.status}</div>
                      <div className="overview-label">Status</div>
                    </div>
                  </div>

                  <div className="event-actions-bar">
                    <a href={`/edit-event/${selectedEvent.id}`} className="btn-secondary">
                      Edit Event
                    </a>
                    <a href={`/events/${selectedEvent.id}/chat`} className="btn-secondary">
                      View Chat
                    </a>
                    <button
                      className="btn-danger"
                      onClick={() => handleDeleteEvent(selectedEvent.id)}
                    >
                      Delete Event
                    </button>
                  </div>
                </div>

                <div className="participants-section">
                  <h3>Participants ({participants.length})</h3>
                  {participants.length > 0 ? (
                    <div className="participants-table">
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Attendance Type</th>
                            <th>Payment</th>
                            <th>Registration Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {participants.map((participant) => (
                            <tr key={participant.id}>
                              <td>{participant.user?.full_name}</td>
                              <td>{participant.user?.email}</td>
                              <td>
                                <span className={`status ${participant.status}`}>
                                  {participant.status}
                                </span>
                              </td>
                              <td>{participant.attendance_type}</td>
                              <td>
                                <span className={`payment ${participant.payment_status}`}>
                                  {participant.payment_status}
                                </span>
                              </td>
                              <td>{formatDate(participant.registration_date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p>No participants yet</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrganizerDashboard;
