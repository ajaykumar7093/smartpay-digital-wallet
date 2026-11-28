import React from 'react';
import { ArrowUpRight, ArrowDownLeft, DollarSign, Activity } from 'lucide-react';

const StatCard = ({ title, amount, subtitle, iconType = 'received', trend }) => {
  const isPositive = iconType === 'received' || iconType === 'topup';

  const icons = {
    received: <ArrowDownLeft size={20} color="#10b981" />,
    sent: <ArrowUpRight size={20} color="#ef4444" />,
    topup: <DollarSign size={20} color="#3b82f6" />,
    activity: <Activity size={20} color="#8b5cf6" />,
  };

  const bgColors = {
    received: 'rgba(16, 185, 129, 0.1)',
    sent: 'rgba(239, 68, 68, 0.1)',
    topup: 'rgba(59, 130, 246, 0.1)',
    activity: 'rgba(139, 92, 246, 0.1)',
  };

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 16px 30px -10px rgba(15, 23, 42, 0.1)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>{title}</span>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: bgColors[iconType] || bgColors.topup,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icons[iconType]}
        </div>
      </div>

      <div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
          ${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {trend && (
            <span style={{ color: isPositive ? '#10b981' : '#ef4444', fontWeight: 700 }}>
              {trend}
            </span>
          )}
          <span>{subtitle}</span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;

