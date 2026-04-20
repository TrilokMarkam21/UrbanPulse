import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart,
  Scatter, ZAxis,
} from 'recharts';
import { TrendingUp, BarChart3, Target, Layers } from 'lucide-react';

/* ── Custom Tooltip ───────────────────────────────── */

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

/* ── Rating color helper ──────────────────────────── */

function ratingColor(r) {
  const map = {
    'Strong Buy': 'var(--accent-emerald)',
    'Buy': 'var(--accent-blue)',
    'Hold': 'var(--accent-amber)',
    'Sell': 'var(--accent-rose)',
    'Strong Sell': 'var(--accent-rose)',
  };
  return map[r] || 'var(--text-secondary)';
}

/* ── Main Analytics View ──────────────────────────── */

export default function AnalyticsView() {
  const { comparison, selectZone, zones } = useApp();

  /* Derived data for charts */
  const gvsChartData = useMemo(() =>
    comparison
      .slice(0, 15)
      .map((z) => ({
        name: z.name.length > 12 ? z.name.slice(0, 12) + '…' : z.name,
        fullName: z.name,
        score: z.growthVelocityScore,
        infra: z.scores?.infrastructure || 0,
        market: z.scores?.marketActivity || 0,
        price: z.scores?.priceMomentum || 0,
        supply: z.scores?.supplyDemand || 0,
      })),
    [comparison]
  );

  const radarData = useMemo(() => {
    const top5 = comparison.slice(0, 5);
    const dims = ['infrastructure', 'marketActivity', 'priceMomentum', 'supplyDemand'];
    const labels = ['Infrastructure', 'Market Activity', 'Price Momentum', 'Supply & Demand'];
    return labels.map((label, i) => {
      const entry = { dimension: label };
      top5.forEach((z) => { entry[z.name] = z.scores?.[dims[i]] || 0; });
      return entry;
    });
  }, [comparison]);

  const scatterData = useMemo(() =>
    comparison.map((z) => ({
      name: z.name,
      rentalYield: z.rentalYield || 0,
      priceAppreciation: z.priceAppreciation || 0,
      score: z.growthVelocityScore,
      rating: z.investmentRating,
    })),
    [comparison]
  );

  const top5Names = useMemo(() => comparison.slice(0, 5).map((z) => z.name), [comparison]);
  const radarColors = ['#06b6d4', '#3b82f6', '#10b981', '#f59e0b', '#a855f7'];

  if (comparison.length === 0) {
    return (
      <div className="analytics-view">
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <div className="empty-state-text">No data available for analytics</div>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-view fade-in" id="analytics-view">
      {/* Row 1: GVS Stacked Bar + Radar */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-card-title">
            <BarChart3 size={16} /> Growth Velocity Score Breakdown
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gvsChartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="infra"  name="Infrastructure" stackId="a" fill="#3b82f6" fillOpacity={0.8} />
                <Bar dataKey="market" name="Market"         stackId="a" fill="#06b6d4" fillOpacity={0.8} />
                <Bar dataKey="price"  name="Price"          stackId="a" fill="#10b981" fillOpacity={0.8} />
                <Bar dataKey="supply" name="Supply/Demand"  stackId="a" fill="#f59e0b" fillOpacity={0.8} radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-title">
            <Target size={16} /> Top 5 Zones — Score Radar
          </div>
          <div style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(148,163,184,0.15)" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <PolarRadiusAxis tick={{ fontSize: 9, fill: '#64748b' }} domain={[0, 100]} />
                {top5Names.map((name, i) => (
                  <Radar
                    key={name}
                    name={name}
                    dataKey={name}
                    stroke={radarColors[i]}
                    fill={radarColors[i]}
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                ))}
                <Legend />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Scatter plot — rental yield vs appreciation */}
      <div className="analytics-grid">
        <div className="analytics-card full-width">
          <div className="analytics-card-title">
            <TrendingUp size={16} /> Rental Yield vs. Price Appreciation Matrix
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 30, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis
                  type="number" dataKey="rentalYield" name="Rental Yield %"
                  tick={{ fontSize: 10 }} label={{ value: 'Rental Yield %', position: 'bottom', fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis
                  type="number" dataKey="priceAppreciation" name="Price Appreciation %"
                  tick={{ fontSize: 10 }} label={{ value: 'Appreciation %', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#94a3b8' }}
                />
                <ZAxis type="number" dataKey="score" range={[80, 400]} name="GVS" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="custom-tooltip">
                        <div className="label">{d.name}</div>
                        <div className="item"><span>Rental Yield</span><span className="val">{d.rentalYield}%</span></div>
                        <div className="item"><span>Appreciation</span><span className="val">{d.priceAppreciation}%</span></div>
                        <div className="item"><span>GVS</span><span className="val">{d.score}</span></div>
                        <div className="item"><span>Rating</span><span className="val" style={{ color: ratingColor(d.rating) }}>{d.rating}</span></div>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="#06b6d4" fillOpacity={0.7} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Comparison table */}
      <div className="analytics-grid">
        <div className="analytics-card full-width">
          <div className="analytics-card-title">
            <Layers size={16} /> Zone Comparison Table
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="comparison-table" id="comparison-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Zone</th>
                  <th>GVS</th>
                  <th>₹/sqft</th>
                  <th>Yield %</th>
                  <th>Appreciation %</th>
                  <th>Projects</th>
                  <th>Category</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((z, i) => (
                  <tr
                    key={z.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      const full = zones.find((zn) => zn._id === z.id);
                      if (full) selectZone(full);
                    }}
                  >
                    <td className="mono" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{z.name}</td>
                    <td className="mono" style={{ color: z.growthVelocityScore >= 60 ? 'var(--accent-emerald)' : 'var(--text-primary)' }}>
                      {z.growthVelocityScore}
                    </td>
                    <td className="mono">₹{z.currentPricePerSqFt?.toLocaleString()}</td>
                    <td className="mono">{z.rentalYield}%</td>
                    <td className="mono" style={{ color: z.priceAppreciation > 10 ? 'var(--accent-emerald)' : 'var(--text-primary)' }}>
                      {z.priceAppreciation}%
                    </td>
                    <td className="mono">{z.activeProjects}</td>
                    <td style={{ textTransform: 'capitalize', fontSize: 12 }}>{z.category}</td>
                    <td>
                      <span style={{ color: ratingColor(z.investmentRating), fontWeight: 600, fontSize: 12 }}>
                        {z.investmentRating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
