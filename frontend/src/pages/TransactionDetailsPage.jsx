import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { transactionApi } from '../api/services';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';

const TransactionDetailsPage = () => {
  const { referenceId } = useParams();
  const [txn, setTxn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();
  const { showSuccess } = useNotification();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await transactionApi.getTransactionDetails(referenceId);
        if (res.data) setTxn(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [referenceId]);

  const handleCopyRef = () => {
    if (txn?.referenceId) {
      navigator.clipboard.writeText(txn.referenceId);
      setCopied(true);
      showSuccess('Reference ID copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return <LoadingSpinner size="large" message="Fetching transaction receipt..." />;
  }

  if (!txn) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '3rem auto', textAlign: 'center', padding: '3rem' }}>
        <AlertCircle size={40} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Transaction Not Found</h2>
        <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          No transaction with reference {referenceId} could be located or you are not authorized to view it.
        </p>
        <button onClick={() => navigate('/transactions')} className="btn-primary">
          Back to History
        </button>
      </div>
    );
  }

  const isCredit = txn.isCredit;

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <button
        onClick={() => navigate('/transactions')}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: '#64748b',
          fontSize: '0.875rem',
          fontWeight: 600,
          alignSelf: 'flex-start',
        }}
      >
        <ArrowLeft size={16} />
        <span>Back to All Transactions</span>
      </button>

      {/* Printable Receipt Card */}
      <div className="card" id="printable-receipt" style={{ padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', borderBottom: '1px dashed #e2e8f0', paddingBottom: '2rem', marginBottom: '2rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: txn.transactionStatus === 'SUCCESS' ? '#ecfdf5' : '#fef2f2',
              color: txn.transactionStatus === 'SUCCESS' ? '#10b981' : '#ef4444',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}
          >
            <CheckCircle2 size={32} />
          </div>

          <div style={{ fontSize: '2rem', fontWeight: 800, color: isCredit ? '#10b981' : '#0f172a' }}>
            {isCredit ? '+' : '-'}${Number(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>

          <div style={{ marginTop: '0.5rem' }}>
            <span
              className={`badge ${
                txn.transactionStatus === 'SUCCESS'
                  ? 'badge-success'
                  : txn.transactionStatus === 'FAILED'
                  ? 'badge-danger'
                  : 'badge-warning'
              }`}
              style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}
            >
              {txn.transactionStatus}
            </span>
          </div>

          <p style={{ color: '#64748b', fontSize: '0.825rem', marginTop: '0.75rem' }}>
            {txn.description || 'SmartPay Payment Transaction'}
          </p>
        </div>

        {/* Receipt Key-Value Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b' }}>Reference ID</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span className="font-mono" style={{ fontWeight: 700, color: '#0f172a' }}>{txn.referenceId}</span>
              <button onClick={handleCopyRef} style={{ color: copied ? '#10b981' : '#94a3b8' }}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Transaction Type</span>
            <strong style={{ color: '#0f172a' }}>{txn.transactionType}</strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Sender</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, color: '#0f172a' }}>{txn.senderName}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{txn.senderEmail}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Recipient</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, color: '#0f172a' }}>{txn.receiverName || 'SmartPay Account'}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{txn.receiverEmail || txn.receiverWalletId}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Date &amp; Time</span>
            <strong style={{ color: '#0f172a' }}>
              {new Date(txn.createdAt).toLocaleDateString()} at{' '}
              {new Date(txn.createdAt).toLocaleTimeString()}
            </strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#64748b' }}>Processing Fee</span>
            <strong style={{ color: '#10b981' }}>$0.00 (Zero Fee)</strong>
          </div>
        </div>

        {/* Printable Button */}
        <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => window.print()}
            className="btn-secondary"
            style={{ width: '100%', padding: '0.75rem' }}
          >
            <Printer size={16} />
            <span>Print Official Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionDetailsPage;

