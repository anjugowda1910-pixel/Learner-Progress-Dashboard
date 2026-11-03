import React from 'react';
import { Search, Filter, X } from 'lucide-react';

export const SearchAndFilter = ({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  counts = {},
}) => {
  const filters = [
    { key: 'all', label: 'All Units', count: counts.total || 0 },
    { key: 'completed', label: 'Completed', count: counts.completed || 0 },
    { key: 'in_progress', label: 'In Progress', count: counts.inProgress || 0 },
    { key: 'yet_to_start', label: 'Yet to Start', count: counts.yetToStart || 0 },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.25rem',
      }}
    >
      {/* Search Input */}
      <div
        style={{
          position: 'relative',
          flex: '1',
          minWidth: '240px',
          maxWidth: '380px',
        }}
      >
        <Search
          size={16}
          color="var(--neutral-muted)"
          style={{
            position: 'absolute',
            left: '0.85rem',
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        />
        <input
          type="text"
          placeholder="Search units by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '0.55rem 2rem 0.55rem 2.4rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--neutral-border)',
            fontSize: '0.85rem',
            outline: 'none',
            backgroundColor: '#ffffff',
            transition: 'border-color 0.15s ease',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--neutral-border)')}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            style={{
              position: 'absolute',
              right: '0.6rem',
              top: '50%',
              transform: 'translateY(-50%)',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--neutral-muted)',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--neutral-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Filter size={14} /> Filter:
        </span>
        {filters.map((f) => {
          const isActive = statusFilter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: '1px solid',
                borderColor: isActive ? 'var(--primary)' : 'var(--neutral-border)',
                backgroundColor: isActive ? 'var(--primary)' : '#ffffff',
                color: isActive ? '#ffffff' : 'var(--neutral-body)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{f.label}</span>
              <span
                style={{
                  fontSize: '0.7rem',
                  padding: '0.1rem 0.35rem',
                  borderRadius: '9999px',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.25)' : '#f1f5f9',
                  color: isActive ? '#ffffff' : 'var(--neutral-muted)',
                }}
              >
                {f.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

