import React from 'react';
import { ArrowUpRight, ArrowDownLeft, ChevronRight, Clock, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const RecentTransactions = ({ transactions = [], onSelectTransaction }) => {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>Recent Transactions</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Latest wallet credits and debits</p>
        </div>
        <Link
          to="/transactions"
          style={{
            fontSize: '0.8rem',
            fontWeight: 600,
            color: '#2563eb',
            display: 'flex',
            alignItems: 'center',
            gap: '0.2rem',
          }}
        >
          <span>View All</span>
          <ChevronRight size={16} />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
          No transactions recorded yet. Send money or top up your wallet to get started!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {transactions.slice(0, 5).map((txn) => {
            const isTopUp = txn.transactionType === 'TOP_UP';
            const isCredit = txn.isCredit;

            return (
              <div
                key={txn.referenceId || txn.id}
                onClick={() => onSelectTransaction && onSelectTransaction(txn.referenceId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #f1f5f9',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s, transform 0.1s',
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: isCredit ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {isTopUp ? (
                      <PlusCircle size={20} color="#10b981" />
                    ) : isCredit ? (
                      <ArrowDownLeft size={20} color="#10b981" />
                    ) : (
                      <ArrowUpRight size={20} color="#ef4444" />
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>
                      {isTopUp ? 'Simulated Wallet Top-Up' : isCredit ? `From: ${txn.senderName || 'User'}` : `To: ${txn.receiverName || 'User'}`}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={12} />
                      <span>{new Date(txn.createdAt).toLocaleDateString()} at {new Date(txn.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 800,
                      color: isCredit ? '#10b981' : '#0f172a',
                    }}
                  >
                    {isCredit ? '+' : '-'}${Number(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span
                    className={`badge ${
                      txn.transactionStatus === 'SUCCESS' ? 'badge-success' : txn.transactionStatus === 'FAILED' ? 'badge-danger' : 'badge-warning'
                    }`}
                    style={{ fontSize: '0.675rem', padding: '0.15rem 0.5rem' }}
                  >
                    {txn.transactionStatus}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentTransactions;

