import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { eventsAPI, participantsAPI } from '../services/api';
import TicketBuying from '../components/TicketBuying';
import '../styles/EventDetails.css';
import '../styles/Modal.css';

function EventDetails({ user }) {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showTicketBuying, setShowTicketBuying] = useState(false);

  useEffect(() => {
    fetchEvent();
    fetchParticipants();
  }, [id]);

  useEffect(() => {
    if (user && event) {
      checkRegistration();
    }
  }, [user, event]);

  const fetchEvent = async () => {
    try {
      const response = await eventsAPI.getById(id);
      setEvent(response.data);
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    try {
      const response = await participantsAPI.getEventParticipants(id);
      setParticipants(response.data.participants);
    } catch (error) {
      console.error('Error fetching participants:', error);
    }
  };

  const checkRegistration = async () => {
    try {
      const registrations = await participantsAPI.getUserRegistrations();
      const registered = registrations.data.registrations.some(
        (r) => r.event_id === parseInt(id)
      );
      setIsRegistered(registered);
    } catch (error) {
      console.error('Error checking registration:', error);
    }
  };

  const handleRegister = async () => {
    // Debug: Log the event data
    console.log('Register clicked. Event:', event);
    console.log('is_paid:', event?.is_paid);
    
    // If event is paid, show ticket buying modal
    if (event && event.is_paid) {
      console.log('Paid event detected, showing ticket modal');
      setShowTicketBuying(true);
      return;
    }

    // For free events, register directly
    console.log('Free event, registering directly');
    try {
      await participantsAPI.register({ event_id: id });
      setIsRegistered(true);
      fetchParticipants();
      alert('Successfully registered for the event!');
    } catch (error) {
      alert(error.response?.data?.error || 'Registration failed');
    }
  };

  const handleTicketPurchased = async () => {
    try {
      // Register user for the event after payment
      await participantsAPI.register({ event_id: id });
      setShowTicketBuying(false);
      setIsRegistered(true);
      fetchParticipants();
      alert('✓ Payment successful! You are now registered for the event!');
    } catch (error) {
      console.error('Error registering after payment:', error);
      alert('Payment successful but error during registration. Please try manually registering.');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="loading">Loading event details...</div>;
  }

  if (!event) {
    return <div className="error">Event not found</div>;
  }

  return (
    <div className="event-details">
      <div className="event-hero">
        <img
          src={event.cover_image_url || event.image_url || '/placeholder.jpg'}
          alt={event.title}
        />
      </div>

      <div className="event-container">
        <div className="event-main">
          <div className="event-header">
            <div>
              <h1>{event.title}</h1>
              <p className="event-category">{event.category}</p>
            </div>
            <div className="event-actions">
              {user ? (
                isRegistered ? (
                  <button className="btn-registered" disabled>
                    ✓ Registered
                  </button>
                ) : (
                  <button className="btn-register-main" onClick={handleRegister}>
                    Register Now
                  </button>
                )
              ) : (
                <a href="/login" className="btn-register-main">
                  Login to Register
                </a>
              )}
            </div>
          </div>

          <div className="event-info">
            <div className="info-item">
              <span className="info-label">📅 Date & Time</span>
              <span>{formatDate(event.start_date)}</span>
            </div>
            {event.location && (
              <div className="info-item">
                <span className="info-label">📍 Location</span>
                <span>{event.location}</span>
              </div>
            )}
            <div className="info-item">
              <span className="info-label">🎯 Event Type</span>
              <span className="event-type-badge">{event.event_type}</span>
            </div>
            {event.is_paid && (
              <div className="info-item">
                <span className="info-label">💵 Price</span>
                <span>{event.ticket_price} {event.currency}</span>
              </div>
            )}
          </div>

          <div className="event-description">
            <h2>About This Event</h2>
            <p>{event.description}</p>
          </div>

          {event.agenda && event.agenda.length > 0 && (
            <div className="event-agenda">
              <h2>Agenda</h2>
              <ul>
                {event.agenda.map((item, index) => (
                  <li key={index}>
                    <strong>{item.time || 'TBD'}</strong>: {item.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isRegistered && (
            <div className="event-chat-link">
              <a href={`/events/${id}/chat`} className="btn-secondary">
                Join Live Chat 💬
              </a>
            </div>
          )}
        </div>

        <div className="event-sidebar">
          <div className="sidebar-card">
            <h3>Organizer</h3>
            <div className="organizer-info">
              <p className="organizer-name">{event.organizer?.full_name}</p>
              {event.organizer?.organization && (
                <p className="organizer-org">{event.organizer.organization}</p>
              )}
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Participants</h3>
            <p className="participant-count">
              {event.current_participants}
              {event.max_participants ? ` / ${event.max_participants}` : ''} registered
            </p>
          </div>

          {event.tags && event.tags.length > 0 && (
            <div className="sidebar-card">
              <h3>Tags</h3>
              <div className="tags">
                {event.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {event.sponsors && event.sponsors.length > 0 && (
            <div className="sidebar-card">
              <h3>Sponsors</h3>
              <ul className="sponsors-list">
                {event.sponsors.map((sponsor, index) => (
                  <li key={index}>{sponsor}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Ticket Buying Modal */}
      {showTicketBuying && (
        <div className="modal-overlay" onClick={() => setShowTicketBuying(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowTicketBuying(false)}
            >
              ✕
            </button>
            <TicketBuying 
              event={event}
              user={user}
              onTicketPurchased={handleTicketPurchased}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
