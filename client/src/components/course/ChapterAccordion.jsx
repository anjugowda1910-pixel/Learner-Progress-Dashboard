import React, { useState } from 'react';
import { UnitCard } from './UnitCard';
import { ChevronDown, ChevronUp, FolderCheck, Book } from 'lucide-react';

export const ChapterAccordion = ({
  chapter,
  units = [],
  progressMap = {},
  onSelectUnit,
  defaultExpanded = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Calculate chapter stats
  const totalInChapter = units.length;
  const completedInChapter = units.filter(
    (u) => progressMap[u._id]?.status === 'completed'
  ).length;

  return (
    <div
      className="card"
      style={{
        padding: 0,
        overflow: 'hidden',
        marginBottom: '1rem',
      }}
    >
      {/* Chapter Header / Toggle Bar */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.5rem',
          backgroundColor: isExpanded ? '#f8fafc' : '#ffffff',
          cursor: 'pointer',
          borderBottom: isExpanded ? '1px solid var(--neutral-border)' : 'none',
          transition: 'background-color 0.15s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: completedInChapter === totalInChapter && totalInChapter > 0 ? '#ecfdf5' : 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {completedInChapter === totalInChapter && totalInChapter > 0 ? (
              <FolderCheck size={20} color="#10b981" />
            ) : (
              <Book size={20} color="var(--primary)" />
            )}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
                {chapter.title}
              </h3>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--neutral-muted)', marginTop: '0.125rem' }}>
              {chapter.description}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              color: completedInChapter === totalInChapter ? '#10b981' : 'var(--neutral-muted)',
              backgroundColor: completedInChapter === totalInChapter ? '#ecfdf5' : '#f1f5f9',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
            }}
          >
            {completedInChapter} / {totalInChapter} Completed
          </span>

          {isExpanded ? (
            <ChevronUp size={20} color="var(--neutral-muted)" />
          ) : (
            <ChevronDown size={20} color="var(--neutral-muted)" />
          )}
        </div>
      </div>

      {/* Nested Units Container */}
      {isExpanded && (
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#fdfdfe' }}>
          {units.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--neutral-muted)', textAlign: 'center', padding: '1rem' }}>
              No matching units in this chapter.
            </p>
          ) : (
            units.map((unit) => (
              <UnitCard
                key={unit._id}
                unit={unit}
                progressStatus={progressMap[unit._id]?.status}
                onSelectUnit={onSelectUnit}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

