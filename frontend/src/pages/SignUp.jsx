import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const ONBOARDING_STEPS = [
  {
    id: 'track',
    pill: '📦 Track Stock',
    title: 'Organize Fridge, Pantry & Freezer in one place',
    desc: 'Solves lost receipts and forgotten groceries by keeping every item and expiry countdown visible at a glance.',
    highlight: '✨ Instant expiry alerts & smart restock list',
  },
  {
    id: 'cook',
    pill: '🍳 Cook Smart',
    title: 'Turn expiring ingredients into real meals',
    desc: 'Solves the "what should I cook today?" problem by matching expiring stock to Indian recipes and deducting used quantities automatically.',
    highlight: '✨ Real-time inventory deduction & Eco Points',
  },
  {
    id: 'share',
    pill: '🤝 Share & Rescue',
    title: 'Route surplus food before it goes to waste',
    desc: 'Solves both bulk mess leftovers and household surpluses by connecting donors with NGOs or letting neighbours pick only the items they need.',
    highlight: '✨ Zero-waste community & verified NGO network',
  },
];

export default function SignUp() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [activeStepId, setActiveStepId] = useState('track');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const activeStep = ONBOARDING_STEPS.find((s) => s.id === activeStepId) || ONBOARDING_STEPS[0];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      setLoading(false);
    }
  };

  return (
    <div className="auth-stage">
      <div className="auth-ambient-orb auth-ambient-orb-1" />
      <div className="auth-ambient-orb auth-ambient-orb-2" />
      <div className="auth-grid-overlay" />

      <div className="auth-split-shell">
        {/* Left Clean Interactive Onboarding Showcase */}
        <div className="auth-showcase">
          <div className="hero-pill-tag" style={{ width: 'fit-content', fontSize: '0.8rem' }}>
            <span>🚀 Quick Setup • Free Forever</span>
          </div>

          <h1 style={{ fontSize: '2.55rem', fontWeight: '800', lineHeight: '1.12', letterSpacing: '-0.03em', color: 'var(--text-main)' }}>
            Start Building a<br />
            <span className="logo-gradient-text">Zero-Waste Kitchen.</span>
          </h1>

          <p style={{ color: 'var(--text-sub)', fontSize: '0.96rem', lineHeight: '1.55', maxWidth: '470px' }}>
            See how FoodWise helps you save food, money, and effort in three simple steps:
          </p>

          {/* Interactive 3-Step Pills */}
          <div className="auth-role-pills">
            {ONBOARDING_STEPS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveStepId(item.id)}
                className={`auth-role-pill ${activeStepId === item.id ? 'active' : ''}`}
              >
                {item.pill}
              </button>
            ))}
          </div>

          {/* Single Clean Spotlight Card */}
          <div className="auth-spotlight-box" style={{ maxWidth: '490px' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              {activeStep.title}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-sub)', lineHeight: '1.5', marginBottom: '0.85rem' }}>
              {activeStep.desc}
            </p>
            <div style={{ display: 'inline-block', fontSize: '0.76rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '0.32rem 0.7rem', borderRadius: '8px' }}>
              {activeStep.highlight}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            <span>✦ Smart Inventory</span>
            <span>✦ Anti-Waste Recipes</span>
            <span>✦ Community Rescue</span>
          </div>
        </div>

        {/* Right Elevated Create Account Card */}
        <div className="glass-card auth-form-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="logo-icon-bg" style={{ width: '42px', height: '42px', fontSize: '1.35rem' }}>
                🥫
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)' }}>FoodWise</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Create Personal or Mess Account</div>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.25rem 0.6rem', borderRadius: '999px' }}>
              ✨ Free Sign Up
            </span>
          </div>

          <h2 style={{ fontSize: '1.65rem', fontWeight: '800', marginBottom: '0.25rem', color: 'var(--text-main)' }}>
            Create Account
          </h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.88rem', marginBottom: '1.35rem' }}>
            Join FoodWise to track groceries and stop food waste
          </p>

          {error && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1.15rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">👤</span>
                <input
                  type="text"
                  name="name"
                  className="form-input auth-input-with-icon"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Alex Johnson"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">✉️</span>
                <input
                  type="email"
                  name="email"
                  className="form-input auth-input-with-icon"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mobile / WhatsApp Number</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">📱</span>
                <input
                  type="tel"
                  name="phone"
                  className="form-input auth-input-with-icon"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210 (for pickup contact)"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.35rem' }}>
              <label className="form-label">Password</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-input auth-input-with-icon"
                  style={{ paddingRight: '2.5rem' }}
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="auth-password-toggle"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                fontSize: '0.95rem',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 10px 25px -8px rgba(16, 185, 129, 0.55)',
              }}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Get Started Free →'}
            </button>
          </form>

          <div style={{ marginTop: '1.4rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-sub)', borderTop: '1px solid var(--border)', paddingTop: '1.05rem' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
