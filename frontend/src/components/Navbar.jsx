import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user: currentUser, logout } = useAuth();

  // Sidebar & Menus state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  // Theme state: 'dark' or 'light'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('foodwise_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('foodwise_theme', theme);
  }, [theme]);

  // Fetch expiring notifications if logged in
  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token, location]);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/food/notifications');
      setNotifications(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  // Close menus on route change
  useEffect(() => {
    setIsSidebarOpen(false);
    setIsProfileMenuOpen(false);
    setIsNotifOpen(false);
  }, [location]);

  // Close popovers when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    setIsSidebarOpen(false);
    setIsProfileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';
  const userInitial = currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : '👤';

  const calculateDaysLeft = (expiryDate) => {
    const diff = new Date(expiryDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <>
      <header className="app-navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Hamburger 3-Lines Button */}
          {token && (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="hamburger-btn"
              title="Open Navigation Menu"
              aria-label="Toggle Navigation Menu"
            >
              <div className="hamburger-line"></div>
              <div className="hamburger-line"></div>
              <div className="hamburger-line"></div>
            </button>
          )}

          {/* Logo */}
          <Link to={token ? "/dashboard" : "/"} className="brand-logo">
            <div className="logo-icon-bg">🥫</div>
            <span>Food<span className="logo-gradient-text">Wise</span></span>
          </Link>
        </div>

        {/* Center Nav Links (Desktop) */}
        {token && (
          <nav className="desktop-nav-links">
            <Link to="/dashboard" className={`nav-link-item ${isActive('/dashboard')}`}>📊 Dashboard</Link>
            <Link to="/inventory" className={`nav-link-item ${isActive('/inventory')}`}>📦 Inventory</Link>
            <Link to="/recipes" className={`nav-link-item ${isActive('/recipes')}`}>🍳 AI Recipes</Link>
            <Link to="/shopping" className={`nav-link-item ${isActive('/shopping')}`}>🛒 Shopping</Link>
            <Link to="/mess-rescue" className={`nav-link-item ${isActive('/mess-rescue')}`}>🏫 Mess Rescue</Link>
            <Link to="/community" className={`nav-link-item ${isActive('/community')}`}>🤝 Share</Link>
            <Link to="/rewards" className={`nav-link-item ${isActive('/rewards')}`}>🏆 Rewards</Link>
          </nav>
        )}

        {/* Right side actions */}
        <div className="nav-actions">
          {/* Theme Switcher Icon Button */}
          <button
            onClick={toggleTheme}
            className="theme-icon-btn"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {token ? (
            <>
              {/* Notification Bell Popover */}
              <div className="profile-menu-wrapper" ref={notifRef}>
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="theme-icon-btn"
                  style={{ position: 'relative' }}
                  title="Expiry Alerts & Notifications"
                >
                  🔔
                  {notifications.length > 0 && (
                    <span className="notif-badge-count">{notifications.length}</span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="profile-dropdown-card notif-dropdown-card">
                    <div className="profile-dropdown-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '800', fontSize: '0.9rem' }}>⚠️ Expiry Alerts ({notifications.length})</span>
                      <Link to="/inventory" onClick={() => setIsNotifOpen(false)} style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: '700' }}>
                        View All
                      </Link>
                    </div>

                    <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '1rem', fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                          🎉 No items expiring within 7 days!
                        </p>
                      ) : (
                        notifications.map((item) => {
                          const days = calculateDaysLeft(item.expiryDate);
                          return (
                            <div key={item._id} className="notif-item-row">
                              <div>
                                <strong style={{ fontSize: '0.85rem' }}>{item.name}</strong>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>
                                  {item.storageLocation || 'Pantry'} • {days <= 1 ? 'Expires Tomorrow!' : `${days} Days Left`}
                                </div>
                              </div>
                              <span className={`status-badge ${days <= 2 ? 'badge-urgent' : 'badge-soon'}`} style={{ fontSize: '0.7rem' }}>
                                {days <= 2 ? '🔴 Urgent' : '🟠 Soon'}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Avatar Icon & Dropdown */}
              <div className="profile-menu-wrapper" ref={profileRef}>
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="profile-avatar-btn"
                  title="User Profile Settings"
                >
                  {userInitial}
                </button>

                {isProfileMenuOpen && (
                  <div className="profile-dropdown-card">
                    <div className="profile-dropdown-header">
                      <div style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                        {currentUser?.name || 'FoodWise Member'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '0.1rem' }}>
                        {currentUser?.email || ''}
                      </div>
                    </div>
                    <ul className="profile-dropdown-menu">
                      <li><Link to="/dashboard" className="profile-dropdown-item">📊 Dashboard</Link></li>
                      <li><Link to="/inventory" className="profile-dropdown-item">📦 My Inventory</Link></li>
                      <li><Link to="/recipes" className="profile-dropdown-item">🍳 AI Recipes</Link></li>
                      <li><Link to="/shopping" className="profile-dropdown-item">🛒 Shopping List</Link></li>
                      <li><Link to="/mess-rescue" className="profile-dropdown-item">🏫 Mess Food Rescue</Link></li>
                      <li><Link to="/community" className="profile-dropdown-item">🤝 Community Share</Link></li>
                      <li><Link to="/rewards" className="profile-dropdown-item">🏆 Rewards & Stats</Link></li>
                      <li><Link to="/profile" className="profile-dropdown-item">⚙️ Profile Settings</Link></li>
                      <li style={{ borderTop: '1px solid var(--border)', marginTop: '0.4rem', paddingTop: '0.4rem' }}>
                        <button onClick={handleLogout} className="profile-dropdown-item logout-item">
                          🚪 Log Out
                        </button>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" style={{ padding: '0.5rem 1.1rem', fontSize: '0.875rem' }}>
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1.1rem', fontSize: '0.875rem' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Slide-out Sidebar Drawer for Mobile & Navigation */}
      {token && (
        <>
          <div
            className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
            onClick={() => setIsSidebarOpen(false)}
          ></div>

          <aside className={`sidebar-drawer ${isSidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
              <Link to="/dashboard" className="brand-logo" onClick={() => setIsSidebarOpen(false)}>
                <div className="logo-icon-bg">🥫</div>
                <span>Food<span className="logo-gradient-text">Wise</span></span>
              </Link>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="close-sidebar-btn"
                title="Close menu"
              >
                ✕
              </button>
            </div>

            <div className="sidebar-content">
              <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid var(--border)', padding: '0.85rem 1rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Logged in as:</div>
                <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-main)', marginTop: '0.1rem' }}>
                  {currentUser?.name || 'FoodWise User'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                  {currentUser?.email || ''}
                </div>
              </div>

              <div className="sidebar-section-title">Main Navigation</div>
              <ul className="sidebar-menu">
                <li><Link to="/dashboard" className={`sidebar-link ${isActive('/dashboard')}`}><span className="sidebar-icon">📊</span><span>Dashboard</span></Link></li>
                <li><Link to="/inventory" className={`sidebar-link ${isActive('/inventory')}`}><span className="sidebar-icon">📦</span><span>Smart Inventory</span></Link></li>
                <li><Link to="/add-food" className={`sidebar-link ${isActive('/add-food')}`}><span className="sidebar-icon">➕</span><span>Add Food Item</span></Link></li>
                <li><Link to="/recipes" className={`sidebar-link ${isActive('/recipes')}`}><span className="sidebar-icon">🍳</span><span>AI Recipe Engine</span></Link></li>
                <li><Link to="/shopping" className={`sidebar-link ${isActive('/shopping')}`}><span className="sidebar-icon">🛒</span><span>Shopping List</span></Link></li>
                <li><Link to="/mess-rescue" className={`sidebar-link ${isActive('/mess-rescue')}`}><span className="sidebar-icon">🏫</span><span>Mess Food Rescue</span></Link></li>
                <li><Link to="/community" className={`sidebar-link ${isActive('/community')}`}><span className="sidebar-icon">🤝</span><span>Community Share</span></Link></li>
                <li><Link to="/rewards" className={`sidebar-link ${isActive('/rewards')}`}><span className="sidebar-icon">🏆</span><span>Rewards & Stats</span></Link></li>
                <li><Link to="/profile" className={`sidebar-link ${isActive('/profile')}`}><span className="sidebar-icon">⚙️</span><span>Profile & Settings</span></Link></li>
              </ul>

              <div className="sidebar-section-title" style={{ marginTop: '1.75rem' }}>Quick Controls</div>
              <ul className="sidebar-menu">
                <li>
                  <button onClick={toggleTheme} className="sidebar-link" style={{ width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}>
                    <span className="sidebar-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
                    <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
                  </button>
                </li>
                <li>
                  <button onClick={handleLogout} className="sidebar-link sidebar-logout" style={{ width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer' }}>
                    <span className="sidebar-icon">🚪</span>
                    <span>Log Out</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="sidebar-footer">
              🌱 FoodWise v1.0 • Smart Food Management
            </div>
          </aside>
        </>
      )}
    </>
  );
}
