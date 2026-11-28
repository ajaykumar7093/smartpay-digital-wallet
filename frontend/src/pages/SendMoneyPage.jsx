import React, { useState } from 'react';
import {
  Send,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Shield,
  ArrowRight,
  Clock,
  Printer,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { transferApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';

const SendMoneyPage = () => {
  const [receiverInput, setReceiverInput] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifiedReceiver, setVerifiedReceiver] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [transferReceipt, setTransferReceipt] = useState(null);

  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const { currentBalance, refreshBalance } = useOutletContext();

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
        setVerifyError(res.data?.message || 'Receiver could not be verified.');
      }
    } catch (err) {
      setVerifyError(err.message || 'Error checking recipient identifier.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const val = Number(amount);

    if (!val || val <= 0) {
      showError('Please enter a valid amount.');
      return;
    }

    if (val > (currentBalance || 0)) {
      showError(`Insufficient funds. Your balance is $${Number(currentBalance).toFixed(2)}.`);
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = 'IDEMP-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
      const res = await transferApi.transferMoney({
        receiverIdentifier: receiverInput.trim(),
        amount: val,
        description: description.trim() || undefined,
        idempotencyKey,
      });

      refreshBalance();
      showSuccess('Money transferred successfully!');
      setTransferReceipt(res.data);
    } catch (err) {
      showError(err.message || 'Transfer failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>Send Money</h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Transfer funds instantly using recipient email or Wallet ID
        </p>
      </div>

      {transferReceipt ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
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

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>
            Transfer Completed!
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.75rem' }}>
            Funds have been instantly credited to the recipient's wallet.
          </p>

          <div
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              fontSize: '0.875rem',
              marginBottom: '2rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Reference ID:</span>
              <span className="font-mono" style={{ fontWeight: 700, color: '#0f172a' }}>{transferReceipt.referenceId}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Transferred Amount:</span>
              <strong style={{ fontSize: '1.1rem', color: '#ef4444' }}>-${Number(transferReceipt.amount).toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Recipient:</span>
              <strong>{transferReceipt.receiverName} ({transferReceipt.receiverEmail})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Remaining Balance:</span>
              <strong>${Number(transferReceipt.remainingBalance).toFixed(2)}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => {
                setTransferReceipt(null);
                setReceiverInput('');
                setAmount('');
                setDescription('');
                setVerifiedReceiver(null);
              }}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              Send Another Transfer
            </button>
            <button
              onClick={() => navigate('/transactions')}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              View in Ledger
            </button>
          </div>
        </div>
      ) : (
        <div className="card">
          <form onSubmit={handleSubmit}>
            {/* Recipient Verification */}
            <div className="form-group">
              <label className="form-label">Recipient's Email or SmartPay Wallet ID</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. sarah.jenkins@smartpay.com or SWP-SARAH202"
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
                  style={{ padding: '0.75rem 1.25rem', flexShrink: 0 }}
                >
                  {verifying ? 'Checking...' : 'Verify'}
                </button>
              </div>

              {verifiedReceiver && (
                <div
                  style={{
                    marginTop: '0.65rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    backgroundColor: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.85rem',
                    color: '#065f46',
                  }}
                >
                  <CheckCircle2 size={18} color="#10b981" />
                  <span>Verified Recipient: <strong>{verifiedReceiver.receiverFullName}</strong> ({verifiedReceiver.receiverWalletId})</span>
                </div>
              )}

              {verifyError && (
                <div
                  style={{
                    marginTop: '0.65rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.85rem',
                    color: '#991b1b',
                  }}
                >
                  <AlertCircle size={18} color="#ef4444" />
                  <span>{verifyError}</span>
                </div>
              )}
            </div>

            {/* Transfer Amount */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Transfer Amount ($)</label>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Available: <strong style={{ color: '#2563eb' }}>${Number(currentBalance || 0).toFixed(2)}</strong>
                </span>
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="10000.00"
                className="form-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            {/* Note / Description */}
            <div className="form-group">
              <label className="form-label">Payment Description / Memo (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Split lunch invoice, freelance payment"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Safety & Protocol Details */}
            <div
              style={{
                padding: '0.85rem',
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.8rem',
                color: '#64748b',
                marginBottom: '1.5rem',
              }}
            >
              <span>Network Fee: <strong style={{ color: '#10b981' }}>$0.00</strong></span>
              <span>ACID Guarantees: <strong>Pessimistic Lock Protected</strong></span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ width: '100%', padding: '0.85rem' }}
            >
              {submitting ? 'Executing Concurrency-Safe Transfer...' : 'Confirm & Transfer Funds'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default SendMoneyPage;

