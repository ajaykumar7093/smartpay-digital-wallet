import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Send,
  PlusCircle,
  History,
  Wallet,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import { walletApi, transactionApi } from '../api/services';
import BalanceCard from '../components/dashboard/BalanceCard';
import StatCard from '../components/dashboard/StatCard';
import ActivityChart from '../components/dashboard/ActivityChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import QuickTransferModal from '../components/modals/QuickTransferModal';
import TopUpModal from '../components/modals/TopUpModal';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DashboardPage = () => {
  const [wallet, setWallet] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);

  const navigate = useNavigate();
  const { refreshBalance } = useOutletContext();

  const loadDashboardData = async () => {
    try {
      const [walletRes, statsRes, txnsRes] = await Promise.all([
        walletApi.getWallet(),
        transactionApi.getStats(),
        transactionApi.getTransactions(0, 5),
      ]);

      if (walletRes.data) setWallet(walletRes.data);
      if (statsRes.data) setStats(statsRes.data);
      if (txnsRes.data?.content) setRecentTransactions(txnsRes.data.content);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleManualRefresh = () => {
    setRefreshing(true);
    refreshBalance();
    loadDashboardData();
  };

  const handleTransactionSelect = (referenceId) => {
    navigate(`/transactions/${referenceId}`);
  };

  if (loading) {
    return (
      <div style={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner size="large" message="Loading live wallet telemetry..." />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Page Title & Refresh */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Wallet Overview
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Real-time financial telemetry &amp; account metrics
          </p>
        </div>

        <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.825rem' }}
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Updating...' : 'Sync Balance'}</span>
        </button>
      </div>

      {/* Top Section: Balance Card & Quick Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        <div style={{ gridColumn: 'span 1' }}>
          <BalanceCard
            wallet={wallet}
            onOpenTopUp={() => setTopUpModalOpen(true)}
            onOpenTransfer={() => setTransferModalOpen(true)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', flex: 1 }}>
          <StatCard
            title="Total Received"
            amount={stats?.totalReceived || 0}
            subtitle="Lifetime wallet credits"
            iconType="received"
            trend="+ Incoming"
          />
          <StatCard
            title="Total Sent"
            amount={stats?.totalSent || 0}
            subtitle="P2P debits & transfers"
            iconType="sent"
            trend="- Outgoing"
          />
          <StatCard
            title="Simulated Top-Ups"
            amount={stats?.totalTopUp || 0}
            subtitle="Sandbox balance deposits"
            iconType="topup"
          />
          <StatCard
            title="Transactions"
            amount={stats?.totalTransactionsCount || 0}
            subtitle="Audited ledger entries"
            iconType="activity"
          />
        </div>
      </div>

      {/* Quick Action Shortcuts Banner */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}
      >
        <button
          onClick={() => setTransferModalOpen(true)}
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1.15rem',
            textAlign: 'left',
          }}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Send size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Send Money</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>To email or wallet ID</div>
          </div>
        </button>

        <button
          onClick={() => setTopUpModalOpen(true)}
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1.15rem',
            textAlign: 'left',
          }}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PlusCircle size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Add Money</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Simulated sandbox top-up</div>
          </div>
        </button>

        <button
          onClick={() => navigate('/transactions')}
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1.15rem',
            textAlign: 'left',
          }}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#faf5ff', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <History size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>History & Audit</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Search, filter & export</div>
          </div>
        </button>

        <button
          onClick={() => navigate('/wallet')}
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.85rem',
            padding: '1.15rem',
            textAlign: 'left',
          }}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wallet size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Wallet Details</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Limits, status &amp; cards</div>
          </div>
        </button>
      </div>

      {/* Middle Section: Activity Trend Chart & Recent Transactions Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        <ActivityChart activities={stats?.recentActivities || []} />
        <RecentTransactions
          transactions={recentTransactions}
          onSelectTransaction={handleTransactionSelect}
        />
      </div>

      {/* Modals */}
      <QuickTransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        onSuccess={handleManualRefresh}
        currentBalance={wallet?.balance || 0}
      />

      <TopUpModal
        isOpen={topUpModalOpen}
        onClose={() => setTopUpModalOpen(false)}
        onSuccess={handleManualRefresh}
      />
    </div>
  );
};

export default DashboardPage;

