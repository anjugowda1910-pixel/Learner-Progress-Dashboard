import React from 'react';
import { BookOpen, CheckCircle2, Clock, CircleDot } from 'lucide-react';

export const StatsGrid = ({ progress }) => {
  const stats = [
    {
      label: 'Total Units',
      value: progress?.totalUnits || 0,
      icon: BookOpen,
      color: '#4f46e5',
      bgColor: '#eef2ff',
      description: 'Full curriculum scope',
    },
    {
      label: 'Completed',
      value: progress?.completedUnits || 0,
      icon: CheckCircle2,
      color: '#10b981',
      bgColor: '#ecfdf5',
      description: 'Mastered lessons',
    },
    {
      label: 'In Progress',
      value: progress?.inProgressUnits || 0,
      icon: Clock,
      color: '#f59e0b',
      bgColor: '#fffbeb',
      description: 'Active lessons',
    },
    {
      label: 'Yet to Start',
      value: progress?.yetToStartUnits || 0,
      icon: CircleDot,
      color: '#64748b',
      bgColor: '#f1f5f9',
      description: 'Upcoming lessons',
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginTop: '1.5rem',
      }}
    >
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={idx}
            className="card"
            style={{
              padding: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: stat.bgColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <IconComponent size={24} color={stat.color} />
            </div>
            <div>
              <div
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: 'var(--neutral-dark)',
                  lineHeight: 1.1,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--neutral-dark)',
                  marginTop: '0.125rem',
                }}
              >
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--neutral-muted)',
                }}
              >
                {stat.description}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

