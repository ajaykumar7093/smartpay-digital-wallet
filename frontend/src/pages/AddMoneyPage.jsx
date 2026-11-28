import React, { useState } from 'react';
import {
  PlusCircle,
  AlertTriangle,
  CreditCard,
  Building,
  Smartphone,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { walletApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';

const AddMoneyPage = () => {
  const [amount, setAmount] = useState('100.00');
  const [paymentMethod, setPaymentMethod] = useState('VIRTUAL_TEST_CARD');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);

  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const { refreshBalance } = useOutletContext();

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
      const res = await walletApi.topUp({
        amount: val,
        paymentMethod,
        description: description.trim() || undefined,
      });

      refreshBalance();
      showSuccess(`Simulated top-up of $${val.toFixed(2)} completed!`);
      setSuccessReceipt({
        amount: val,
        newBalance: res.data?.balance,
        paymentMethod,
        timestamp: new Date(),
      });
    } catch (err) {
      showError(err.message || 'Top-up failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>Add Money to Wallet</h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Simulated top-up feature for testing and demonstration
        </p>
      </div>

      {/* Mandatory Disclaimer Box */}
      <div
        style={{
          padding: '1rem',
          borderRadius: '12px',
          backgroundColor: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#92400e',
          display: 'flex',
          gap: '0.75rem',
          fontSize: '0.825rem',
          lineHeight: 1.5,
        }}
      >
        <AlertTriangle size={20} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <strong style={{ display: 'block', marginBottom: '0.2rem', color: '#78350f' }}>
            Simulated Sandbox Deposit Environment
          </strong>
          This feature provides simulated credit to your SmartPay wallet for demonstration purposes. It does not initiate real payment gateway charges or real bank transactions.
        </div>
      </div>

      {successReceipt ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#ecfdf5',
              color: '#10b981',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <CheckCircle2 size={36} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>
            Top-Up Successful!
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.5rem' }}>
            Your SmartPay wallet balance has been updated immediately.
          </p>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              marginBottom: '2rem',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              fontSize: '0.875rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Deposited Amount:</span>
              <strong style={{ color: '#10b981', fontSize: '1.1rem' }}>+${successReceipt.amount.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Updated Balance:</span>
              <strong>${Number(successReceipt.newBalance).toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Channel:</span>
              <span>{successReceipt.paymentMethod}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setSuccessReceipt(null)}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              Add More Funds
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <form onSubmit={handleSubmit}>
            {/* Amount Presets */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Select Amount Preset</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                {presetAmounts.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '10px',
                      border: amount === preset ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      backgroundColor: amount === preset ? '#eff6ff' : '#ffffff',
                      color: amount === preset ? '#1d4ed8' : '#334155',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                    }}
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div className="form-group">
              <label className="form-label">Top-Up Amount ($)</label>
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

            {/* Payment Method Channels */}
            <div className="form-group">
              <label className="form-label">Simulated Funding Method</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { id: 'VIRTUAL_TEST_CARD', label: 'Virtual Visa Test Card (•••• 4242)', icon: CreditCard },
                  { id: 'MOCK_NET_BANKING', label: 'Simulated Net Banking Direct Deposit', icon: Building },
                  { id: 'MOCK_UPI', label: 'Mock UPI / QR Simulation', icon: Smartphone },
                ].map((channel) => {
                  const Icon = channel.icon;
                  const isSelected = paymentMethod === channel.id;
                  return (
                    <div
                      key={channel.id}
                      onClick={() => setPaymentMethod(channel.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.85rem 1rem',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #2563eb' : '1px solid #e2e8f0',
                        backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      <Icon size={20} color={isSelected ? '#2563eb' : '#64748b'} />
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: isSelected ? '#1e40af' : '#334155' }}>
                        {channel.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Deposit Description (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Salary simulation, monthly top-up"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: '0.85rem', marginTop: '1rem' }}
            >
              {submitting ? 'Crediting Sandbox Wallet...' : `Confirm & Add $${Number(amount || 0).toFixed(2)}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AddMoneyPage;

