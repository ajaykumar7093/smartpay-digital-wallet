import React, { useState, useEffect } from 'react';
import {
  Wallet as WalletIcon,
  Copy,
  Check,
  PlusCircle,
  Send,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  AlertCircle,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { walletApi, transactionApi } from '../api/services';
import { useNotification } from '../context/NotificationContext';
import TopUpModal from '../components/modals/TopUpModal';
import QuickTransferModal from '../components/modals/QuickTransferModal';
import LoadingSpinner from '../components/common/LoadingSpinner';

const WalletPage = () => {
  const [wallet, setWallet] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const { showSuccess } = useNotification();
  const navigate = useNavigate();
  const { refreshBalance } = useOutletContext();

  const loadWallet = async () => {
    try {
      const [walletRes, statsRes] = await Promise.all([
        walletApi.getWallet(),
        transactionApi.getStats(),
      ]);
      if (walletRes.data) setWallet(walletRes.data);
      if (statsRes.data) setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const handleCopy = () => {
    if (wallet?.walletId) {
      navigator.clipboard.writeText(wallet.walletId);
      setCopied(true);
      showSuccess('Wallet ID copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRefreshAll = () => {
    refreshBalance();
    loadWallet();
  };

  if (loading) {
    return <LoadingSpinner size="large" message="Loading wallet credentials..." />;
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>My SmartPay Wallet</h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Inspect wallet properties, balances, limits and account status
        </p>
      </div>

      {/* Main Wallet Information Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0b152d, #1e3a6f)',
          borderRadius: '24px',
          padding: '2.5rem',
          color: '#ffffff',
          boxShadow: '0 20px 40px -15px rgba(11, 21, 45, 0.4)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Primary Digital Wallet
            </span>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', marginTop: '0.25rem' }}>
              ${Number(wallet?.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span style={{ fontSize: '1rem', color: '#93c5fd', marginLeft: '0.5rem', fontWeight: 600 }}>
                {wallet?.currency || 'USD'}
              </span>
            </div>
          </div>

          <span className="badge badge-success" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
            ● {wallet?.walletStatus || 'ACTIVE'}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Unique Wallet ID</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>
                {wallet?.walletId}
              </span>
              <button
                onClick={handleCopy}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '4px',
                  borderRadius: '6px',
                  color: copied ? '#34d399' : '#cbd5e1',
                  display: 'flex',
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Account Holder</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
              {wallet?.userFullName}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Linked Email</div>
            <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#cbd5e1' }}>
              {wallet?.userEmail}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Created Timestamp</div>
            <div style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
              {new Date(wallet?.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <button
            onClick={() => setTopUpOpen(true)}
            className="btn-success"
            style={{ padding: '0.75rem 1.5rem' }}
          >
            <PlusCircle size={18} />
            <span>Add Money (Simulated)</span>
          </button>
          <button
            onClick={() => setTransferOpen(true)}
            className="btn-primary"
            style={{ padding: '0.75rem 1.5rem' }}
          >
            <Send size={18} />
            <span>Send Money</span>
          </button>
        </div>
      </div>

      {/* Limits & Compliance Specifications */}
      <div className="card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>
          Security &amp; Transfer Limits
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>SINGLE TRANSFER LIMIT</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0.25rem 0' }}>$10,000.00</div>
            <div style={{ fontSize: '0.75rem', color: '#10b981' }}>Standard Tier 1 Limit</div>
          </div>

          <div style={{ padding: '1rem', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>DAILY TRANSFER LIMIT</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0.25rem 0' }}>$50,000.00</div>
            <div style={{ fontSize: '0.75rem', color: '#10b981' }}>Reset every 24h at 00:00 UTC</div>
          </div>

          <div style={{ padding: '1rem', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>TRANSACTION FEES</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>$0.00 (Free)</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Zero fees on peer transfers</div>
          </div>
        </div>
      </div>

      <TopUpModal
        isOpen={topUpOpen}
        onClose={() => setTopUpOpen(false)}
        onSuccess={handleRefreshAll}
      />

      <QuickTransferModal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        onSuccess={handleRefreshAll}
        currentBalance={wallet?.balance || 0}
      />
    </div>
  );
};

export default WalletPage;

