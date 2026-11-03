import React from 'react';
import { SkillBadge } from '../common/Badge';
import { History, Award } from 'lucide-react';

export const RecentActivityFeed = ({ activities = [] }) => {
  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return 'Recently';
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now - date;
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 60) return `${Math.max(1, diffMinutes)}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays}d ago`;
  };

  return (
    <div className="card" style={{ padding: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
            Recent Activity
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--neutral-muted)' }}>
            Your latest completed practice sessions and exercises
          </p>
        </div>
        <History size={18} color="var(--neutral-muted)" />
      </div>

      {activities.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--neutral-muted)' }}>
          <p style={{ fontSize: '0.9rem' }}>No recent activities logged yet.</p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Start your first unit to see your learning history!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {activities.map((act) => (
            <div
              key={act.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem',
                backgroundColor: '#f8fafc',
                border: '1px solid var(--neutral-border)',
                borderRadius: 'var(--radius-sm)',
                transition: 'background-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#ecfdf5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Award size={16} color="#10b981" />
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--neutral-dark)' }}>
                    {act.unitTitle}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                    <SkillBadge skill={act.skill} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--neutral-muted)' }}>
                      • {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Score Badge */}
              <div
                style={{
                  padding: '0.25rem 0.6rem',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  backgroundColor: act.scorePercentage >= 90 ? '#ecfdf5' : '#fffbeb',
                  color: act.scorePercentage >= 90 ? '#065f46' : '#92400e',
                  border: `1px solid ${act.scorePercentage >= 90 ? '#a7f3d0' : '#fde68a'}`,
                }}
              >
                {act.scorePercentage}%
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

