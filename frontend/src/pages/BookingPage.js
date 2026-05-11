import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { bookingsAPI } from '../utils/api';
import './BookingPage.css';

function validateForm(form) {
  const errs = {};
  if (!form.userName.trim()) errs.userName = 'Name is required';
  else if (form.userName.trim().length < 2) errs.userName = 'Name must be at least 2 characters';
  if (!form.userEmail.trim()) errs.userEmail = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.userEmail)) errs.userEmail = 'Enter a valid email address';
  if (!form.userPhone.trim()) errs.userPhone = 'Phone number is required';
  else if (!/^[+]?[\d\s\-().]{7,15}$/.test(form.userPhone)) errs.userPhone = 'Enter a valid phone number';
  if (form.notes && form.notes.length > 500) errs.notes = 'Notes must be under 500 characters';
  return errs;
}

export default function BookingPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const expert = state?.expert;
  const slot = state?.slot;

  const [form, setForm] = useState({ userName: '', userEmail: '', userPhone: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState(null);

  if (!expert || !slot) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="error-state">
            <p>Invalid booking session. Please go back and select a time slot.</p>
            <button onClick={() => navigate(`/experts/${id}`)} className="retry-btn">← Back to Expert</button>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(er => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async () => {
    const errs = validateForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setApiError(null);

    try {
      await bookingsAPI.create({
        expertId: expert._id,
        slotId: slot._id,
        date: slot.date,
        time: slot.time,
        ...form,
        userEmail: form.userEmail.toLowerCase(),
      });
      setSuccess(true);
    } catch (err) {
      setApiError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  if (success) {
    return (
      <div className="booking-page">
        <div className="container">
          <div className="success-card">
            <div className="success-icon">✓</div>
            <h2>Booking Confirmed!</h2>
            <p>Your session with <strong>{expert.name}</strong> has been successfully booked.</p>
            <div className="success-details">
              <div className="detail-row">
                <span>Date</span>
                <span>{formatDate(slot.date)}</span>
              </div>
              <div className="detail-row">
                <span>Time</span>
                <span>{slot.time}</span>
              </div>
              <div className="detail-row">
                <span>Name</span>
                <span>{form.userName}</span>
              </div>
              <div className="detail-row">
                <span>Email</span>
                <span>{form.userEmail}</span>
              </div>
            </div>
            <div className="success-actions">
              <button onClick={() => navigate('/my-bookings')} className="primary-btn">View My Bookings</button>
              <button onClick={() => navigate('/')} className="ghost-btn">Book Another Session</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <div className="booking-grid">
          <div className="booking-summary">
            <h3>Booking Summary</h3>
            <div className="summary-expert">
              <img
                src={expert.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${expert.name}`}
                alt={expert.name}
              />
              <div>
                <div className="s-name">{expert.name}</div>
                <div className="s-cat">{expert.category}</div>
              </div>
            </div>
            <div className="summary-slot">
              <div className="slot-detail-row">
                <span className="s-icon">📅</span>
                <div>
                  <div className="s-label">Date</div>
                  <div className="s-val">{formatDate(slot.date)}</div>
                </div>
              </div>
              <div className="slot-detail-row">
                <span className="s-icon">🕐</span>
                <div>
                  <div className="s-label">Time</div>
                  <div className="s-val">{slot.time}</div>
                </div>
              </div>
              <div className="slot-detail-row">
                <span className="s-icon">💰</span>
                <div>
                  <div className="s-label">Session Rate</div>
                  <div className="s-val">${expert.hourlyRate}/hour</div>
                </div>
              </div>
            </div>
          </div>

          <div className="booking-form-card">
            <h2>Your Details</h2>
            <p className="form-sub">Fill in your information to confirm the session</p>

            {apiError && (
              <div className="api-error">
                <span>⚠️</span> {apiError}
              </div>
            )}

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="userName"
                value={form.userName}
                onChange={handleChange}
                placeholder="Your full name"
                className={errors.userName ? 'has-error' : ''}
              />
              {errors.userName && <span className="field-error">{errors.userName}</span>}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                name="userEmail"
                value={form.userEmail}
                onChange={handleChange}
                placeholder="your@email.com"
                className={errors.userEmail ? 'has-error' : ''}
              />
              {errors.userEmail && <span className="field-error">{errors.userEmail}</span>}
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="userPhone"
                value={form.userPhone}
                onChange={handleChange}
                placeholder="+1 234 567 8900"
                className={errors.userPhone ? 'has-error' : ''}
              />
              {errors.userPhone && <span className="field-error">{errors.userPhone}</span>}
            </div>

            <div className="form-group">
              <label>Notes <span className="optional">(optional)</span></label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Share what you'd like to discuss..."
                rows={4}
                className={errors.notes ? 'has-error' : ''}
              />
              <div className="char-count">{form.notes.length}/500</div>
              {errors.notes && <span className="field-error">{errors.notes}</span>}
            </div>

            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <><span className="spinner" /> Confirming Booking...</>
              ) : (
                'Confirm Booking →'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
