import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import EditFoodModal from '../components/EditFoodModal';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterLocation, setFilterLocation] = useState('All');
  const [editingItem, setEditingItem] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [allItemsRes, upcomingRes, statsRes] = await Promise.all([
        api.get('/food'),
        api.get('/food/notifications'),
        api.get('/food/stats')
      ]);
      setItems(allItemsRes.data || []);
      setUpcoming(upcomingRes.data || []);
      setStats(statsRes.data || null);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleConsume = async (id, name) => {
    if (!window.confirm(`Mark "${name}" as consumed? You'll earn +50 Eco Points!`)) return;
    try {
      await api.post(`/food/${id}/consume`);
      setMessage(`🎉 Marked "${name}" as consumed! +50 Eco Points earned.`);
      loadDashboardData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to mark item as consumed');
    }
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const { data } = await api.post('/food/seed');
      setMessage(`✨ ${data.message}`);
      setSeeding(false);
      loadDashboardData();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to seed sample groceries');
      setSeeding(false);
    }
  };

  const calculateDaysLeft = (expiryDate) => {
    const diff = new Date(expiryDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 🌅';
    if (hour < 18) return 'Good Afternoon ☀️';
    return 'Good Evening 🌙';
  };

  const totalCount = stats?.totalCount || items.length;
  const urgentCount = stats?.urgentCount || 0;
  const upcomingCount = stats?.upcomingCount || 0;
  const safeCount = stats?.safeCount || 0;
  const ecoPoints = 350 + ((stats?.consumedCount || 0) * 50);

  const filteredUpcoming = filterLocation === 'All'
    ? upcoming
    : upcoming.filter(i => (i.storageLocation || '').toLowerCase().includes(filterLocation.toLowerCase()));

  return (
    <div className="page-container">
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="hero-pill-tag" style={{ marginBottom: '0.4rem', fontSize: '0.8rem' }}>
            <span>{getGreeting()}</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
            FoodWise Intelligence Center
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Real-time expiry monitoring, anti-waste recipe suggestions & household savings
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button onClick={handleSeedData} className="btn btn-outline" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }} disabled={seeding}>
            {seeding ? 'Seeding...' : '✨ Load Sample Data'}
          </button>
          <Link to="/inventory" className="btn btn-outline" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
            📋 Inventory ({totalCount})
          </Link>
          <Link to="/add-food" className="btn btn-primary" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
            + Add Product
          </Link>
        </div>
      </div>

      {message && (
        <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {message}
        </div>
      )}

      {/* Gamification Eco-Saver Badge & Progress */}
      <div className="eco-progress-wrapper glass-card-hover">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.3rem' }}>🥇</span>
              <span style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--primary)' }}>Food Saver Level 4</span>
              <span className="status-badge badge-safe">{ecoPoints} Eco Points</span>
            </div>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
              Prevented food waste on {stats?.consumedCount || 0} products • Saved ₹{(stats?.moneySaved || 450.00).toFixed(2)} in groceries!
            </p>
          </div>
          <Link to="/rewards" className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
            View Badges & Impact 🏆
          </Link>
        </div>
        <div className="progress-bar-bg">
          <div className="progress-bar-fill" style={{ width: `${Math.min(100, (ecoPoints / 500) * 100)}%` }}></div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card glass-card-hover">
          <div className="stat-icon" style={{ background: 'rgba(56, 189, 248, 0.12)', color: 'var(--accent)' }}>📦</div>
          <div>
            <div className="stat-val">{totalCount}</div>
            <div className="stat-lbl">Tracked Items</div>
          </div>
        </div>

        <div className="glass-card stat-card glass-card-hover">
          <div className="stat-icon" style={{ background: 'rgba(244, 63, 94, 0.12)', color: 'var(--danger)' }}>⚠️</div>
          <div>
            <div className="stat-val" style={{ color: 'var(--danger)' }}>{urgentCount}</div>
            <div className="stat-lbl">&lt; 48 Hours</div>
          </div>
        </div>

        <div className="glass-card stat-card glass-card-hover">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.12)', color: 'var(--warning)' }}>🟠</div>
          <div>
            <div className="stat-val" style={{ color: 'var(--warning)' }}>{upcomingCount}</div>
            <div className="stat-lbl">3-7 Days Left</div>
          </div>
        </div>

        <div className="glass-card stat-card glass-card-hover">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.12)', color: 'var(--primary)' }}>🟢</div>
          <div>
            <div className="stat-val" style={{ color: 'var(--primary)' }}>{safeCount}</div>
            <div className="stat-lbl">Safe Items</div>
          </div>
        </div>
      </div>

      {/* Module Shortcuts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <Link to="/recipes" className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textDecoration: 'none', color: 'var(--text-main)', padding: '1rem' }}>
          <span style={{ fontSize: '1.8rem' }}>🍳</span>
          <div>
            <strong style={{ fontSize: '0.95rem' }}>AI Recipe Engine</strong>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.78rem' }}>Cook with expiring items</p>
          </div>
        </Link>

        <Link to="/shopping" className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textDecoration: 'none', color: 'var(--text-main)', padding: '1rem' }}>
          <span style={{ fontSize: '1.8rem' }}>🛒</span>
          <div>
            <strong style={{ fontSize: '0.95rem' }}>Re-Stock List</strong>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.78rem' }}>Transfer bought groceries</p>
          </div>
        </Link>

        <Link to="/community" className="glass-card glass-card-hover" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', textDecoration: 'none', color: 'var(--text-main)', padding: '1rem' }}>
          <span style={{ fontSize: '1.8rem' }}>🤝</span>
          <div>
            <strong style={{ fontSize: '0.95rem' }}>Community Share</strong>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.78rem' }}>Donate surplus food</p>
          </div>
        </Link>
      </div>

      {/* Expiry Alerts Table Section */}
      <div className="glass-card" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.8rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '700' }}>⚠️ Priority Expiry Alerts</h2>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem' }}>Products requiring immediate consumption or action</p>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', maxWidth: '100%' }}>
            {['All', 'Refrigerator', 'Pantry', 'Freezer'].map((loc) => (
              <button
                key={loc}
                onClick={() => setFilterLocation(loc)}
                style={{
                  background: filterLocation === loc ? 'var(--primary)' : 'transparent',
                  color: filterLocation === loc ? '#ffffff' : 'var(--text-sub)',
                  border: '1px solid',
                  borderColor: filterLocation === loc ? 'var(--primary)' : 'var(--border)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  whiteSpace: 'nowrap'
                }}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-sub)', padding: '2rem 0', textAlign: 'center' }}>Loading live alerts...</p>
        ) : filteredUpcoming.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.4rem' }}>🎉</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>No Food Items Expiring Soon!</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '1rem' }}>All tracked food in this category is currently safe.</p>
            <button onClick={handleSeedData} className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
              ✨ Load Sample Items to Test
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Storage</th>
                  <th>Expiry Date</th>
                  <th>Urgency Status</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUpcoming.map((item) => {
                  const days = calculateDaysLeft(item.expiryDate);
                  return (
                    <tr key={item._id}>
                      <td><strong style={{ fontSize: '0.95rem' }}>{item.name}</strong></td>
                      <td>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                          {item.category || 'Pantry'}
                        </span>
                      </td>
                      <td>{item.quantity || '1'}</td>
                      <td>
                        <span style={{ padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', fontSize: '0.8rem' }}>
                          {item.storageLocation || 'Pantry'}
                        </span>
                      </td>
                      <td>{new Date(item.expiryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>
                        {days <= 1 ? (
                          <span className="status-badge badge-urgent">🔴 Expires Tomorrow</span>
                        ) : days <= 3 ? (
                          <span className="status-badge badge-soon">🟠 {days} Days Left</span>
                        ) : (
                          <span className="status-badge badge-safe">🟡 {days} Days Left</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => handleConsume(item._id, item.name)}
                            className="btn btn-primary"
                            style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                          >
                            Consume 🍽️
                          </button>
                          <button
                            onClick={() => setEditingItem(item)}
                            className="btn btn-outline"
                            style={{ padding: '0.3rem 0.55rem', fontSize: '0.78rem' }}
                          >
                            ✏️ Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Item Modal */}
      {editingItem && (
        <EditFoodModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaveSuccess={() => {
            setMessage('✓ Item updated successfully!');
            loadDashboardData();
            setTimeout(() => setMessage(''), 4000);
          }}
        />
      )}
    </div>
  );
}
