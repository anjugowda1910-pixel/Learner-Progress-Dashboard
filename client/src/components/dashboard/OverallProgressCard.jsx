import React from 'react';
import { ProgressBar } from '../common/ProgressBar';
import { GraduationCap, Trophy, ArrowRight } from 'lucide-react';

export const OverallProgressCard = ({ summary, onExploreCurriculum }) => {
  const { course, progress } = summary || {};
  const percentage = progress?.overallProgressPercentage || 0;
  const completed = progress?.completedUnits || 0;
  const total = progress?.totalUnits || 0;

  return (
    <div
      className="card"
      style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 60%, #4338ca 100%)',
        color: '#ffffff',
        border: 'none',
        borderRadius: 'var(--radius-lg)',
        padding: '2rem',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {/* Background Decorative Circles */}
      <div
        style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, rgba(99,102,241,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.12)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '0.75rem', backdropFilter: 'blur(4px)' }}>
              <GraduationCap size={14} color="#a5b4fc" />
              <span>CURRENT COURSE • {course?.level || 'A1'} LEVEL</span>
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
              {course?.title || 'Language Learning Course'}
            </h2>
            <p style={{ color: '#c7d2fe', fontSize: '0.95rem', maxWidth: '600px' }}>
              {course?.description || 'Track your progress through chapters, lessons, and interactive conversational prompts.'}
            </p>
          </div>

          {/* Big Percentage Metric */}
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <div style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1, color: '#ffffff', letterSpacing: '-0.03em' }}>
              {percentage}%
            </div>
            <div style={{ fontSize: '0.85rem', color: '#a5b4fc', fontWeight: 500, marginTop: '0.25rem' }}>
              Overall Completion
            </div>
          </div>
        </div>

        {/* Progress Bar & Details */}
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.25rem', borderRadius: 'var(--radius-md)', backdropFilter: 'blur(6px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem', fontSize: '0.85rem', fontWeight: 600 }}>
            <span style={{ color: '#e0e7ff' }}>
              {completed} of {total} Units Completed
            </span>
            <span style={{ color: '#818cf8' }}>
              {total - completed} Units Remaining
            </span>
          </div>

          <ProgressBar
            value={completed}
            max={total || 1}
            height="12px"
            color="#38bdf8"
            animated={true}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#c7d2fe', fontSize: '0.85rem' }}>
              <Trophy size={16} color="#fbbf24" />
              <span>
                {percentage >= 50
                  ? "Great momentum! You have passed the halfway milestone."
                  : "Keep practicing daily to unlock new vocabulary chapters!"}
              </span>
            </div>

            <button
              onClick={onExploreCurriculum}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.375rem',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#ffffff',
                padding: '0.4rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.color = '#1e1b4b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.color = '#ffffff';
              }}
            >
              Explore Units <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

