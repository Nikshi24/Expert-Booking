import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { expertsAPI } from '../utils/api';
import { connectSocket } from '../utils/socket';
import './ExpertDetailPage.css';

function groupSlotsByDate(slots) {
  return slots.reduce((acc, slot) => {
    if (!acc[slot.date]) acc[slot.date] = [];
    acc[slot.date].push(slot);
    return acc;
  }, {});
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function ExpertDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [realtimeNote, setRealtimeNote] = useState(null);

  const fetchExpert = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await expertsAPI.getById(id);
      setExpert(res.data.data);
    } catch (err) {
      setError(err.message || 'Failed to load expert');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExpert();

    const socket = connectSocket();
    socket.emit('join-expert', id);

    socket.on('slot-booked', ({ slotId }) => {
      setExpert(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          availableSlots: prev.availableSlots.map(s =>
            s._id === slotId ? { ...s, isBooked: true } : s
          ),
        };
      });
      setRealtimeNote('A slot was just booked in real-time!');
      setTimeout(() => setRealtimeNote(null), 3000);
    });

    socket.on('slot-freed', ({ slotId }) => {
      setExpert(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          availableSlots: prev.availableSlots.map(s =>
            s._id === slotId ? { ...s, isBooked: false } : s
          ),
        };
      });
    });

    return () => {
      socket.emit('leave-expert', id);
      socket.off('slot-booked');
      socket.off('slot-freed');
    };
  }, [id, fetchExpert]);

  if (loading) return (
    <div className="detail-page">
      <div className="container">
        <div className="detail-skeleton">
          <div className="skeleton" style={{ height: 200, borderRadius: 20, marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 300, borderRadius: 20 }} />
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="detail-page">
      <div className="container">
        <div className="error-state">
          <div>⚠️</div>
          <p>{error}</p>
          <button onClick={fetchExpert} className="retry-btn">Retry</button>
          <button onClick={() => navigate('/')} className="retry-btn" style={{ marginLeft: 8 }}>← Back</button>
        </div>
      </div>
    </div>
  );

  if (!expert) return null;

  const grouped = groupSlotsByDate(expert.availableSlots || []);
  const dates = Object.keys(grouped).sort();

  return (
    <div className="detail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back to Experts</button>

        {realtimeNote && (
          <div className="realtime-toast">
            <span className="live-dot" /> {realtimeNote}
          </div>
        )}

        <div className="detail-grid">
          <div className="detail-left">
            <div className="detail-card">
              <div className="detail-avatar-wrap">
                <img
                  src={expert.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${expert.name}`}
                  alt={expert.name}
                />
              </div>
              <div className="detail-meta">
                <div className="detail-badge">{expert.category}</div>
                <h1>{expert.name}</h1>
                <div className="detail-stats">
                  <span>⭐ {expert.rating} rating</span>
                  <span>•</span>
                  <span>{expert.experience}y experience</span>
                  <span>•</span>
                  <span>${expert.hourlyRate}/hr</span>
                </div>
                <p className="detail-bio">{expert.bio}</p>
              </div>
              {expert.specializations?.length > 0 && (
                <div className="specializations">
                  <h4>Specializations</h4>
                  <div className="spec-tags">
                    {expert.specializations.map(s => (
                      <span key={s} className="spec-tag">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="detail-right">
            <div className="slots-header">
              <h2>Available Time Slots</h2>
              <div className="live-indicator">
                <span className="live-dot" />
                <span>Live updates</span>
              </div>
            </div>

            {dates.length === 0 ? (
              <div className="no-slots">
                <p>No available slots at the moment. Check back later.</p>
              </div>
            ) : (
              dates.map(date => (
                <div key={date} className="date-group">
                  <div className="date-label">{formatDate(date)}</div>
                  <div className="slots-grid">
                    {grouped[date].map(slot => (
                      <button
                        key={slot._id}
                        className={"slot-btn" + (slot.isBooked ? ' booked' : ' available')}
                        disabled={slot.isBooked}
                        onClick={() => navigate(`/book/${expert._id}`, {
                          state: { expert, slot }
                        })}
                      >
                        {slot.time}
                        {slot.isBooked && <span className="booked-label">Booked</span>}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
