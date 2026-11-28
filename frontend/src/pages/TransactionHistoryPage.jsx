import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { transactionApi } from '../api/services';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const TransactionHistoryPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  const fetchTransactions = async (page = 0) => {
    setLoading(true);
    try {
      const res = await transactionApi.filterTransactions({
        type: typeFilter,
        status: statusFilter,
        page,
        size: 10,
      });

      if (res.data) {
        setTransactions(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setTotalElements(res.data.totalElements || 0);
        setCurrentPage(res.data.number || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(0);
  }, [typeFilter, statusFilter]);

  const handleExportCSV = () => {
    if (transactions.length === 0) return;

    const headers = ['Reference ID', 'Type', 'Status', 'Amount ($)', 'Fee ($)', 'Date', 'Description', 'Party'];
    const rows = transactions.map((t) => [
      t.referenceId,
      t.transactionType,
      t.transactionStatus,
      t.amount,
      t.fee,
      new Date(t.createdAt).toISOString(),
      `"${(t.description || '').replace(/"/g, '""')}"`,
      `"${t.isCredit ? t.senderName : t.receiverName}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SmartPay_Transactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTransactions = transactions.filter((txn) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      txn.referenceId?.toLowerCase().includes(q) ||
      txn.description?.toLowerCase().includes(q) ||
      txn.senderName?.toLowerCase().includes(q) ||
      txn.receiverName?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a' }}>Transaction History</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Comprehensive auditable ledger of all debits, credits, and top-ups
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={transactions.length === 0}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.825rem' }}
        >
          <Download size={15} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          {/* Search Box */}
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by reference, description or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>

          {/* Type Filter */}
          <div style={{ minWidth: '160px' }}>
            <select
              className="form-input"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="TRANSFER_SENT">Money Sent</option>
              <option value="TRANSFER_RECEIVED">Money Received</option>
              <option value="TOP_UP">Simulated Top-Ups</option>
            </select>
          </div>

          {/* Status Filter */}
          <div style={{ minWidth: '150px' }}>
            <select
              className="form-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Success</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem' }}>
            <LoadingSpinner message="Querying ledger records..." />
          </div>
        ) : filteredTransactions.length === 0 ? (
          <EmptyState
            icon={History}
            title="No transactions match your query"
            description="Try modifying search keywords or resetting filters."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Reference ID</th>
                  <th style={{ padding: '1rem' }}>Transaction</th>
                  <th style={{ padding: '1rem' }}>Amount</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                  <th style={{ padding: '1rem' }}>Timestamp</th>
                  <th style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((txn) => {
                  const isTopUp = txn.transactionType === 'TOP_UP';
                  const isCredit = txn.isCredit;

                  return (
                    <tr
                      key={txn.referenceId || txn.id}
                      style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.15s' }}
                      onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#f8fafc')}
                      onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '1rem 1.25rem' }}>
                        <span className="font-mono" style={{ fontWeight: 600, color: '#2563eb' }}>
                          {txn.referenceId}
                        </span>
                      </td>

                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              backgroundColor: isCredit ? '#ecfdf5' : '#fef2f2',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {isTopUp ? (
                              <PlusCircle size={16} color="#10b981" />
                            ) : isCredit ? (
                              <ArrowDownLeft size={16} color="#10b981" />
                            ) : (
                              <ArrowUpRight size={16} color="#ef4444" />
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>
                              {isTopUp ? 'Simulated Top-Up' : isCredit ? `From: ${txn.senderName}` : `To: ${txn.receiverName}`}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                              {txn.description || 'P2P Transfer'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '1rem' }}>
                        <span style={{ fontWeight: 800, color: isCredit ? '#10b981' : '#0f172a', fontSize: '0.95rem' }}>
                          {isCredit ? '+' : '-'}${Number(txn.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </td>

                      <td style={{ padding: '1rem' }}>
                        <span
                          className={`badge ${
                            txn.transactionStatus === 'SUCCESS'
                              ? 'badge-success'
                              : txn.transactionStatus === 'FAILED'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {txn.transactionStatus}
                        </span>
                      </td>

                      <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.8rem' }}>
                        {new Date(txn.createdAt).toLocaleDateString()} at{' '}
                        {new Date(txn.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      <td style={{ padding: '1rem 1.25rem', textAlign: 'right' }}>
                        <button
                          onClick={() => navigate(`/transactions/${txn.referenceId}`)}
                          style={{
                            color: '#2563eb',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                          }}
                        >
                          <span>Receipt</span>
                          <ExternalLink size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            fontSize: '0.85rem',
            color: '#64748b',
          }}
        >
          <span>
            Showing page <strong>{currentPage + 1}</strong> of <strong>{Math.max(totalPages, 1)}</strong> (Total {totalElements} entries)
          </span>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => fetchTransactions(currentPage - 1)}
              disabled={currentPage === 0 || loading}
              className="btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <button
              onClick={() => fetchTransactions(currentPage + 1)}
              disabled={currentPage + 1 >= totalPages || loading}
              className="btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistoryPage;

