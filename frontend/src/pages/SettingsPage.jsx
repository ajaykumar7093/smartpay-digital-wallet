import React, { useState } from 'react';
import { Lock, Shield, Bell, Moon, Sun, Check, AlertCircle } from 'lucide-react';
import { userApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';

const SettingsPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Preference simulation toggles
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [transferConfirm, setTransferConfirm] = useState(true);
  const [twoFactorSim, setTwoFactorSim] = useState(false);

  const { showSuccess, showError } = useNotification();

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    setSavingPassword(true);
    try {
      await userApi.changePassword({
        currentPassword,
        newPassword,
      });

      showSuccess('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
      showError(err.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>Account Settings</h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Configure security credentials, notification triggers, and preferences
        </p>
      </div>

      {/* Password Security Card */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Change Password</h3>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Update your account password with BCrypt salt hashing</p>
          </div>
        </div>

        {passwordError && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.825rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="btn-primary"
            style={{ marginTop: '0.5rem' }}
          >
            {savingPassword ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Security Preferences Card */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Security Preferences</h3>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Configure authorization checkpoints and alerts</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>Transaction Notifications</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Receive instant notifications for every incoming or outgoing transfer</div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => {
                setEmailAlerts(e.target.checked);
                showSuccess('Notification preference saved');
              }}
              style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>Transfer Confirmation Dialog</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Always prompt for explicit confirmation before executing wallet debit</div>
            </div>
            <input
              type="checkbox"
              checked={transferConfirm}
              onChange={(e) => {
                setTransferConfirm(e.target.checked);
                showSuccess('Confirmation preference saved');
              }}
              style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0' }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>Two-Factor Authentication (Simulation)</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Require one-time verification code for high-value transfers above $1,000</div>
            </div>
            <input
              type="checkbox"
              checked={twoFactorSim}
              onChange={(e) => {
                setTwoFactorSim(e.target.checked);
                showSuccess(`2FA simulation ${e.target.checked ? 'enabled' : 'disabled'}`);
              }}
              style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

