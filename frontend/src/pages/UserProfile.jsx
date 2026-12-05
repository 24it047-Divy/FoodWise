import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function UserProfile() {
  const { user: currentUser, login } = useAuth();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [seeding, setSeeding] = useState(false);

  // Password Management State
  const [passwordMode, setPasswordMode] = useState('change'); // 'change' or 'otp-reset'
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // OTP Reset Flow State (if user forgot current password)
  const [otpStep, setOtpStep] = useState(1); // 1: Send OTP, 2: Verify & Reset
  const [otpCode, setOtpCode] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [otpNewPassword, setOtpNewPassword] = useState('');
  const [otpConfirmPassword, setOtpConfirmPassword] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  useEffect(() => {
    if (currentUser?.name) setName(currentUser.name);
    if (currentUser?.phone) setPhone(currentUser.phone);
  }, [currentUser]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', { name, phone });
      login(localStorage.getItem('token'), data.user);
      setMessage('✓ Profile updated successfully!');
      setSaving(false);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert('Failed to update profile');
      setSaving(false);
    }
  };

  // 1. Direct Password Change (with current password)
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (!currentPassword) {
      setPasswordError('Please enter your current password');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      setPasswordMessage(data.message || '🔒 Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordLoading(false);
      setTimeout(() => setPasswordMessage(''), 5000);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password');
      setPasswordLoading(false);
    }
  };

  // 2. Request OTP to reset password
  const handleRequestOtp = async () => {
    setPasswordError('');
    setPasswordMessage('');
    setOtpLoading(true);

    const identifier = currentUser?.email || currentUser?.phone;
    if (!identifier) {
      setPasswordError('No email or phone found on account');
      setOtpLoading(false);
      return;
    }

    try {
      const { data } = await api.post('/auth/forgot-password', { identifier });
      setDemoOtp(data.otp);
      setPasswordMessage(data.message || `OTP sent to ${identifier}!`);
      setOtpStep(2);
      setOtpLoading(false);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to generate OTP code');
      setOtpLoading(false);
    }
  };

  // 3. Verify OTP and set new password
  const handleResetPasswordWithOtp = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (!otpCode.trim()) {
      setPasswordError('Please enter the 6-digit verification OTP');
      return;
    }

    if (otpNewPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long');
      return;
    }

    if (otpNewPassword !== otpConfirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    setOtpLoading(true);
    const identifier = currentUser?.email || currentUser?.phone;

    try {
      const { data } = await api.post('/auth/reset-password', {
        identifier,
        otp: otpCode.trim(),
        newPassword: otpNewPassword
      });
      setPasswordMessage(data.message || '🎉 Password reset successfully!');
      setOtpCode('');
      setOtpNewPassword('');
      setOtpConfirmPassword('');
      setDemoOtp('');
      setOtpStep(1);
      setPasswordMode('change');
      setOtpLoading(false);
      setTimeout(() => setPasswordMessage(''), 6000);
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Password reset failed with provided OTP');
      setOtpLoading(false);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('Populate your inventory with 8 realistic sample groceries?')) return;
    setSeeding(true);
    try {
      const { data } = await api.post('/food/seed');
      setMessage(`🎉 ${data.message}`);
      setSeeding(false);
      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      alert('Failed to seed sample groceries');
      setSeeding(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const { data } = await api.get('/food');
      if (!data || data.length === 0) {
        alert('No food items to export.');
        return;
      }

      const headers = ['Product Name', 'Category', 'Quantity', 'Storage Location', 'Expiry Date', 'Estimated Value (₹)', 'Notes'];
      const csvRows = [headers.join(',')];

      data.forEach(item => {
        const row = [
          `"${item.name || ''}"`,
          `"${item.category || ''}"`,
          `"${item.quantity || ''}"`,
          `"${item.storageLocation || ''}"`,
          `"${new Date(item.expiryDate).toLocaleDateString()}"`,
          `"${item.estimatedCost || 4.5}"`,
          `"${item.notes || ''}"`
        ];
        csvRows.push(row.join(','));
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', `FoodWise_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
      a.click();
    } catch (err) {
      alert('Failed to export inventory report');
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '750px' }}>
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        
        {/* Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
          <div className="profile-avatar-btn" style={{ width: '64px', height: '64px', fontSize: '1.8rem', borderRadius: '16px' }}>
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : '👤'}
          </div>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: '800' }}>{currentUser?.name || 'FoodWise User'}</h1>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>{currentUser?.email}</p>
            {currentUser?.phone && (
              <p style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600', marginTop: '0.1rem' }}>
                📱 {currentUser.phone}
              </p>
            )}
            <div style={{ marginTop: '0.4rem' }}>
              <span className="status-badge badge-safe">🌱 Verified Food Saver</span>
            </div>
          </div>
        </div>

        {message && (
          <div style={{ padding: '0.8rem 1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '10px', color: 'var(--primary)', fontSize: '0.9rem', marginBottom: '1.5rem', fontWeight: '600' }}>
            {message}
          </div>
        )}

        {/* 1. Account Details Form */}
        <form onSubmit={handleUpdateProfile} style={{ marginBottom: '2.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1rem' }}>Account Details</h3>
          
          <div className="form-group">
            <label className="form-label">Full Display Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mobile / WhatsApp Number 📱</label>
            <input
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 99999 99999 (for instant community food pickup contact)"
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Email Address (Read-only)</label>
            <input
              type="email"
              className="form-input"
              value={currentUser?.email || ''}
              disabled
              style={{ opacity: 0.7, cursor: 'not-allowed' }}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* 2. Security & Reset Password Section */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.75rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                🔐 Password & Security
              </h3>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
                Manage or reset your login credentials securely
              </p>
            </div>

            {/* Toggle Mode */}
            <div style={{ display: 'flex', background: 'var(--bg-input)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border)' }}>
              <button
                type="button"
                onClick={() => { setPasswordMode('change'); setPasswordError(''); setPasswordMessage(''); }}
                style={{
                  background: passwordMode === 'change' ? 'var(--primary)' : 'transparent',
                  color: passwordMode === 'change' ? '#ffffff' : 'var(--text-sub)',
                  border: 'none',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: '700'
                }}
              >
                Change Password
              </button>
              <button
                type="button"
                onClick={() => { setPasswordMode('otp-reset'); setPasswordError(''); setPasswordMessage(''); }}
                style={{
                  background: passwordMode === 'otp-reset' ? '#3b82f6' : 'transparent',
                  color: passwordMode === 'otp-reset' ? '#ffffff' : 'var(--text-sub)',
                  border: 'none',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: '700'
                }}
              >
                Reset via OTP 🔑
              </button>
            </div>
          </div>

          {passwordError && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1.25rem', fontWeight: '600' }}>
              ⚠️ {passwordError}
            </div>
          )}

          {passwordMessage && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '10px', color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '1.25rem', fontWeight: '600' }}>
              {passwordMessage}
            </div>
          )}

          {/* MODE A: Standard Change Password Form */}
          {passwordMode === 'change' && (
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Current Password *</label>
                  <button
                    type="button"
                    onClick={() => { setPasswordMode('otp-reset'); setPasswordError(''); }}
                    style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.78rem', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                  >
                    Forgot current password? Reset with OTP
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    className="form-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                  >
                    {showCurrentPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">New Password (Min 6 chars) *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      className="form-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                    >
                      {showNewPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={passwordLoading}
                style={{ padding: '0.65rem 1.35rem' }}
              >
                {passwordLoading ? 'Updating Password...' : '🔒 Update Password'}
              </button>
            </form>
          )}

          {/* MODE B: Reset via OTP (For when current password is forgotten or direct reset is desired) */}
          {passwordMode === 'otp-reset' && (
            <div style={{ background: 'var(--bg-card)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '14px', padding: '1.25rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                  🔑 Reset Password with Verification OTP
                </div>
                <p style={{ color: 'var(--text-sub)', fontSize: '0.85rem', margin: 0 }}>
                  We will send a 6-digit verification code to your registered email <strong>{currentUser?.email}</strong>.
                </p>
              </div>

              {otpStep === 1 && (
                <div>
                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={otpLoading}
                    className="btn btn-primary"
                    style={{ background: '#3b82f6', borderColor: '#3b82f6' }}
                  >
                    {otpLoading ? 'Sending OTP Code...' : `📲 Send Verification OTP to ${currentUser?.email}`}
                  </button>
                </div>
              )}

              {otpStep === 2 && (
                <form onSubmit={handleResetPasswordWithOtp}>
                  {demoOtp && (
                    <div style={{ padding: '0.75rem 1rem', background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '10px', color: 'var(--accent)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                      🚀 <strong>Verification OTP:</strong> <code style={{ fontSize: '1.1rem', fontWeight: '800', letterSpacing: '0.15em', background: 'rgba(0,0,0,0.3)', padding: '0.15rem 0.5rem', borderRadius: '6px' }}>{demoOtp}</code>
                      <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', opacity: 0.85 }}>
                        (Use this 6-digit OTP code below to confirm and reset your password)
                      </div>
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">6-Digit Verification Code (OTP) *</label>
                    <input
                      type="text"
                      maxLength="6"
                      className="form-input"
                      placeholder="e.g. 123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      required
                      style={{ letterSpacing: '0.2em', fontSize: '1.1rem', fontWeight: '700' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                    <div className="form-group">
                      <label className="form-label">Set New Password *</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="At least 6 characters"
                        value={otpNewPassword}
                        onChange={(e) => setOtpNewPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Confirm New Password *</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Re-type new password"
                        value={otpConfirmPassword}
                        onChange={(e) => setOtpConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={otpLoading}
                      style={{ background: '#3b82f6', borderColor: '#3b82f6', padding: '0.65rem 1.25rem' }}
                    >
                      {otpLoading ? 'Verifying...' : 'Set New Password →'}
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      disabled={otpLoading}
                      className="btn btn-outline"
                      style={{ padding: '0.65rem 1rem', fontSize: '0.82rem' }}
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* 3. Tools & Export Section */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1rem' }}>Tools & Inventory Export</h3>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button onClick={handleExportCSV} className="btn btn-outline" style={{ flex: 1, minWidth: '200px' }}>
              📥 Export Inventory (CSV Report)
            </button>
            <button onClick={handleSeedData} className="btn btn-outline" style={{ flex: 1, minWidth: '200px' }} disabled={seeding}>
              {seeding ? 'Seeding...' : '✨ Load Sample Groceries'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
