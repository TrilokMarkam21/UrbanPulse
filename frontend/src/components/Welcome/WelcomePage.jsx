import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  Rocket, TrendingUp, MapPin, BarChart3, Shield, Layers,
  ArrowRight, Sparkles, Database, Zap, Globe, Target,
} from 'lucide-react';

/* ── Animated metric card ─────────────────────────── */
function MetricPreview({ icon, label, value, color, delay }) {
  return (
    <div className="welcome-metric" style={{ animationDelay: `${delay}s` }}>
      <div className="welcome-metric-icon" style={{ color }}>{icon}</div>
      <div>
        <div className="welcome-metric-value" style={{ color }}>{value}</div>
        <div className="welcome-metric-label">{label}</div>
      </div>
    </div>
  );
}

/* ── Feature card ─────────────────────────────────── */
function FeatureCard({ icon, title, desc, color, delay }) {
  return (
    <div className="welcome-feature-card" style={{ animationDelay: `${delay}s` }}>
      <div className="welcome-feature-icon" style={{ background: color }}>
        {icon}
      </div>
      <h3 className="welcome-feature-title">{title}</h3>
      <p className="welcome-feature-desc">{desc}</p>
    </div>
  );
}

/* ── Step card ────────────────────────────────────── */
function StepCard({ number, title, desc, delay }) {
  return (
    <div className="welcome-step" style={{ animationDelay: `${delay}s` }}>
      <div className="welcome-step-num">{number}</div>
      <div>
        <div className="welcome-step-title">{title}</div>
        <div className="welcome-step-desc">{desc}</div>
      </div>
    </div>
  );
}

/* ── Main Welcome Page ────────────────────────────── */
export default function WelcomePage() {
  const { seeding, runSeed } = useApp();
  const { user } = useAuth();

  return (
    <div className="welcome-page" id="welcome-page">
      {/* Hero Section */}
      <section className="welcome-hero">
        <div className="welcome-hero-glow" />
        <div className="welcome-hero-content">
          <div className="welcome-greeting fade-in">
            <Sparkles size={18} className="welcome-sparkle-icon" />
            <span>Welcome{user ? `, ${user.name}` : ''} — let's get started</span>
          </div>

          <h1 className="welcome-hero-title fade-in">
            Your Urban Growth
            <br />
            <span className="welcome-hero-gradient">Intelligence Hub</span>
          </h1>

          <p className="welcome-hero-desc fade-in">
            Load the sample dataset to explore Bangalore's 15 high-potential micro-markets.
            Analyze growth velocity scores, price trajectories, infrastructure impact,
            and investment ratings — all in one interactive dashboard.
          </p>

          <div className="welcome-cta-row fade-in">
            <button
              className="welcome-seed-btn"
              onClick={runSeed}
              disabled={seeding}
              id="btn-seed-data"
            >
              {seeding ? (
                <div className="welcome-btn-loading">
                  <div className="auth-spinner" />
                  <span>Loading data…</span>
                </div>
              ) : (
                <>
                  <Rocket size={18} />
                  <span>Load Sample Dataset</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
            <div className="welcome-cta-hint">
              <Database size={14} />
              <span>15 zones · 360 data points · 43 projects</span>
            </div>
          </div>
        </div>

        {/* Preview Metrics */}
        <div className="welcome-metrics-grid">
          <MetricPreview
            icon={<MapPin size={18} />}
            label="Trackable Zones"
            value="15"
            color="var(--accent-cyan)"
            delay={0.1}
          />
          <MetricPreview
            icon={<TrendingUp size={18} />}
            label="Score Dimensions"
            value="4"
            color="var(--accent-emerald)"
            delay={0.2}
          />
          <MetricPreview
            icon={<BarChart3 size={18} />}
            label="Data Points/Zone"
            value="24"
            color="var(--accent-blue)"
            delay={0.3}
          />
          <MetricPreview
            icon={<Target size={18} />}
            label="Projection Horizon"
            value="60mo"
            color="var(--accent-amber)"
            delay={0.4}
          />
        </div>
      </section>

      {/* Features Grid */}
      <section className="welcome-features-section">
        <div className="welcome-section-header">
          <h2 className="welcome-section-title">Platform Capabilities</h2>
          <p className="welcome-section-desc">
            Everything you need for data-driven real estate investment decisions
          </p>
        </div>

        <div className="welcome-features-grid">
          <FeatureCard
            icon={<TrendingUp size={22} color="white" />}
            title="Growth Velocity Score"
            desc="Proprietary 0–100 composite score combining infrastructure, market activity, price momentum, and supply-demand metrics."
            color="linear-gradient(135deg, #06b6d4, #3b82f6)"
            delay={0.1}
          />
          <FeatureCard
            icon={<Globe size={22} color="white" />}
            title="Geospatial Heatmaps"
            desc="Interactive CARTO-powered dark map with zone polygons, color-coded by growth potential. Click any zone for deep analytics."
            color="linear-gradient(135deg, #10b981, #06b6d4)"
            delay={0.2}
          />
          <FeatureCard
            icon={<Layers size={22} color="white" />}
            title="Delta Analysis"
            desc="Advanced rental yield vs. capital appreciation gap analysis with automated Strong Buy / Buy / Hold / Sell ratings."
            color="linear-gradient(135deg, #6366f1, #a855f7)"
            delay={0.3}
          />
          <FeatureCard
            icon={<Zap size={22} color="white" />}
            title="Price Projections"
            desc="Linear-regression-based 24 to 60-month forecasts with confidence decay scoring for each zone."
            color="linear-gradient(135deg, #f59e0b, #f43f5e)"
            delay={0.4}
          />
          <FeatureCard
            icon={<Shield size={22} color="white" />}
            title="Infrastructure Tracking"
            desc="Real-time tracking of metro extensions, flyovers, IT parks, and municipal projects impacting zone valuations."
            color="linear-gradient(135deg, #3b82f6, #6366f1)"
            delay={0.5}
          />
          <FeatureCard
            icon={<BarChart3 size={22} color="white" />}
            title="Comparative Analytics"
            desc="Side-by-side zone comparison with radar charts, scatter plots, and sortable data tables for portfolio analysis."
            color="linear-gradient(135deg, #a855f7, #f43f5e)"
            delay={0.6}
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="welcome-steps-section">
        <div className="welcome-section-header">
          <h2 className="welcome-section-title">How It Works</h2>
          <p className="welcome-section-desc">Three steps to actionable investment insights</p>
        </div>

        <div className="welcome-steps-grid">
          <StepCard
            number="01"
            title="Load Zone Data"
            desc="Ingest 15 Bangalore micro-markets with 24 months of price, listing, search volume, and transaction data."
            delay={0.1}
          />
          <StepCard
            number="02"
            title="Analyze Growth Scores"
            desc="Our analytics engine computes GVS, delta analysis, and projections across infrastructure, market, price, and supply/demand dimensions."
            delay={0.2}
          />
          <StepCard
            number="03"
            title="Make Informed Decisions"
            desc="Explore interactive heatmaps, compare zones, review investment ratings, and export data for further analysis."
            delay={0.3}
          />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="welcome-bottom-cta">
        <h2 className="welcome-bottom-title">Ready to explore?</h2>
        <button
          className="welcome-seed-btn"
          onClick={runSeed}
          disabled={seeding}
          id="btn-seed-data-bottom"
        >
          {seeding ? (
            <div className="welcome-btn-loading">
              <div className="auth-spinner" />
              <span>Loading data…</span>
            </div>
          ) : (
            <>
              <Rocket size={18} />
              <span>Load Sample Dataset</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </section>
    </div>
  );
}
