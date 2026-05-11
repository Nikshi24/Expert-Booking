import React, { useState } from 'react';
import { bookingsAPI } from '../utils/api';
import './MyBookingsPage.css';

const STATUS_CONFIG = {
  Pending:   { color: '#ffd166', bg: 'rgba(255,209,102,0.1)', icon: '⏳' },
  Confirmed: { color: '#06d6a0', bg: 'rgba(6,214,160,0.1)',   icon: '✓' },
  Completed: { color: '#6c63ff', bg: 'rgba(108,99,255,0.1)',  icon: '★' },
  Cancelled: { color: '#9090b0', bg: 'rgba(144,144,176,0.1)', icon: '✕' },
};

function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });
}

function BookingCard({ booking, onStatusUpdate }) {
  const cfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.Pending;
  const [updating, setUpdating] = useState(false);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this booking?')) return;
    setUpdating(true);
    try {
      await onStatusUpdate(booking._id, 'Cancelled');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="booking-card" style={{ '--status-color': cfg.color }}>
      <div className="booking-top">
        <div className="booking-expert">
          <img
            src={booking.expertId?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.expertName}`}
            alt={booking.expertName}
          />
          <div>
            <div className="b-expert-name">{booking.expertName}</div>
            <div className="b-category">{booking.expertId?.category || 'Expert'}</div>
          </div>
        </div>
        <div className="status-badge" style={{ background: cfg.bg, color: cfg.color }}>
          {cfg.icon} {booking.status}
        </div>
      </div>
      <div className="booking-details">
        <div className="b-detail"><span className="b-icon">📅</span>{formatDate(booking.date)}</div>
        <div className="b-detail"><span className="b-icon">🕐</span>{booking.time}</div>
        {booking.notes && <div className="b-detail b-notes"><span className="b-icon">📝</span><span>{booking.notes}</span></div>}
      </div>
      <div className="booking-footer">
        <span className="b-date">Booked {new Date(booking.createdAt).toLocaleDateString()}</span>
        {booking.status !== 'Cancelled' && booking.status !== 'Completed' && (
          <button className="cancel-btn" onClick={handleCancel} disabled={updating}>
            {updating ? 'Cancelling...' : 'Cancel'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function MyBookingsPage() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(null);
  const [emailError, setEmailError] = useState('');

  const handleSearch = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) { setEmailError('Please enter your email address'); return; }
    if (!emailRegex.test(email)) { setEmailError('Enter a valid email address'); return; }
    setEmailError('');
    setLoading(true);
    setError(null);
    try {
      const res = await bookingsAPI.getByEmail(email);
      setBookings(res.data.data);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, status) => {
    try {
      await bookingsAPI.updateStatus(bookingId, status);
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status } : b));
    } catch (err) {
      alert(err.message || 'Failed to update booking');
    }
  };

  const grouped = bookings.reduce((acc, b) => {
    const key = b.status;
    if (!acc[key]) acc[key] = [];
    acc[key].push(b);
    return acc;
  }, {});

  return (
    <div className="mybookings-page">
      <div className="container">
        <div className="mybookings-header">
          <h1>My Bookings</h1>
          <p>View and manage all your expert sessions</p>
        </div>

        <div className="email-lookup">
          <div className="lookup-inner">
            <h3>Look up your bookings</h3>
            <p>Enter the email address you used to book</p>
            <div className="email-row">
              <div className="email-input-wrap">
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setEmailError(''); }}
                  placeholder="your@email.com"
                  className={emailError ? 'has-error' : ''}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                />
                {emailError && <span className="field-error">{emailError}</span>}
              </div>
              <button className="lookup-btn" onClick={handleSearch} disabled={loading}>
                {loading ? <span className="spinner" /> : 'Find Bookings'}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="error-banner">⚠️ {error}</div>
        )}

        {searched && !loading && !error && (
          bookings.length === 0 ? (
            <div className="no-bookings">
              <div className="no-bookings-icon">📭</div>
              <h3>No bookings found</h3>
              <p>No sessions found for <strong>{email}</strong>. Double-check your email or book a new session.</p>
            </div>
          ) : (
            <div className="bookings-results">
              <div className="results-header">
                <span className="results-count">{bookings.length} session{bookings.length !== 1 ? 's' : ''} found</span>
                <div className="status-legend">
                  {Object.entries(STATUS_CONFIG).map(([s, c]) => (
                    <span key={s} className="legend-item" style={{ color: c.color }}>
                      {c.icon} {s}
                    </span>
                  ))}
                </div>
              </div>

              {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(status => (
                grouped[status]?.length > 0 && (
                  <div key={status} className="status-group">
                    <div className="group-label" style={{ color: STATUS_CONFIG[status].color }}>
                      {STATUS_CONFIG[status].icon} {status} ({grouped[status].length})
                    </div>
                    <div className="bookings-grid">
                      {grouped[status].map(b => (
                        <BookingCard key={b._id} booking={b} onStatusUpdate={handleStatusUpdate} />
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
