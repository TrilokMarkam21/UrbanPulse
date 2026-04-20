import React from 'react';
import { useApp } from '../../context/AppContext';
import GeoMap from '../Map/GeoMap';
import { MapPin, TrendingUp, Building2, Activity } from 'lucide-react';

export default function Dashboard() {
  const { summary } = useApp();

  return (
    <>
      {/* Summary metric cards */}
      {summary && (
        <div className="dashboard-cards fade-in" id="dashboard-summary">
          <div className="summary-card">
            <div className="summary-card-label">
              <MapPin size={14} /> Tracked Zones
            </div>
            <div className="summary-card-value value-cyan">{summary.totalZones}</div>
            <div className="summary-card-sub">Bangalore micro-markets</div>
          </div>

          <div className="summary-card">
            <div className="summary-card-label">
              <TrendingUp size={14} /> Avg Growth Score
            </div>
            <div className="summary-card-value value-emerald">{summary.averageGrowthScore}</div>
            <div className="summary-card-sub">Across all zones</div>
          </div>

          <div className="summary-card">
            <div className="summary-card-label">
              <Building2 size={14} /> Active Projects
            </div>
            <div className="summary-card-value value-amber">{summary.totalActiveProjects}</div>
            <div className="summary-card-sub">Municipal infrastructure</div>
          </div>

          <div className="summary-card">
            <div className="summary-card-label">
              <Activity size={14} /> Top Zone
            </div>
            <div className="summary-card-value value-blue" style={{ fontSize: 20 }}>
              {summary.topZone?.name}
            </div>
            <div className="summary-card-sub">
              Score: {summary.topZone?.score} · ₹{summary.averagePricePerSqFt}/sqft avg
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <GeoMap />
    </>
  );
}
