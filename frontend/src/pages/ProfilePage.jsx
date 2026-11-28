import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Calendar,
  Wallet,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { userApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { updateUser } = useAuth();
  const { showSuccess, showError } = useNotification();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userApi.getProfile();
        if (res.data) {
          setProfile(res.data);
          setFullName(res.data.fullName || '');
          setPhoneNumber(res.data.phoneNumber || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    setSaving(true);
    try {
      const res = await userApi.updateProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
      });

      setProfile(res.data);
      updateUser(res.data);
      showSuccess('Profile information updated successfully!');
    } catch (err) {
      showError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="large" message="Loading profile specifications..." />;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>User Profile</h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Manage your personal details and linked wallet credentials
        </p>
      </div>

      {/* Account Verification & Badges Header */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2563eb, #1e40af)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            fontWeight: 800,
            boxShadow: '0 8px 16px rgba(37, 99, 235, 0.3)',
          }}
        >
          {profile?.fullName?.charAt(0) || 'U'}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>
              {profile?.fullName}
            </h2>
            <span className="badge badge-success">
              <ShieldCheck size={14} />
              <span>KYC Verified</span>
            </span>
          </div>

          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>
            {profile?.email}
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.65rem', fontSize: '0.8rem', color: '#64748b' }}>
            <span>Role: <strong>{profile?.role?.replace('ROLE_', '')}</strong></span>
            <span>Wallet ID: <strong className="font-mono" style={{ color: '#2563eb' }}>{profile?.walletId}</strong></span>
            <span>Member Since: <strong>{new Date(profile?.memberSince).toLocaleDateString()}</strong></span>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '1.25rem' }}>
          Personal Information
        </h3>

        <form onSubmit={handleUpdate}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (Read-only)</label>
            <input
              type="email"
              className="form-input"
              value={profile?.email || ''}
              disabled
              style={{ backgroundColor: '#f8fafc', color: '#94a3b8', cursor: 'not-allowed' }}
            />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem', display: 'block' }}>
              Email address is tied to your cryptographic security key and cannot be changed directly.
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary"
            style={{ marginTop: '0.5rem' }}
          >
            <Save size={16} />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;

