import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { expertsAPI } from '../utils/api';
import './ExpertsPage.css';

const CATEGORIES = ['All', 'Technology', 'Business', 'Design', 'Marketing', 'Finance', 'Health', 'Legal', 'Education'];

const CATEGORY_COLORS = {
  Technology: '#6c63ff', Business: '#06d6a0', Design: '#ff6b9d',
  Marketing: '#ffd166', Finance: '#06b6d4', Health: '#4ade80',
  Legal: '#fb923c', Education: '#a78bfa',
};

function ExpertCard({ expert, index }) {
  const navigate = useNavigate();
  const color = CATEGORY_COLORS[expert.category] || '#6c63ff';

  return (
    <div
      className="expert-card"
      style={{ animationDelay: `${index * 0.07}s`, '--card-accent': color }}
      onClick={() => navigate(`/experts/${expert._id}`)}
    >
      <div className="card-glow" />
      <div className="card-header">
        <div className="avatar-wrap">
          <img src={expert.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${expert.name}`} alt={expert.name} />
        </div>
        <div className="card-badge" style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
          {expert.category}
        </div>
      </div>
      <div className="card-body">
        <h3>{expert.name}</h3>
        <p className="bio">{expert.bio.slice(0, 100)}...</p>
      </div>
      <div className="card-footer">
        <div className="stat">
          <span className="stat-value">{expert.experience}y</span>
          <span className="stat-label">Experience</span>
        </div>
        <div className="stat">
          <span className="stat-value">⭐ {expert.rating}</span>
          <span className="stat-label">Rating</span>
        </div>
        <div className="stat">
          <span className="stat-value">${expert.hourlyRate}</span>
          <span className="stat-label">Per Hour</span>
        </div>
      </div>
      <div className="card-btn">Book Session →</div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="expert-card skeleton-card">
      <div className="skeleton" style={{ height: 80, borderRadius: 12, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 20, width: '70%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, marginBottom: 4 }} />
      <div className="skeleton" style={{ height: 14, width: '85%', marginBottom: 16 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="skeleton" style={{ height: 40, flex: 1 }} />
        <div className="skeleton" style={{ height: 40, flex: 1 }} />
        <div className="skeleton" style={{ height: 40, flex: 1 }} />
      </div>
    </div>
  );
}

export default function ExpertsPage() {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const debounceRef = useRef(null);

  const fetchExperts = useCallback(async (s, c, p) => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: p, limit: 9 };
      if (s) params.search = s;
      if (c !== 'All') params.category = c;
      const res = await expertsAPI.getAll(params);
      setExperts(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load experts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchExperts(search, category, 1);
    }, 350);
    return () => clearTimeout(debounceRef.current);
  }, [search, category, fetchExperts]);

  useEffect(() => {
    fetchExperts(search, category, page);
  // eslint-disable-next-line
  }, [page]);

  return (
    <div className="experts-page">
      <div className="hero-section">
        <div className="container">
          <div className="hero-badge">✦ Connect with world-class experts</div>
          <h1 className="hero-title">
            Book a Session with<br />
            <span className="gradient-text">Top Industry Experts</span>
          </h1>
          <p className="hero-sub">Get personalized 1:1 guidance from vetted professionals across technology, business, design and more.</p>
        </div>
        <div className="hero-bg-blob" />
      </div>

      <div className="container">
        <div className="controls-bar">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="clear-btn" onClick={() => setSearch('')}>✕</button>}
          </div>
          <div className="category-filters">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={"cat-btn" + (category === cat ? ' active' : '')}
                onClick={() => { setCategory(cat); setPage(1); }}
                style={category === cat && cat !== 'All' ? {
                  background: CATEGORY_COLORS[cat] + '20',
                  color: CATEGORY_COLORS[cat],
                  borderColor: CATEGORY_COLORS[cat] + '50',
                } : {}}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <p>{error}</p>
            <button onClick={() => fetchExperts(search, category, page)} className="retry-btn">Retry</button>
          </div>
        )}

        {!error && (
          <>
            <div className="results-meta">
              {!loading && <span>{pagination.total || 0} experts found</span>}
            </div>
            <div className="experts-grid">
              {loading
                ? Array(9).fill(0).map((_, i) => <SkeletonCard key={i} />)
                : experts.length === 0
                  ? <div className="empty-state"><p>No experts found. Try a different search or filter.</p></div>
                  : experts.map((e, i) => <ExpertCard key={e._id} expert={e} index={i} />)
              }
            </div>

            {!loading && pagination.totalPages > 1 && (
              <div className="pagination">
                <button className="pg-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                  ← Prev
                </button>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    className={"pg-btn pg-num" + (page === p ? ' active' : '')}
                    onClick={() => setPage(p)}
                  >{p}</button>
                ))}
                <button className="pg-btn" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
