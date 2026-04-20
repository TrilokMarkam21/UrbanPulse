import React from 'react';
import { useApp } from '../../context/AppContext';
import { Search } from 'lucide-react';

/* ── Helpers ──────────────────────────────────────── */

function scoreColor(score) {
  if (score >= 80) return 'var(--accent-emerald)';
  if (score >= 60) return 'var(--accent-cyan)';
  if (score >= 40) return 'var(--accent-amber)';
  return 'var(--accent-rose)';
}

function ratingClass(rating) {
  const map = {
    'Strong Buy':  'rating-strong-buy',
    'Buy':         'rating-buy',
    'Hold':        'rating-hold',
    'Sell':        'rating-sell',
    'Strong Sell': 'rating-strong-sell',
  };
  return map[rating] || 'rating-hold';
}

function categoryLabel(cat) {
  const map = {
    'residential':  'Residential',
    'commercial':   'Commercial',
    'mixed':        'Mixed-Use',
    'industrial':   'Industrial',
    'IT-corridor':  'IT Corridor',
  };
  return map[cat] || cat;
}

/* ── Component ────────────────────────────────────── */

export default function Sidebar() {
  const { zones, selectedZone, filters, selectZone, applyFilters } = useApp();

  const handleSearch = (e) => applyFilters({ search: e.target.value });
  const handleCategory = (e) => applyFilters({ category: e.target.value });
  const handleMinScore = (e) => applyFilters({ minScore: Number(e.target.value) || 0 });
  const handleMaxScore = (e) => applyFilters({ maxScore: Number(e.target.value) || 100 });

  return (
    <aside className="sidebar" id="sidebar">
      {/* Search */}
      <div className="sidebar-header">
        <div className="sidebar-title">Zone Rankings</div>
        <div className="sidebar-search-wrap">
          <Search className="sidebar-search-icon" />
          <input
            className="sidebar-search"
            type="text"
            placeholder="Search zones…"
            value={filters.search}
            onChange={handleSearch}
            id="search-zones"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="sidebar-filters">
        <div className="filter-row">
          <select
            className="filter-select"
            value={filters.category}
            onChange={handleCategory}
            id="filter-category"
          >
            <option value="">All Categories</option>
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="mixed">Mixed-Use</option>
            <option value="IT-corridor">IT Corridor</option>
            <option value="industrial">Industrial</option>
          </select>
        </div>
        <div className="filter-row">
          <div className="filter-range">
            <span>Score</span>
            <input
              type="number"
              min="0" max="100"
              value={filters.minScore}
              onChange={handleMinScore}
              id="filter-min-score"
            />
            <span>—</span>
            <input
              type="number"
              min="0" max="100"
              value={filters.maxScore}
              onChange={handleMaxScore}
              id="filter-max-score"
            />
          </div>
        </div>
      </div>

      {/* Zone list */}
      <div className="sidebar-zones" id="zone-list">
        {zones.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📍</div>
            <div className="empty-state-text">No zones match filters</div>
          </div>
        )}

        {zones.map((zone) => (
          <div
            key={zone._id}
            className={`zone-card ${selectedZone?._id === zone._id ? 'active' : ''}`}
            onClick={() => selectZone(zone)}
            id={`zone-card-${zone.slug}`}
          >
            <div className="zone-rank">{zone.ranking}</div>
            <div className="zone-info">
              <div className="zone-name">{zone.name}</div>
              <div className="zone-meta">
                <span className="zone-category-badge">{categoryLabel(zone.category)}</span>
                <span className={`zone-rating-badge ${ratingClass(zone.deltaAnalysis?.investmentRating)}`}>
                  {zone.deltaAnalysis?.investmentRating || 'Hold'}
                </span>
              </div>
              <div className="zone-score-bar">
                <div
                  className="zone-score-fill"
                  style={{
                    width: `${zone.growthVelocityScore}%`,
                    background: `linear-gradient(90deg, ${scoreColor(zone.growthVelocityScore)}, ${scoreColor(zone.growthVelocityScore)}88)`,
                  }}
                />
              </div>
            </div>
            <div className="zone-score-value" style={{ color: scoreColor(zone.growthVelocityScore) }}>
              {zone.growthVelocityScore}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
