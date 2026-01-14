import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import '../styles/CreateEvent.css';

function CreateEvent({ user }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    short_description: '',
    category: 'conference',
    event_type: 'hybrid',
    location: '',
    start_date: '',
    end_date: '',
    max_participants: '',
    is_paid: false,
    ticket_price: '',
    image_url: '',
    cover_image_url: '',
    tags: '',
    sponsors: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Convert datetime-local to ISO format
      const startDateTime = new Date(formData.start_date);
      const endDateTime = new Date(formData.end_date);

      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        setError('Invalid date format. Please select valid dates.');
        setLoading(false);
        return;
      }

      const eventData = {
        title: formData.title,
        description: formData.description,
        short_description: formData.short_description,
        category: formData.category,
        event_type: formData.event_type,
        location: formData.location,
        start_date: startDateTime.toISOString(),
        end_date: endDateTime.toISOString(),
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        ticket_price: formData.ticket_price ? parseFloat(formData.ticket_price) : null,
        image_url: formData.image_url,
        cover_image_url: formData.cover_image_url,
        is_paid: formData.is_paid,
        currency: 'USD',
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()).filter(t => t) : [],
        sponsors: formData.sponsors ? formData.sponsors.split(',').map((s) => s.trim()).filter(s => s) : [],
      };

      console.log('Sending event data:', eventData);
      const response = await eventsAPI.create(eventData);
      console.log('Event created:', response.data);
      alert('Event created successfully!');
      navigate(`/events/${response.data.event.id}`);
    } catch (err) {
      console.error('Error creating event:', err.response?.data || err.message);
      setError(err.response?.data?.error || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Conference', 'Workshop', 'Seminar', 'Networking', 'Competition'];
  const eventTypes = ['Physical', 'Online', 'Hybrid'];

  return (
    <div className="create-event">
      <div className="create-event-header">
        <h1>Create New Event</h1>
        <p>Set up your event details</p>
      </div>

      <form onSubmit={handleSubmit} className="create-event-form">
        {error && <div className="error-message">{error}</div>}

        <section className="form-section">
          <h2>Basic Information</h2>

          <div className="form-group">
            <label>Event Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter event title"
            />
          </div>

          <div className="form-group">
            <label>Short Description</label>
            <input
              type="text"
              name="short_description"
              value={formData.short_description}
              onChange={handleChange}
              placeholder="Brief overview for listings"
              maxLength="500"
            />
          </div>

          <div className="form-group">
            <label>Full Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Detailed event description"
              rows="6"
            />
          </div>
        </section>

        <section className="form-section">
          <h2>Event Details</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} required>
                {categories.map((cat) => (
                  <option key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Event Type *</label>
              <select name="event_type" value={formData.event_type} onChange={handleChange} required>
                {eventTypes.map((type) => (
                  <option key={type} value={type.toLowerCase()}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formData.event_type !== 'online' && (
            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Event venue or address"
              />
            </div>
          )}
        </section>

        <section className="form-section">
          <h2>Date & Time</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date & Time *</label>
              <input
                type="datetime-local"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>End Date & Time *</label>
              <input
                type="datetime-local"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Capacity & Pricing</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Max Participants</label>
              <input
                type="number"
                name="max_participants"
                value={formData.max_participants}
                onChange={handleChange}
                placeholder="Leave empty for unlimited"
                min="1"
              />
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="is_paid"
                  checked={formData.is_paid}
                  onChange={handleChange}
                />
                This is a paid event
              </label>
            </div>
          </div>

          {formData.is_paid && (
            <div className="form-group">
              <label>Ticket Price *</label>
              <input
                type="number"
                name="ticket_price"
                value={formData.ticket_price}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>
          )}
        </section>

        <section className="form-section">
          <h2>Media & Tags</h2>

          <div className="form-group">
            <label>Cover Image URL</label>
            <input
              type="url"
              name="cover_image_url"
              value={formData.cover_image_url}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="form-group">
            <label>Tags (comma-separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="education, networking, tech"
            />
          </div>

          <div className="form-group">
            <label>Sponsors (comma-separated)</label>
            <input
              type="text"
              name="sponsors"
              value={formData.sponsors}
              onChange={handleChange}
              placeholder="Company A, Company B, Company C"
            />
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateEvent;
