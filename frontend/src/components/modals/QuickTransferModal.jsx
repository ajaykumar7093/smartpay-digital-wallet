import React, { useState } from 'react';
import { X, Send, AlertCircle, CheckCircle2, UserCheck, Shield } from 'lucide-react';
import { transferApi } from '../../api/services';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../common/LoadingSpinner';

const QuickTransferModal = ({ isOpen, onClose, onSuccess, currentBalance = 0 }) => {
  const [receiverInput, setReceiverInput] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifiedReceiver, setVerifiedReceiver] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showSuccess, showError } = useNotification();

  if (!isOpen) return null;

  const handleVerify = async () => {
    if (!receiverInput.trim()) return;
    setVerifying(true);
    setVerifyError('');
    setVerifiedReceiver(null);

    try {
      const res = await transferApi.verifyReceiver(receiverInput.trim());
      if (res.data && res.data.exists) {
        setVerifiedReceiver(res.data);
      } else {
        setVerifyError(res.data?.message || 'Receiver not found.');
      }
    } catch (err) {
      setVerifyError(err.message || 'Error verifying recipient.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const transferAmount = Number(amount);
    if (!transferAmount || transferAmount <= 0) {
      showError('Please enter a valid transfer amount.');
      return;
    }

    if (transferAmount > currentBalance) {
      showError(`Insufficient balance. You have $${Number(currentBalance).toFixed(2)} available.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await transferApi.transferMoney({
        receiverIdentifier: receiverInput.trim(),
        amount: transferAmount,
        description: description.trim() || undefined,
        idempotencyKey: 'IDEMP-' + Date.now(),
      });

      showSuccess(`Successfully sent $${transferAmount.toFixed(2)} to ${res.data?.receiverName || 'recipient'}!`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      showError(err.message || 'Transfer failed.');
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
          maxWidth: '500px',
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Send size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Quick Money Transfer</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Wallet-to-Wallet instant zero-fee transfer</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Recipient Input & Verify */}
          <div className="form-group">
            <label className="form-label">Recipient (Email or Wallet ID)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. sarah@smartpay.com or SWP-SARAH202"
                value={receiverInput}
                onChange={(e) => {
                  setReceiverInput(e.target.value);
                  setVerifiedReceiver(null);
                  setVerifyError('');
                }}
                required
              />
              <button
                type="button"
                onClick={handleVerify}
                disabled={verifying || !receiverInput.trim()}
                className="btn-secondary"
                style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', flexShrink: 0 }}
              >
                {verifying ? 'Verifying...' : 'Verify'}
              </button>
            </div>

            {/* Verification Status Banner */}
            {verifiedReceiver && (
              <div
                style={{
                  marginTop: '0.65rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                  color: '#065f46',
                }}
              >
                <CheckCircle2 size={16} color="#10b981" />
                <span>Verified: <strong>{verifiedReceiver.receiverFullName}</strong> ({verifiedReceiver.receiverWalletId})</span>
              </div>
            )}

            {verifyError && (
              <div
                style={{
                  marginTop: '0.65rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef2f2',
                  border: '1px solid #fecaca',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                  color: '#991b1b',
                }}
              >
                <AlertCircle size={16} color="#ef4444" />
                <span>{verifyError}</span>
              </div>
            )}
          </div>

          {/* Amount Input */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ margin: 0 }}>Transfer Amount ($)</label>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Balance: <strong>${Number(currentBalance).toFixed(2)}</strong>
              </span>
            </div>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className="form-input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {/* Description Input */}
          <div className="form-group">
            <label className="form-label">Note / Description (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Lunch split, Project fee"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div
            style={{
              padding: '0.85rem',
              borderRadius: '8px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.825rem',
              color: '#475569',
              marginBottom: '1.5rem',
            }}
          >
            <span>Transfer Fee: <strong>$0.00 (Free)</strong></span>
            <span>Security: <strong>256-bit Encrypted</strong></span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{ width: '100%', padding: '0.85rem' }}
          >
            {submitting ? 'Processing Transfer...' : 'Confirm & Send Funds'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default QuickTransferModal;

