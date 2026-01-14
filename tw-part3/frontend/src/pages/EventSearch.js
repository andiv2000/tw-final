import React, { useState, useEffect } from 'react';
import { eventsAPI, participantsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import TicketBuying from '../components/TicketBuying';
import '../styles/EventSearch.css';
import '../styles/Modal.css';

function EventSearch({ user }) {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    event_type: '',
  });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showTicketBuying, setShowTicketBuying] = useState(false);
  const [selectedEventForTicket, setSelectedEventForTicket] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, [filters, page]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await eventsAPI.getAll({
        ...filters,
        page,
        per_page: 12,
      });
      setEvents(response.data.events);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: name === 'category' ? value.toLowerCase() : value,
    }));
    setPage(1);
  };

  const handleRegister = async (eventId) => {
    // Find the event to check if it's paid
    const event = events.find(e => e.id === eventId);
    
    if (event && event.is_paid) {
      // Show ticket buying modal for paid events
      setSelectedEventForTicket(event);
      setShowTicketBuying(true);
      return;
    }

    // For free events, register directly
    try {
      await participantsAPI.register({ event_id: eventId });
      alert('Successfully registered for the event!');
      fetchEvents();
    } catch (error) {
      alert(error.response?.data?.error || 'Registration failed');
    }
  };

  const handleTicketPurchased = async () => {
    try {
      // Register user for the event after payment
      if (selectedEventForTicket) {
        await participantsAPI.register({ event_id: selectedEventForTicket.id });
      }
      setShowTicketBuying(false);
      setSelectedEventForTicket(null);
      alert('✓ Payment successful! You are now registered for the event!');
      fetchEvents();
    } catch (error) {
      console.error('Error registering after payment:', error);
      alert('Payment successful but error during registration. Please try manually registering.');
    }
  };

  const categories = ['Conference', 'Workshop', 'Seminar', 'Networking', 'Competition'];
  const eventTypes = ['Physical', 'Online', 'Hybrid'];

  return (
    <div className="event-search">
      <div className="search-header">
        <h1>Browse Events</h1>
        <p>Find and register for events that interest you</p>
      </div>

      <div className="search-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search events..."
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-group">
          <select name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat.toLowerCase()}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <select name="event_type" value={filters.event_type} onChange={handleFilterChange}>
            <option value="">All Types</option>
            {eventTypes.map((type) => (
              <option key={type} value={type.toLowerCase()}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length > 0 ? (
        <>
          <div className="events-grid">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onRegister={handleRegister}
              />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <div className="no-results">
          <p>No events found matching your criteria</p>
        </div>
      )}

      {/* Ticket Buying Modal */}
      {showTicketBuying && selectedEventForTicket && (
        <div className="modal-overlay" onClick={() => setShowTicketBuying(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowTicketBuying(false)}
            >
              ✕
            </button>
            <TicketBuying 
              event={selectedEventForTicket}
              user={user}
              onTicketPurchased={handleTicketPurchased}
            />
          </div>
        </div>
      )}}
    </div>
  );
}

export default EventSearch;
