import React, { useState } from 'react';
import '../styles/EventCard.css';

function EventCard({ event, onRegister }) {
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegister = async () => {
    if (onRegister) {
      setIsRegistering(true);
      try {
        await onRegister(event.id);
      } finally {
        setIsRegistering(false);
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
    <div className="event-card">
      <div className="event-image">
        <img src={event.cover_image_url || event.image_url || '/placeholder.jpg'} alt={event.title} />
        <span className={`event-badge ${event.event_type}`}>{event.event_type}</span>
      </div>
      <div className="event-content">
        <h3>{event.title}</h3>
        <p className="event-category">{event.category}</p>
        <p className="event-description">{event.short_description || event.description.substring(0, 100)}...</p>
        
        <div className="event-meta">
          <div className="meta-item">
            <span className="meta-label">📅</span>
            <span>{formatDate(event.start_date)}</span>
          </div>
          {event.location && (
            <div className="meta-item">
              <span className="meta-label">📍</span>
              <span>{event.location}</span>
            </div>
          )}
          {event.is_paid && (
            <div className="meta-item">
              <span className="meta-label">💵</span>
              <span>{event.ticket_price} {event.currency}</span>
            </div>
          )}
        </div>

        <div className="event-footer">
          <div className="participants-info">
            {event.max_participants && (
              <span>{event.current_participants}/{event.max_participants} registered</span>
            )}
          </div>
          {onRegister && (
            <button 
              className="btn-register-event" 
              onClick={handleRegister}
              disabled={isRegistering}
            >
              {isRegistering ? 'Registering...' : 'Register'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventCard;
