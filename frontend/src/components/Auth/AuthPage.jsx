import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Eye, EyeOff, Mail, Lock, User, ArrowRight,
  TrendingUp, MapPin, BarChart3, Shield, Zap, Globe,
} from 'lucide-react';

/* ── Animated background particle ─────────────────── */
function FloatingOrb({ delay, size, x, y, color }) {
  return (
    <div
      className="auth-orb"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        background: color,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

/* ── Feature card on the left panel ───────────────── */
function FeatureItem({ icon, title, desc }) {
  return (
    <div className="auth-feature-item">
      <div className="auth-feature-icon">{icon}</div>
      <div>
        <div className="auth-feature-title">{title}</div>
        <div className="auth-feature-desc">{desc}</div>
      </div>
    </div>
  );
}

/* ── Main Auth Page ───────────────────────────────── */
export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const { login, signup, authLoading, error, clearError } = useAuth();

  useEffect(() => {
    clearError();
    setForm({ name: '', email: '', password: '' });
  }, [mode, clearError]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      await login(form.email, form.password);
    } else {
      await signup(form.name, form.email, form.password);
    }
  };

  const toggleMode = () => setMode(mode === 'login' ? 'register' : 'login');

  return (
    <div className="auth-page" id="auth-page">
      {/* Ambient orbs */}
      <FloatingOrb delay={0}   size={400} x={10}  y={20}  color="radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)" />
      <FloatingOrb delay={2}   size={350} x={75}  y={60}  color="radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%)" />
      <FloatingOrb delay={4}   size={300} x={50}  y={10}  color="radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)" />
      <FloatingOrb delay={1.5} size={250} x={85}  y={15}  color="radial-gradient(circle, rgba(59,130,246,0.10) 0%, transparent 70%)" />

      <div className="auth-container">
        {/* Left — Branding Panel */}
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-brand-logo">
              <div className="auth-logo-icon">UP</div>
              <div>
                <div className="auth-logo-title">UrbanPulse</div>
                <div className="auth-logo-subtitle">Growth Intelligence Platform</div>
              </div>
            </div>

            <div className="auth-brand-hero">
              <h1 className="auth-hero-title">
                Predict Urban Growth.
                <br />
                <span className="auth-hero-gradient">Invest Smarter.</span>
              </h1>
              <p className="auth-hero-desc">
                Advanced geospatial analytics and machine learning models that identify
                high-growth real estate zones before the market catches up.
              </p>
            </div>

            <div className="auth-features">
              <FeatureItem
                icon={<TrendingUp size={18} />}
                title="Growth Velocity Score"
                desc="Proprietary algorithm scoring 0–100 across 4 dimensions"
              />
              <FeatureItem
                icon={<MapPin size={18} />}
                title="Interactive Heat Maps"
                desc="Geospatial visualization of micro-market potential"
              />
              <FeatureItem
                icon={<BarChart3 size={18} />}
                title="Delta Analysis"
                desc="Rental yield vs. appreciation gap with investment ratings"
              />
              <FeatureItem
                icon={<Shield size={18} />}
                title="Trend Projections"
                desc="24–60 month forecasts with confidence scoring"
              />
            </div>

            <div className="auth-brand-stats">
              <div className="auth-stat">
                <div className="auth-stat-value">15+</div>
                <div className="auth-stat-label">Micro-Markets</div>
              </div>
              <div className="auth-stat">
                <div className="auth-stat-value">4</div>
                <div className="auth-stat-label">Score Dimensions</div>
              </div>
              <div className="auth-stat">
                <div className="auth-stat-value">60mo</div>
                <div className="auth-stat-label">Projections</div>
              </div>
              <div className="auth-stat">
                <div className="auth-stat-value">24/7</div>
                <div className="auth-stat-label">Live Data</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Form Panel */}
        <div className="auth-form-panel">
          <div className="auth-form-wrapper">
            <div className="auth-form-header">
              <h2 className="auth-form-title">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="auth-form-desc">
                {mode === 'login'
                  ? 'Sign in to access your growth intelligence dashboard'
                  : 'Start identifying high-potential investment zones today'}
              </p>
            </div>

            {error && (
              <div className="auth-error" id="auth-error">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} id="auth-form">
              {mode === 'register' && (
                <div className="auth-field">
                  <label className="auth-label">Full Name</label>
                  <div className="auth-input-wrap">
                    <User className="auth-input-icon" size={16} />
                    <input
                      className="auth-input"
                      type="text"
                      name="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={onChange}
                      required
                      minLength={2}
                      id="input-name"
                      autoComplete="name"
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label className="auth-label">Email Address</label>
                <div className="auth-input-wrap">
                  <Mail className="auth-input-icon" size={16} />
                  <input
                    className="auth-input"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={onChange}
                    required
                    id="input-email"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Password</label>
                <div className="auth-input-wrap">
                  <Lock className="auth-input-icon" size={16} />
                  <input
                    className="auth-input"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder={mode === 'register' ? 'Min 6 chars, include a number' : 'Enter your password'}
                    value={form.password}
                    onChange={onChange}
                    required
                    minLength={6}
                    id="input-password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={authLoading}
                id="btn-auth-submit"
              >
                {authLoading ? (
                  <div className="auth-btn-loading">
                    <div className="auth-spinner" />
                    <span>{mode === 'login' ? 'Signing in…' : 'Creating account…'}</span>
                  </div>
                ) : (
                  <div className="auth-btn-content">
                    <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight size={16} />
                  </div>
                )}
              </button>
            </form>

            <div className="auth-toggle">
              <span className="auth-toggle-text">
                {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              </span>
              <button className="auth-toggle-btn" onClick={toggleMode} id="btn-toggle-mode">
                {mode === 'login' ? 'Create one' : 'Sign in'}
              </button>
            </div>

            <div className="auth-footer">
              <div className="auth-footer-badges">
                <div className="auth-footer-badge">
                  <Zap size={12} />
                  <span>256-bit SSL</span>
                </div>
                <div className="auth-footer-badge">
                  <Shield size={12} />
                  <span>SOC 2 Compliant</span>
                </div>
                <div className="auth-footer-badge">
                  <Globe size={12} />
                  <span>GDPR Ready</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
