import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, Send, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';

const BalanceCard = ({ wallet, onOpenTopUp, onOpenTransfer }) => {
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);
  const { showSuccess } = useNotification();

  const handleCopyWalletId = () => {
    if (wallet?.walletId) {
      navigator.clipboard.writeText(wallet.walletId);
      setCopied(true);
      showSuccess('Wallet ID copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formattedBalance = wallet?.balance !== undefined
    ? Number(wallet.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '0.00';

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #0b152d 0%, #112044 50%, #1e3a6f 100%)',
        borderRadius: '24px',
        padding: '2rem',
        color: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px -15px rgba(11, 21, 45, 0.4)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
      }}
    >
      {/* Background Decorative Rings */}
      <div
        style={{
          position: 'absolute',
          top: '-60px',
          right: '-60px',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.3) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-80px',
          left: '-40px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Header: Brand & Card Chip */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: '36px',
              height: '26px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #fbbf24, #d97706)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              position: 'relative',
            }}
          >
            <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'rgba(0,0,0,0.2)' }} />
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', color: '#93c5fd' }}>
            SMARTPAY DIGITAL PASS
          </span>
        </div>

        <span className="badge badge-success" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
          ● {wallet?.walletStatus || 'ACTIVE'}
        </span>
      </div>

      {/* Balance Section */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>Available Balance</span>
          <button
            onClick={() => setShowBalance(!showBalance)}
            style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', padding: '2px' }}
            title={showBalance ? 'Hide balance' : 'Show balance'}
          >
            {showBalance ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.03em', display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
          <span>{wallet?.currency || 'USD'}</span>
          <span>{showBalance ? `$${formattedBalance}` : '••••••••'}</span>
        </div>
      </div>

      {/* Wallet ID & Actions Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
        <div>
          <div style={{ fontSize: '0.725rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            Wallet ID
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '0.05em' }}>
              {wallet?.walletId || 'SWP-00000000'}
            </span>
            <button
              onClick={handleCopyWalletId}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                padding: '4px',
                borderRadius: '6px',
                color: copied ? '#34d399' : '#cbd5e1',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Copy Wallet ID"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        {/* Quick Action Buttons inside Card */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={onOpenTransfer}
            style={{
              background: '#2563eb',
              color: '#ffffff',
              padding: '0.65rem 1.15rem',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
              transition: 'transform 0.2s',
            }}
          >
            <Send size={15} />
            <span>Send</span>
          </button>

          <button
            onClick={onOpenTopUp}
            style={{
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              color: '#ffffff',
              padding: '0.65rem 1.15rem',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              transition: 'background 0.2s',
            }}
          >
            <Plus size={16} />
            <span>Add Money</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BalanceCard;

