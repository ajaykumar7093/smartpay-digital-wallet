import React from 'react';

const LoadingSpinner = ({ size = 'medium', message }) => {
  const sizeMap = {
    small: '18px',
    medium: '32px',
    large: '48px',
  };

  const dim = sizeMap[size] || sizeMap.medium;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', padding: '1.5rem' }}>
      <div
        style={{
          width: dim,
          height: dim,
          border: '3px solid #e2e8f0',
          borderTopColor: '#2563eb',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      {message && <span style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>{message}</span>}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;

