import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, TrendingUp, Building2, BarChart3, Calendar } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';

/* ── Helpers ──────────────────────────────────────── */

function scoreColor(s) {
  if (s >= 80) return 'var(--accent-emerald)';
  if (s >= 60) return 'var(--accent-cyan)';
  if (s >= 40) return 'var(--accent-amber)';
  return 'var(--accent-rose)';
}

function statusClass(status) {
  return `project-status status-${status}`;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' });
}

function formatCurrency(v) {
  if (v >= 100) return `₹${(v / 100).toFixed(0)}B`;
  return `₹${v}Cr`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="label">{label}</div>
      {payload.map((p, i) => (
        <div className="item" key={i}>
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="val">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main Component ───────────────────────────────── */

export default function ZoneDetail() {
  const { selectedZoneDetail, detailTab, dispatch, selectZone } = useApp();
  const zone = selectedZoneDetail;
  if (!zone) return null;

  const setTab = (t) => dispatch({ type: 'SET_DETAIL_TAB', payload: t });
  const close  = () => selectZone(null);

  const score   = zone.growthVelocityScore || 0;
  const scores  = zone.scores || {};
  const delta   = zone.deltaAnalysis || {};
  const projects = zone.municipalProjects || [];
  const marketData = (zone.marketData || [])
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((d) => ({
      ...d,
      month: new Date(d.date).toLocaleDateString('en-IN', { year: '2-digit', month: 'short' }),
    }));
  const projections = zone.projections || [];

  return (
    <div className="zone-detail-overlay" id="zone-detail">
      {/* Header */}
      <div className="zone-detail-header">
        <div>
          <div className="zone-detail-title">{zone.name}</div>
          <div className="zone-detail-city">{zone.city}, {zone.state} · {zone.areaSqKm} sq km · Pop. {zone.population?.toLocaleString()}</div>
        </div>
        <button className="zone-detail-close" onClick={close} id="btn-close-detail">
          <X size={16} />
        </button>
      </div>

      {/* Score hero */}
      <div className="zone-score-hero">
        <div className="score-circle" style={{ borderColor: scoreColor(score) }}>
          <div className="score-circle-value" style={{ color: scoreColor(score) }}>{score}</div>
          <div className="score-circle-label">GVS</div>
        </div>
        <div className="score-breakdown">
          <div className="score-item">
            <div className="score-item-label">Infrastructure</div>
            <div className="score-item-value" style={{ color: 'var(--accent-blue)' }}>{scores.infrastructure || 0}</div>
          </div>
          <div className="score-item">
            <div className="score-item-label">Market Activity</div>
            <div className="score-item-value" style={{ color: 'var(--accent-cyan)' }}>{scores.marketActivity || 0}</div>
          </div>
          <div className="score-item">
            <div className="score-item-label">Price Momentum</div>
            <div className="score-item-value" style={{ color: 'var(--accent-emerald)' }}>{scores.priceMomentum || 0}</div>
          </div>
          <div className="score-item">
            <div className="score-item-label">Supply / Demand</div>
            <div className="score-item-value" style={{ color: 'var(--accent-amber)' }}>{scores.supplyDemand || 0}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="zone-detail-tabs">
        {[
          { key: 'overview',  icon: <TrendingUp size={13} />,  label: 'Overview' },
          { key: 'market',    icon: <BarChart3 size={13} />,   label: 'Market' },
          { key: 'projects',  icon: <Building2 size={13} />,   label: 'Projects' },
          { key: 'forecast',  icon: <Calendar size={13} />,    label: 'Forecast' },
        ].map((t) => (
          <button
            key={t.key}
            className={`zone-tab ${detailTab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
            id={`tab-${t.key}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="zone-detail-content">
        {detailTab === 'overview'  && <OverviewTab zone={zone} marketData={marketData} delta={delta} />}
        {detailTab === 'market'    && <MarketTab   marketData={marketData} />}
        {detailTab === 'projects'  && <ProjectsTab projects={projects} />}
        {detailTab === 'forecast'  && <ForecastTab projections={projections} marketData={marketData} />}
      </div>
    </div>
  );
}

/* ── Overview Tab ─────────────────────────────────── */

function OverviewTab({ zone, marketData, delta }) {
  return (
    <div className="fade-in">
      <p className="zone-description">{zone.description}</p>

      {/* Delta Analysis */}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
        Investment Analysis
      </h4>
      <div className="delta-grid" style={{ marginBottom: 20 }}>
        <div className="delta-card">
          <div className="delta-card-label">Rental Yield</div>
          <div className="delta-card-value value-cyan">{delta.currentRentalYield || 0}%</div>
          <div className="delta-card-unit">Annual</div>
        </div>
        <div className="delta-card">
          <div className="delta-card-label">Price Appreciation</div>
          <div className="delta-card-value value-emerald">{delta.priceAppreciationRate || 0}%</div>
          <div className="delta-card-unit">Annualized</div>
        </div>
        <div className="delta-card">
          <div className="delta-card-label">Yield-Price Gap</div>
          <div className="delta-card-value" style={{ color: (delta.yieldPriceGap || 0) > 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
            {delta.yieldPriceGap > 0 ? '+' : ''}{delta.yieldPriceGap || 0}
          </div>
          <div className="delta-card-unit">{(delta.yieldPriceGap || 0) > 0 ? 'Undervalued' : 'Overvalued'}</div>
        </div>
        <div className="delta-card">
          <div className="delta-card-label">Rating</div>
          <div className="delta-card-value" style={{ fontSize: 16, color: 'var(--accent-amber)' }}>
            {delta.investmentRating || 'Hold'}
          </div>
          <div className="delta-card-unit">Recommendation</div>
        </div>
      </div>

      {/* Price trend mini chart */}
      {marketData.length > 0 && (
        <>
          <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
            Price Trend (24 months)
          </h4>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketData}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone" dataKey="avgPricePerSqFt" name="₹/sqft"
                  stroke="#06b6d4" fill="url(#priceGrad)" strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

/* ── Market Tab ───────────────────────────────────── */

function MarketTab({ marketData }) {
  if (marketData.length === 0) return <div className="empty-state"><div className="empty-state-text">No market data</div></div>;

  return (
    <div className="fade-in">
      {/* Listing & Search Volume */}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
        Market Activity
      </h4>
      <div style={{ height: 220, marginBottom: 24 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={marketData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis yAxisId="left"  tick={{ fontSize: 10 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar yAxisId="left"  dataKey="listingCount"    name="Listings"     fill="#3b82f6" fillOpacity={0.7} radius={[2,2,0,0]} />
            <Bar yAxisId="right" dataKey="transactionCount" name="Transactions" fill="#10b981" fillOpacity={0.7} radius={[2,2,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Rental Yield Trend */}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
        Rental Yield vs Inventory
      </h4>
      <div style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={marketData}>
            <defs>
              <linearGradient id="rentalGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone" dataKey="rentalYieldPercent" name="Rental Yield %"
              stroke="#f59e0b" fill="url(#rentalGrad)" strokeWidth={2}
            />
            <Area
              type="monotone" dataKey="inventoryMonths" name="Inventory (months)"
              stroke="#a855f7" fill="none" strokeWidth={1.5} strokeDasharray="4 2"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ── Projects Tab ─────────────────────────────────── */

function ProjectsTab({ projects }) {
  if (projects.length === 0) return <div className="empty-state"><div className="empty-state-text">No municipal projects</div></div>;

  const sorted = [...projects].sort((a, b) => {
    const order = { 'in-progress': 0, 'approved': 1, 'announced': 2, 'completed': 3 };
    return (order[a.status] || 4) - (order[b.status] || 4);
  });

  return (
    <div className="fade-in">
      {sorted.map((p, i) => (
        <div className="project-card" key={i}>
          <div className="project-header">
            <div className="project-title">{p.title}</div>
            <div className={statusClass(p.status)}>{p.status}</div>
          </div>
          <div className="project-desc">{p.description}</div>
          <div className="project-meta">
            <span>Type: <strong style={{ textTransform: 'capitalize' }}>{p.type}</strong></span>
            {p.budget && <span>Budget: <strong>{formatCurrency(p.budget)}</strong></span>}
            <span>{formatDate(p.startDate)} → {formatDate(p.expectedCompletion)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Forecast Tab ─────────────────────────────────── */

function ForecastTab({ projections, marketData }) {
  const currentPrice = marketData.length > 0 ? marketData[marketData.length - 1].avgPricePerSqFt : 0;

  return (
    <div className="fade-in">
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 4 }}>
        Current Price
      </h4>
      <p style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginBottom: 20 }}>
        ₹{currentPrice.toLocaleString()}<span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 400 }}>/sqft</span>
      </p>

      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
        Price Projections
      </h4>

      {projections.map((p) => (
        <div className="projection-row" key={p.months}>
          <div className="projection-horizon">{p.months} months</div>
          <div className="projection-price">₹{p.projectedPricePerSqFt?.toLocaleString()}</div>
          <div className={`projection-growth ${p.projectedGrowthPercent >= 0 ? 'positive' : 'negative'}`}>
            {p.projectedGrowthPercent >= 0 ? '+' : ''}{p.projectedGrowthPercent}%
          </div>
          <div className="projection-confidence">{Math.round((p.confidenceScore || 0) * 100)}% conf.</div>
        </div>
      ))}

      {/* Projection chart */}
      {projections.length > 0 && (
        <div style={{ height: 200, marginTop: 24 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={[
              { horizon: 'Now', price: currentPrice },
              ...projections.map((p) => ({ horizon: `${p.months}mo`, price: p.projectedPricePerSqFt })),
            ]}>
              <defs>
                <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
              <XAxis dataKey="horizon" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone" dataKey="price" name="Projected ₹/sqft"
                stroke="#10b981" fill="url(#projGrad)" strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
