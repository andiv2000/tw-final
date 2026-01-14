import React, { useState, useEffect } from 'react';
import { eventsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import '../styles/Home.css';

function Home({ user }) {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedEvents();
  }, []);

  const fetchFeaturedEvents = async () => {
    try {
      const response = await eventsAPI.getAll({ per_page: 6 });
      setFeaturedEvents(response.data.events);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to EventHub</h1>
          <p>Centralize all your event organization needs in one platform</p>
          <div className="hero-buttons">
            {!user ? (
              <>
                <a href="/register?type=organizer" className="btn-primary">Create Events</a>
                <a href="/events" className="btn-secondary">Browse Events</a>
              </>
            ) : (
              <>
                <a href={user.user_type === 'organizer' ? '/organizer' : '/dashboard'} className="btn-primary">
                  Go to Dashboard
                </a>
                <a href="/events" className="btn-secondary">Browse Events</a>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Platform Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Easy Event Creation</h3>
            <p>Create and manage events with customizable forms and registration options</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Participant Management</h3>
            <p>Track registrations, attendance, and participant information in real-time</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Live Communication</h3>
            <p>Chat, Q&A, and announcements for hybrid and online events</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics & Reports</h3>
            <p>Comprehensive dashboards with event statistics and insights</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💳</div>
            <h3>Payment Processing</h3>
            <p>Handle paid events with secure payment integration</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌐</div>
            <h3>Hybrid Support</h3>
            <p>Support physical, online, and hybrid event formats</p>
          </div>
        </div>
      </section>

      <section className="featured-events">
        <h2>Featured Events</h2>
        {loading ? (
          <p>Loading events...</p>
        ) : featuredEvents.length > 0 ? (
          <div className="events-grid">
            {featuredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p>No events available</p>
        )}
        <div className="view-all-link">
          <a href="/events" className="btn-secondary">View All Events →</a>
        </div>
      </section>

      <section className="cta">
        <h2>Ready to Start?</h2>
        <p>Join thousands of event organizers and participants on EventHub</p>
        {!user && (
          <div className="cta-buttons">
            <a href="/register?type=organizer" className="btn-primary">Create My First Event</a>
            <a href="/register?type=participant" className="btn-secondary">Join Events</a>
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
