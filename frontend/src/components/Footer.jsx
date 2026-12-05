import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'privacy' | 'terms' | 'security' | 'status'

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="app-footer">
      <div className="footer-content">
        {/* Col 1: Brand */}
        <div>
          <Link to="/" className="brand-logo" style={{ marginBottom: '0.85rem', display: 'inline-flex' }}>
            <div className="logo-icon-bg">🥫</div>
            <span>Food<span className="logo-gradient-text">Wise</span></span>
          </Link>
          <p className="footer-desc">
            Smart household food inventory management, automatic expiry alerts, and community food rescue.
          </p>
          <div className="footer-socials">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-social-btn" title="GitHub">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="footer-social-btn" title="X (Twitter)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="footer-social-btn" title="LinkedIn">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
            </a>
          </div>
        </div>

        {/* Col 2: Platform */}
        <div>
          <div className="footer-title">Platform</div>
          <ul className="footer-links">
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/inventory">Smart Inventory</Link></li>
            <li><Link to="/recipes">AI Recipes</Link></li>
            <li><Link to="/shopping">Shopping List</Link></li>
            <li><Link to="/mess-rescue">Mess Rescue</Link></li>
          </ul>
        </div>

        {/* Col 3: Company */}
        <div>
          <div className="footer-title">Company</div>
          <ul className="footer-links">
            <li><Link to="/mess-rescue">Verified NGOs</Link></li>
            <li><Link to="/rewards">Impact & Rewards</Link></li>
            <li><button type="button" onClick={() => setActiveModal('privacy')}>Privacy Policy</button></li>
            <li><button type="button" onClick={() => setActiveModal('terms')}>Terms of Service</button></li>
            <li><button type="button" onClick={() => setActiveModal('security')}>Security</button></li>
          </ul>
        </div>

        {/* Col 4: Newsletter */}
        <div>
          <div className="footer-title">Stay Connected</div>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.82rem', marginBottom: '0.75rem', lineHeight: '1.45' }}>
            Get smart food-saving hacks and zero-waste kitchen tips.
          </p>

          {subscribed ? (
            <div style={{ padding: '0.55rem 0.75rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '8px', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: '700' }}>
              ✓ Subscribed! Welcome to FoodWise.
            </div>
          ) : (
            <form onSubmit={handleSubscribe}>
              <div className="newsletter-box">
                <input
                  type="email"
                  placeholder="Enter email"
                  className="newsletter-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  Subscribe
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Bar: Clean Single Line */}
      <div className="footer-bottom">
        <div>
          © {new Date().getFullYear()} FoodWise. All rights reserved.
        </div>
        <div className="footer-legal">
          <button type="button" onClick={() => setActiveModal('privacy')}>Privacy</button>
          <span>•</span>
          <button type="button" onClick={() => setActiveModal('terms')}>Terms</button>
          <span>•</span>
          <button type="button" onClick={() => setActiveModal('security')}>Security</button>
          <span>•</span>
          <button type="button" onClick={() => setActiveModal('status')}>Status</button>
        </div>
      </div>

      {/* Clean Modal for Policy & Security Dialogs */}
      {activeModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '560px', maxHeight: '80vh', overflowY: 'auto', padding: '1.5rem', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0 }}>
                {activeModal === 'privacy' && '🛡️ Privacy Policy'}
                {activeModal === 'terms' && '📜 Terms of Service'}
                {activeModal === 'security' && '🔒 Security Architecture'}
                {activeModal === 'status' && '🟢 Platform System Status'}
              </h3>
              <button onClick={() => setActiveModal(null)} className="btn btn-outline" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                ✕ Close
              </button>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', lineHeight: '1.6' }}>
              {activeModal === 'privacy' && (
                <div>
                  <p><strong>Zero Data Selling Guarantee:</strong> FoodWise does not monetize, sell, or trade your grocery or dietary consumption records.</p>
                  <p>All data is encrypted in transit and stored safely under authenticated user accounts.</p>
                </div>
              )}

              {activeModal === 'terms' && (
                <div>
                  <p><strong>Community Charter:</strong> FoodWise connects households and institutions to eliminate food waste.</p>
                  <p>Users must ensure all shared cooked items adhere to basic kitchen hygiene standards and are collected safely within the stated shelf-life window.</p>
                </div>
              )}

              {activeModal === 'security' && (
                <div>
                  <p><strong>Security Protocols:</strong> Passwords are cryptographically hashed using multi-round <code>bcryptjs</code>.</p>
                  <p>Session access is validated via signed JWT tokens over TLS encryption.</p>
                </div>
              )}

              {activeModal === 'status' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: '6px' }}>
                    <span>API Server (Port 5000)</span>
                    <span style={{ color: '#10b981', fontWeight: '700' }}>🟢 Operational</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: '6px' }}>
                    <span>Database Engine</span>
                    <span style={{ color: '#10b981', fontWeight: '700' }}>🟢 Connected</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: '6px' }}>
                    <span>AI Recipe Studio</span>
                    <span style={{ color: '#10b981', fontWeight: '700' }}>🟢 Online</span>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
              <button onClick={() => setActiveModal(null)} className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.82rem' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
