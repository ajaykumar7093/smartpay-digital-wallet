import React from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  Zap,
  ArrowRight,
  Send,
  Lock,
  Globe,
  CheckCircle2,
  Users,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#070d1e', color: '#f8fafc' }}>
      {/* Navbar */}
      <header
        style={{
          height: '80px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          maxWidth: '1280px',
          margin: '0 auto',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb, #38bdf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
            }}
          >
            <CreditCard size={22} color="#ffffff" />
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
            Smart<span style={{ color: '#38bdf8' }}>Pay</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link
            to="/login"
            style={{
              color: '#cbd5e1',
              fontSize: '0.9rem',
              fontWeight: 600,
              padding: '0.6rem 1.25rem',
              borderRadius: '10px',
              transition: 'color 0.2s',
            }}
          >
            Sign In
          </Link>
          <Link
            to="/register"
            style={{
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: '#ffffff',
              fontSize: '0.9rem',
              fontWeight: 700,
              padding: '0.65rem 1.4rem',
              borderRadius: '10px',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
            }}
          >
            Open Free Wallet
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '5rem 2rem 6rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '840px', margin: '0 auto 4rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.35rem 1rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(37, 99, 235, 0.15)',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              color: '#38bdf8',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginBottom: '1.5rem',
            }}
          >
            <ShieldCheck size={16} />
            <span>Next-Generation Enterprise Digital Wallet & Payment Platform</span>
          </div>

          <h1
            style={{
              fontSize: '3.5rem',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              marginBottom: '1.5rem',
              background: 'linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Instant, Secure Digital Payments Engineered for Perfection.
          </h1>

          <p style={{ fontSize: '1.15rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '2.5rem' }}>
            Experience seamless peer-to-peer money transfers, automated wallet creation, real-time transaction tracking, and cloud-grade concurrency safety built on Spring Boot & React.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              to="/register"
              style={{
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                color: '#ffffff',
                fontSize: '1.05rem',
                fontWeight: 700,
                padding: '0.9rem 2.2rem',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)',
              }}
            >
              <span>Get Started Now</span>
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/login"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                fontSize: '1.05rem',
                fontWeight: 600,
                padding: '0.9rem 2rem',
                borderRadius: '12px',
              }}
            >
              Explore Demo Accounts
            </Link>
          </div>
        </div>

        {/* Quick Demo Test Credentials Banner */}
        <div
          style={{
            maxWidth: '720px',
            margin: '0 auto 5rem',
            backgroundColor: 'rgba(15, 23, 42, 0.8)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '16px',
            padding: '1.5rem',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem' }}>
            <Zap size={18} />
            <span>Pre-Configured Reviewer Accounts (One-Click Testing)</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.8rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.04)' }}>
              <div style={{ color: '#94a3b8' }}>User 1 (Alex Turner)</div>
              <div className="font-mono" style={{ color: '#ffffff', fontWeight: 600 }}>alex.turner@smartpay.com</div>
              <div style={{ color: '#64748b' }}>Pass: <code>Password@123</code></div>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.04)' }}>
              <div style={{ color: '#94a3b8' }}>User 2 (Sarah Jenkins)</div>
              <div className="font-mono" style={{ color: '#ffffff', fontWeight: 600 }}>sarah.jenkins@smartpay.com</div>
              <div style={{ color: '#64748b' }}>Pass: <code>Password@123</code></div>
            </div>
            <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.04)' }}>
              <div style={{ color: '#94a3b8' }}>Admin Account</div>
              <div className="font-mono" style={{ color: '#ffffff', fontWeight: 600 }}>admin@smartpay.com</div>
              <div style={{ color: '#64748b' }}>Pass: <code>Admin@123</code></div>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div
            style={{
              backgroundColor: '#0c1631',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '2rem',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(37, 99, 235, 0.2)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Zap size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: '#ffffff' }}>Instant P2P Transfers</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.5 }}>
              Transfer money using recipient email or unique Wallet ID with sub-second confirmation and zero processing fees.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#0c1631',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '2rem',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <ShieldCheck size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: '#ffffff' }}>Pessimistic Locking & ACID</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.5 }}>
              Database-level pessimistic write locks prevent race conditions, overdrafts, and phantom reads during concurrent transactions.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#0c1631',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '2rem',
            }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Lock size={24} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: '#ffffff' }}>JWT & Spring Security</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.5 }}>
              Stateless security architecture with cryptographically signed JSON Web Tokens and BCrypt salt hashing.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', padding: '2.5rem 2rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
        <p>© 2026 SmartPay Management System. Designed for Enterprise Reliability.</p>
      </footer>
    </div>
  );
};

export default LandingPage;

