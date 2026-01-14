import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import '../styles/CreateEvent.css';

function EditEvent({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    short_description: '',
    category: '',
    event_type: '',
    location: '',
    start_date: '',
    end_date: '',
    max_participants: '',
    is_paid: false,
    ticket_price: '',
    image_url: '',
    cover_image_url: '',
    status: '',
    tags: '',
    sponsors: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await eventsAPI.getById(id);
      const event = response.data;
      setFormData({
        title: event.title || '',
        description: event.description || '',
        short_description: event.short_description || '',
        category: event.category || '',
        event_type: event.event_type || '',
        location: event.location || '',
        start_date: event.start_date?.slice(0, 16) || '',
        end_date: event.end_date?.slice(0, 16) || '',
        max_participants: event.max_participants || '',
        is_paid: event.is_paid || false,
        ticket_price: event.ticket_price || '',
        image_url: event.image_url || '',
        cover_image_url: event.cover_image_url || '',
        status: event.status || '',
        tags: event.tags?.join(', ') || '',
        sponsors: event.sponsors?.join(', ') || '',
      });
    } catch (err) {
      setError('Failed to load event');
    } finally {
      setLoading(false);
    }
  };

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
    setSaving(true);
    setError('');

    try {
      const eventData = {
        ...formData,
        max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
        ticket_price: formData.ticket_price ? parseFloat(formData.ticket_price) : null,
        tags: formData.tags ? formData.tags.split(',').map((t) => t.trim()) : [],
        sponsors: formData.sponsors ? formData.sponsors.split(',').map((s) => s.trim()) : [],
      };

      await eventsAPI.update(id, eventData);
      alert('Event updated successfully!');
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update event');
    } finally {
      setSaving(false);
    }
  };

  const categories = ['Conference', 'Workshop', 'Seminar', 'Networking', 'Competition'];
  const eventTypes = ['Physical', 'Online', 'Hybrid'];
  const statuses = ['Upcoming', 'Ongoing', 'Completed', 'Cancelled'];

  if (loading) {
    return <div className="loading">Loading event...</div>;
  }

  return (
    <div className="create-event">
      <div className="create-event-header">
        <h1>Edit Event</h1>
        <p>Update your event details</p>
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
            />
          </div>

          <div className="form-group">
            <label>Short Description</label>
            <input
              type="text"
              name="short_description"
              value={formData.short_description}
              onChange={handleChange}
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
              rows="6"
            />
          </div>
        </section>

        <section className="form-section">
          <h2>Event Details</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                {categories.map((cat) => (
                  <option key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Event Type</label>
              <select name="event_type" value={formData.event_type} onChange={handleChange}>
                {eventTypes.map((type) => (
                  <option key={type} value={type.toLowerCase()}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                {statuses.map((status) => (
                  <option key={status} value={status.toLowerCase()}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>
        </section>

        <section className="form-section">
          <h2>Date & Time</h2>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date & Time</label>
              <input
                type="datetime-local"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>End Date & Time</label>
              <input
                type="datetime-local"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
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
              <label>Ticket Price</label>
              <input
                type="number"
                name="ticket_price"
                value={formData.ticket_price}
                onChange={handleChange}
                step="0.01"
                min="0"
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
            />
          </div>

          <div className="form-group">
            <label>Tags (comma-separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Sponsors (comma-separated)</label>
            <input
              type="text"
              name="sponsors"
              value={formData.sponsors}
              onChange={handleChange}
            />
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditEvent;
