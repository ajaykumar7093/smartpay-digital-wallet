import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { walletApi } from '../../api/services';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [balance, setBalance] = useState(0);

  const fetchBalance = async () => {
    try {
      const res = await walletApi.getBalance();
      if (res.data) {
        setBalance(res.data.balance);
      }
    } catch {
      // Ignore initial background fetch error
    }
  };

  useEffect(() => {
    fetchBalance();
    const interval = setInterval(fetchBalance, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#f4f7fc' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          marginLeft: window.innerWidth >= 1024 ? '260px' : 0,
          transition: 'margin 0.3s ease',
        }}
      >
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} balance={balance} />

        <main style={{ flex: 1, padding: '1.75rem' }}>
          <Outlet context={{ refreshBalance: fetchBalance, currentBalance: balance }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

