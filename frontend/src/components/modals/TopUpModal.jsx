import React, { useState } from 'react';
import { X, PlusCircle, AlertTriangle, ShieldCheck, Check } from 'lucide-react';
import { walletApi } from '../../api/services';
import { useNotification } from '../../context/NotificationContext';

const TopUpModal = ({ isOpen, onClose, onSuccess }) => {
  const [amount, setAmount] = useState('100.00');
  const [paymentMethod, setPaymentMethod] = useState('VIRTUAL_TEST_CARD');
  const [submitting, setSubmitting] = useState(false);
  const { showSuccess, showError } = useNotification();

  if (!isOpen) return null;

  const presetAmounts = ['25.00', '50.00', '100.00', '250.00', '500.00', '1000.00'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0) {
      showError('Please enter a valid amount.');
      return;
    }

    setSubmitting(true);
    try {
      await walletApi.topUp({
        amount: val,
        paymentMethod,
        description: `Simulated sandbox deposit via ${paymentMethod}`,
      });

      showSuccess(`Simulated top-up of $${val.toFixed(2)} completed successfully!`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      showError(err.message || 'Top-up failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '2rem',
          position: 'relative',
          animation: 'slideIn 0.2s ease-out',
        }}
      >
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', color: '#64748b' }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: '#ecfdf5',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PlusCircle size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Simulated Wallet Top-Up</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Add test balance to your SmartPay wallet</p>
          </div>
        </div>

        {/* Mandatory Transparency Disclaimer */}
        <div
          style={{
            padding: '0.75rem 0.85rem',
            borderRadius: '10px',
            backgroundColor: '#fffbeb',
            border: '1px solid #fde68a',
            fontSize: '0.75rem',
            color: '#92400e',
            display: 'flex',
            gap: '0.5rem',
            marginBottom: '1.25rem',
            lineHeight: 1.4,
          }}
        >
          <AlertTriangle size={16} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            <strong>Simulated Sandbox Environment:</strong> This top-up is a sandbox demonstration feature. It does not process real payment gateways or deduct money from real bank accounts.
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Preset Chips */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label">Select Preset Amount</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {presetAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: amount === preset ? '2px solid #2563eb' : '1px solid #e2e8f0',
                    backgroundColor: amount === preset ? '#eff6ff' : '#ffffff',
                    color: amount === preset ? '#1d4ed8' : '#334155',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                  }}
                >
                  ${preset}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="form-group">
            <label className="form-label">Custom Top-Up Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="1.00"
              max="50000.00"
              className="form-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {/* Simulated Payment Channel */}
          <div className="form-group">
            <label className="form-label">Simulated Payment Channel</label>
            <select
              className="form-input"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="VIRTUAL_TEST_CARD">💳 Virtual Visa Sandbox Card (Ending in 4242)</option>
              <option value="MOCK_NET_BANKING">🏦 Simulated Net Banking (Instant Mock Deposit)</option>
              <option value="MOCK_UPI">📱 Mock UPI / QR Simulation</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{ width: '100%', padding: '0.85rem' }}
          >
            {submitting ? 'Crediting Sandbox Wallet...' : `Top Up $${Number(amount || 0).toFixed(2)}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TopUpModal;

