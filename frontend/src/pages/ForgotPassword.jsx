import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Step 1: Request OTP, Step 2: Verify & Reset
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter your registered Email address or Mobile number');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await api.post('/auth/forgot-password', { identifier });
      setDemoOtp(data.otp);
      setMessage(data.message);
      setStep(2);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP code');
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim() || !newPassword.trim()) {
      setError('Please enter the OTP code and your new password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/reset-password', {
        identifier,
        otp,
        newPassword
      });
      setMessage(data.message);
      setLoading(false);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 220px)', padding: '2rem 1rem' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '2.25rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
          <div className="logo-icon-bg" style={{ margin: '0 auto 0.85rem', width: '46px', height: '46px', fontSize: '1.5rem' }}>
            🔑
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.35rem', color: 'var(--text-main)' }}>
            Reset Password
          </h2>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>
            {step === 1 ? 'Recover account using Email or Mobile Number' : 'Enter verification OTP & your new password'}
          </p>
        </div>

        {error && (
          <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
            ⚠️ {error}
          </div>
        )}

        {message && (
          <div style={{ padding: '0.8rem 1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '10px', color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '1.25rem', fontWeight: '600' }}>
            {message}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group" style={{ marginBottom: '1.6rem' }}>
              <label className="form-label">Email Address or Mobile Number 📱</label>
              <input
                type="text"
                className="form-input"
                placeholder="name@example.com or +1 555-0192"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }} disabled={loading}>
              {loading ? 'Sending OTP Code...' : 'Send Verification OTP 📩📱'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            {/* Demo OTP Fill Banner */}
            {demoOtp && (
              <div style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1px dashed var(--accent)', padding: '0.75rem 0.9rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Verification OTP Code: <strong style={{ color: 'var(--accent)', fontSize: '1rem', letterSpacing: '2px' }}>{demoOtp}</strong></span>
                <button
                  type="button"
                  onClick={() => setOtp(demoOtp)}
                  className="btn btn-outline"
                  style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}
                >
                  Auto Fill
                </button>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">6-Digit Verification OTP *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 482910"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.6rem' }}>
              <label className="form-label">New Password *</label>
              <input
                type="password"
                className="form-input"
                placeholder="•••••••• (Min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={() => setStep(1)} className="btn btn-outline" style={{ flex: 1 }}>
                Back
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                {loading ? 'Resetting...' : 'Reset Password →'}
              </button>
            </div>
          </form>
        )}

        <div style={{ marginTop: '1.75rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-sub)', borderTop: '1px solid var(--border)', paddingTop: '1.1rem' }}>
          Remember your password?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
