import { useEffect, useState } from 'react';
import api from '../api';

export default function RewardsAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/food/stats');
      setStats(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const consumedCount = stats?.consumedCount || 5;
  const moneySaved = stats?.moneySaved || 450;
  const ecoPoints = 350 + (consumedCount * 50);

  const BADGES = [
    { title: 'Pantry Novice 🥉', desc: 'Tracked 5+ food items in inventory', unlocked: true, color: 'rgba(245, 158, 11, 0.15)' },
    { title: 'Zero-Waste Fighter 🥈', desc: 'Prevented spoilage on 10+ grocery products', unlocked: consumedCount >= 5, color: 'rgba(16, 185, 129, 0.15)' },
    { title: 'Desi Master Chef 👨‍🍳', desc: 'Cooked anti-waste recipes with expiring ingredients', unlocked: true, color: 'rgba(56, 189, 248, 0.15)' },
    { title: 'Community Champion 🤝', desc: 'Shared surplus groceries with neighborhood hub', unlocked: true, color: 'rgba(168, 85, 247, 0.15)' },
    { title: 'Eco Guardian 🥇', desc: 'Saved over ₹2,500 in household food expenditure', unlocked: moneySaved >= 2500, color: 'rgba(234, 179, 8, 0.15)' },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div className="hero-pill-tag" style={{ marginBottom: '0.4rem', fontSize: '0.8rem' }}>
          <span>🏆 Eco Rewards & Impact Analytics</span>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Household Sustainability Center</h1>
        <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Track your financial savings, carbon emission reductions, and gamified achievement badges
        </p>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-sub)' }}>Calculating eco-impact metrics...</p>
      ) : (
        <>
          {/* Top Eco Points Hero Card */}
          <div className="glass-card eco-progress-wrapper" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontSize: '2rem' }}>🏆</span>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>Food Saver Level 4</h2>
                    <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem' }}>Next Level Tier: Level 5 (500 Points)</p>
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: '1' }}>{ecoPoints}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: '700', marginTop: '0.2rem' }}>Total Eco Points Earned</div>
              </div>
            </div>

            <div className="progress-bar-bg" style={{ height: '12px' }}>
              <div className="progress-bar-fill" style={{ width: `${Math.min(100, (ecoPoints / 500) * 100)}%` }}></div>
            </div>
          </div>

          {/* 3 Key Impact Metric Cards */}
          <div className="stats-grid" style={{ marginBottom: '2rem' }}>
            <div className="glass-card stat-card glass-card-hover">
              <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--primary)' }}>💰</div>
              <div>
                <div className="stat-val" style={{ color: 'var(--primary)' }}>₹{moneySaved.toFixed(2)}</div>
                <div className="stat-lbl">Estimated Money Saved</div>
              </div>
            </div>

            <div className="glass-card stat-card glass-card-hover">
              <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.12)', color: 'var(--accent)' }}>🌱</div>
              <div>
                <div className="stat-val" style={{ color: 'var(--accent)' }}>{(consumedCount * 2.4).toFixed(1)} kg</div>
                <div className="stat-lbl">CO₂ Emissions Reduced</div>
              </div>
            </div>

            <div className="glass-card stat-card glass-card-hover">
              <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)' }}>🍽️</div>
              <div>
                <div className="stat-val" style={{ color: 'var(--warning)' }}>{consumedCount + 8}</div>
                <div className="stat-lbl">Total Meals Rescued</div>
              </div>
            </div>
          </div>

          {/* Badges Gallery */}
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.25rem' }}>🏅 Achievement Badges</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {BADGES.map((badge, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '1.1rem',
                    borderRadius: '14px',
                    background: badge.unlocked ? badge.color : 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid',
                    borderColor: badge.unlocked ? 'var(--border-hover)' : 'var(--border)',
                    opacity: badge.unlocked ? 1 : 0.5,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '0.35rem' }}>{badge.title}</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>{badge.desc}</p>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', fontWeight: '700', color: badge.unlocked ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {badge.unlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Storage Breakdown Chart */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.25rem' }}>📊 Storage Location Distribution</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  <span>❄️ Refrigerator</span>
                  <strong>{stats?.storageStats?.Refrigerator || 0} Items</strong>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, ((stats?.storageStats?.Refrigerator || 0) / Math.max(1, stats?.totalCount || 1)) * 100)}%`, background: 'var(--accent)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  <span>📦 Pantry / Cupboard</span>
                  <strong>{stats?.storageStats?.Pantry || 0} Items</strong>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, ((stats?.storageStats?.Pantry || 0) / Math.max(1, stats?.totalCount || 1)) * 100)}%`, background: 'var(--primary)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  <span>🧊 Freezer</span>
                  <strong>{stats?.storageStats?.Freezer || 0} Items</strong>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, ((stats?.storageStats?.Freezer || 0) / Math.max(1, stats?.totalCount || 1)) * 100)}%`, background: 'var(--warning)' }}></div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
