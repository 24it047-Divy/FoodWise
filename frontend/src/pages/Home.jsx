import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { token } = useAuth();

  return (
    <div className="page-container" style={{ marginTop: '2.5rem', marginBottom: '4rem' }}>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', maxWidth: '850px', margin: '0 auto 4.5rem' }}>
        <div className="hero-pill-tag" style={{ margin: '0 auto 1.5rem' }}>
          <span>🌱 Next-Gen AI Food Intelligence & Household Zero-Waste Ecosystem</span>
        </div>
        
        <h1 style={{ fontSize: '3.4rem', fontWeight: '800', lineHeight: '1.15', marginBottom: '1.25rem', letterSpacing: '-0.03em' }}>
          Smart Household Grocery Tracking, <br />
          <span className="logo-gradient-text">Zero Food Waste.</span>
        </h1>
        
        <p style={{ fontSize: '1.15rem', color: 'var(--text-sub)', lineHeight: '1.6', marginBottom: '2.25rem', maxWidth: '720px', marginInline: 'auto' }}>
          FoodWise alerts you before your groceries expire, organizes your pantry & refrigerator, and generates AI anti-waste recipes to save your money and protect the environment.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          {token ? (
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.85rem 2.25rem', fontSize: '1.05rem' }}>
              Go to Intelligence Center →
            </Link>
          ) : (
            <>
              <Link to="/signup" className="btn btn-primary" style={{ padding: '0.85rem 2.25rem', fontSize: '1.05rem' }}>
                Get Started Free →
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ padding: '0.85rem 2rem', fontSize: '1.05rem' }}>
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Dynamic Impact Ticker */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5rem', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '1.25rem 0', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>12,400+</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>Meals Prevented From Waste</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent)' }}>$185+</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>Average Annual Household Savings</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--warning)' }}>&gt;95%</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>Expiration Tracking Accuracy</div>
          </div>
        </div>
      </div>

      {/* How FoodWise Works (3 Steps) */}
      <div style={{ marginBottom: '5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>How FoodWise Works</h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.95rem' }}>Three simple steps to eliminate household food waste forever</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.75rem' }}>
          <div className="glass-card glass-card-hover" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--primary)', fontSize: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              1️⃣
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Add Groceries</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Log food items with quantity, category, and expiry date. Preset pills make entry fast under 20 seconds.
            </p>
          </div>

          <div className="glass-card glass-card-hover" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)', fontSize: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              2️⃣
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Get Expiry Countdown</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Color-coded status badges (&lt;48 hours red, 3-7 days orange) highlight items needing prompt action.
            </p>
          </div>

          <div className="glass-card glass-card-hover" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(56, 189, 248, 0.12)', color: 'var(--accent)', fontSize: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              3️⃣
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Cook AI Recipes</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Generate delicious recipes tailored to expiring items, earn Eco Points, or share excess food with neighbors.
            </p>
          </div>
        </div>
      </div>

      {/* Feature Showcase Grid */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
        <div className="glass-card glass-card-hover">
          <div className="stat-icon" style={{ marginBottom: '1rem', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--primary)' }}>⏰</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Smart Expiry Intelligence</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            Color-coded alerts rank products by urgency so you consume food before it spoils.
          </p>
        </div>

        <div className="glass-card glass-card-hover">
          <div className="stat-icon" style={{ marginBottom: '1rem', background: 'rgba(56, 189, 248, 0.12)', color: 'var(--accent)' }}>🍳</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>AI Recipe Recommendation</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            Instant recipe generator matches your expiring ingredients with 1-click automatic stock deduction.
          </p>
        </div>

        <div className="glass-card glass-card-hover">
          <div className="stat-icon" style={{ marginBottom: '1rem', background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)' }}>🛒</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Smart Re-Stock Shopping</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            Seamlessly build grocery lists and transfer checked bought items into your inventory with 1 click.
          </p>
        </div>

        <div className="glass-card glass-card-hover">
          <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7', marginBottom: '1rem' }}>🤝</div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Community Food Share</h3>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            Donate or pick up unexpired surplus groceries within your local neighborhood sharing board.
          </p>
        </div>
      </div>
    </div>
  );
}
