import React from 'react';
import { Menu, Bell, Shield, Wallet as WalletIcon, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onOpenSidebar, balance }) => {
  const { user } = useAuth();

  return (
    <header
      style={{
        height: '70px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onOpenSidebar}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.5rem',
            borderRadius: '8px',
            color: '#1e293b',
          }}
          className="lg:hidden"
        >
          <Menu size={22} />
        </button>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
            Welcome back, {user?.fullName?.split(' ')[0] || 'User'} 👋
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Wallet ID: <span className="font-mono" style={{ fontWeight: 600, color: '#2563eb' }}>{user?.walletId || 'SWP-ACTIVE'}</span>
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Quick Balance Pill */}
        {balance !== undefined && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#eff6ff',
              border: '1px solid #dbeafe',
              borderRadius: '9999px',
              padding: '0.4rem 0.85rem',
            }}
          >
            <WalletIcon size={16} color="#2563eb" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e40af' }}>
              ${Number(balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        )}

        <Link
          to="/transfer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '0.825rem',
            fontWeight: 600,
            padding: '0.45rem 0.9rem',
            borderRadius: '8px',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)',
          }}
        >
          <span>Send</span>
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </header>
  );
};

export default Navbar;

