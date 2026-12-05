import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const ROLE_SPOTLIGHTS = [
  {
    id: 'home',
    pill: '🏠 Home Kitchen',
    title: 'Stop Groceries From Spoiling Unnoticed',
    desc: 'Solves forgotten expiry dates by giving timely alerts, suggesting recipes from what you already have, and updating stock automatically when you cook.',
    highlight: '✨ Smart expiry alerts & recipe matching',
    cardSubtitle: 'Sign in to your smart kitchen & expiry alerts',
  },
  {
    id: 'mess',
    pill: '🏫 Hostel / Mess',
    title: 'Prevent Daily Bulk Cooked Food Waste',
    desc: 'Solves end-of-service hostel mess, canteen & hotel leftovers by connecting fresh surplus directly with verified NGOs, shelters, and students.',
    highlight: '✨ Fast surplus rescue to shelters & NGOs',
    cardSubtitle: 'Sign in to manage mess & NGO food rescue',
  },
  {
    id: 'share',
    pill: '🤝 Neighbour Share',
    title: 'Share Only What Neighbours Actually Need',
    desc: 'Solves single-item wasted trips and all-or-nothing pickups by grouping household or event surpluses where neighbours claim only the specific items they want.',
    highlight: '✨ Worth-the-trip bundles • Selective pickup',
    cardSubtitle: 'Sign in to claim or share neighbourhood bundles',
  },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('home');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const activeSpotlight = ROLE_SPOTLIGHTS.find((r) => r.id === selectedRole) || ROLE_SPOTLIGHTS[0];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <div className="auth-stage">
      <div className="auth-ambient-orb auth-ambient-orb-1" />
      <div className="auth-ambient-orb auth-ambient-orb-2" />
      <div className="auth-grid-overlay" />

      <div className="auth-split-shell">
        {/* Left Clean Interactive Showcase */}
        <div className="auth-showcase">
          <div className="hero-pill-tag" style={{ width: 'fit-content', fontSize: '0.8rem' }}>
            <span>🌱 Smart Food Management &amp; Rescue</span>
          </div>

          <h1 style={{ fontSize: '2.65rem', fontWeight: '800', lineHeight: '1.12', letterSpacing: '-0.03em', color: 'var(--text-main)' }}>
            Zero Food Waste.<br />
            <span className="logo-gradient-text">One Smart Kitchen.</span>
          </h1>

          <p style={{ color: 'var(--text-sub)', fontSize: '0.96rem', lineHeight: '1.55', maxWidth: '470px' }}>
            Select a scenario to see the real-world problem FoodWise solves:
          </p>

          {/* Simple Interactive Role Switcher */}
          <div className="auth-role-pills">
            {ROLE_SPOTLIGHTS.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`auth-role-pill ${selectedRole === role.id ? 'active' : ''}`}
              >
                {role.pill}
              </button>
            ))}
          </div>

          {/* Single Clean Spotlight Card */}
          <div className="auth-spotlight-box" style={{ maxWidth: '490px' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
              {activeSpotlight.title}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-sub)', lineHeight: '1.5', marginBottom: '0.85rem' }}>
              {activeSpotlight.desc}
            </p>
            <div style={{ display: 'inline-block', fontSize: '0.76rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '0.32rem 0.7rem', borderRadius: '8px' }}>
              {activeSpotlight.highlight}
            </div>
          </div>

          {/* Minimal Footer Strip */}
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
            <span>✦ Timely Expiry Alerts</span>
            <span>✦ Real-Time Recipe Sync</span>
            <span>✦ Verified Rescue Network</span>
          </div>
        </div>

        {/* Right Clean Login Card */}
        <div className="glass-card auth-form-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="logo-icon-bg" style={{ width: '42px', height: '42px', fontSize: '1.35rem' }}>
                🥫
              </div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-main)' }}>FoodWise</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Smart Pantry &amp; Rescue</div>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--primary)', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.25rem 0.6rem', borderRadius: '999px' }}>
              🔐 Sign In
            </span>
          </div>

          <h2 style={{ fontSize: '1.7rem', fontWeight: '800', marginBottom: '0.3rem', color: 'var(--text-main)' }}>
            Welcome Back
          </h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            {activeSpotlight.cardSubtitle}
          </p>

          {error && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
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

            <div className="form-group" style={{ marginBottom: '1.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: '600', textDecoration: 'none' }}>
                  Forgot Password? 🔑
                </Link>
              </div>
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
              {loading ? 'Signing In...' : 'Sign In to Dashboard →'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-sub)', borderTop: '1px solid var(--border)', paddingTop: '1.1rem' }}>
            Don&apos;t have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
              Create Free Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
