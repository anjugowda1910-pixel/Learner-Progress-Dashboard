import React from 'react';
import { StatusBadge, SkillBadge } from '../common/Badge';
import { Clock, Play, CheckCircle } from 'lucide-react';

export const UnitCard = ({ unit, progressStatus, onSelectUnit }) => {
  const status = progressStatus || 'yet_to_start';

  const getActionLabel = () => {
    switch (status) {
      case 'completed':
        return { label: 'Review', icon: CheckCircle, className: 'btn-secondary' };
      case 'in_progress':
        return { label: 'Continue', icon: Play, className: 'btn-primary' };
      case 'yet_to_start':
      default:
        return { label: 'Start Unit', icon: Play, className: 'btn-secondary' };
    }
  };

  const action = getActionLabel();
  const IconComponent = action.icon;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 1.25rem',
        backgroundColor: '#ffffff',
        border: '1px solid var(--neutral-border)',
        borderRadius: 'var(--radius-sm)',
        transition: 'all 0.15s ease',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--primary)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--neutral-border)';
        e.currentTarget.style.transform = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--neutral-dark)' }}>
              {unit.title}
            </h4>
            <StatusBadge status={status} />
          </div>

          <p style={{ fontSize: '0.8rem', color: 'var(--neutral-muted)', marginBottom: '0.5rem' }}>
            {unit.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <SkillBadge skill={unit.focusSkill} />
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.75rem',
                color: 'var(--neutral-muted)',
              }}
            >
              <Clock size={12} />
              {unit.durationMinutes} min
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={() => onSelectUnit(unit)}
        className={`btn ${action.className}`}
        style={{
          padding: '0.45rem 0.9rem',
          fontSize: '0.8rem',
        }}
      >
        <IconComponent size={14} />
        {action.label}
      </button>
    </div>
  );
};

