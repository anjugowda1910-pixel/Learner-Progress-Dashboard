import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Sparkles, LogOut, BookMarked, User } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  return (
    <nav
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid var(--neutral-border)',
        padding: '0.75rem 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand & Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
            }}
            onClick={() => setActiveTab('dashboard')}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} color="var(--primary)" />
            </div>
            <div>
              <span
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'var(--neutral-dark)',
                }}
              >
                LINGOTRAN
              </span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  marginTop: '-2px',
                }}
              >
                Learner Dashboard
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => setActiveTab('dashboard')}
              style={{
                padding: '0.5rem 0.875rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'dashboard' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'dashboard' ? 'var(--primary)' : 'var(--neutral-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('curriculum')}
              style={{
                padding: '0.5rem 0.875rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'curriculum' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'curriculum' ? 'var(--primary)' : 'var(--neutral-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Curriculum
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              style={{
                padding: '0.5rem 0.875rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.875rem',
                fontWeight: 600,
                border: 'none',
                background: activeTab === 'profile' ? 'var(--primary-light)' : 'transparent',
                color: activeTab === 'profile' ? 'var(--primary)' : 'var(--neutral-muted)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Profile & Badges
            </button>
          </div>
        </div>

        {/* User Info & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Target Language Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              backgroundColor: '#f8fafc',
              border: '1px solid var(--neutral-border)',
              padding: '0.375rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--neutral-dark)',
            }}
          >
            <span>🇪🇸</span>
            <span>{user?.targetLanguage || 'Spanish'} A1</span>
          </div>

          {/* User Profile Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              paddingLeft: '0.5rem',
              borderLeft: '1px solid var(--neutral-border)',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'L'}
            </div>
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-dark)' }}>
                {user?.name || 'Learner'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--neutral-muted)' }}>
                {user?.email}
              </div>
            </div>
          </div>

          {/* Logout Action */}
          <button
            onClick={logout}
            title="Log Out"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--neutral-border)',
              backgroundColor: '#ffffff',
              color: 'var(--neutral-muted)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.borderColor = '#fca5a5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--neutral-muted)';
              e.currentTarget.style.borderColor = 'var(--neutral-border)';
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  );
};

