import React from 'react';
import { ProgressBar } from '../common/ProgressBar';
import { Headphones, Mic, BookOpen, PenTool, Sparkles } from 'lucide-react';

export const SkillProgressCard = ({ skills }) => {
  const skillList = [
    {
      key: 'listening',
      name: 'Listening Comprehension',
      score: skills?.listening || 0,
      icon: Headphones,
      color: '#3b82f6', // Blue
      description: 'Audio prompt recognition & cadence',
    },
    {
      key: 'speaking',
      name: 'Speaking & Pronunciation',
      score: skills?.speaking || 0,
      icon: Mic,
      color: '#8b5cf6', // Purple
      description: 'Verbal response accuracy & fluency',
    },
    {
      key: 'reading',
      name: 'Reading & Vocabulary',
      score: skills?.reading || 0,
      icon: BookOpen,
      color: '#10b981', // Emerald
      description: 'Text comprehension & grammar syntax',
    },
    {
      key: 'writing',
      name: 'Writing & Composition',
      score: skills?.writing || 0,
      icon: PenTool,
      color: '#f59e0b', // Amber
      description: 'Spelling, conjugation & translation',
    },
  ];

  return (
    <div className="card" style={{ padding: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
            Skill Mastery Breakdown
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--neutral-muted)' }}>
            Competency across the 4 core pillars of language learning
          </p>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--primary)',
            backgroundColor: 'var(--primary-light)',
            padding: '0.25rem 0.6rem',
            borderRadius: '9999px',
          }}
        >
          <Sparkles size={12} />
          Dynamic Analytics
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {skillList.map((skill) => {
          const IconComponent = skill.icon;
          return (
            <div key={skill.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      backgroundColor: `${skill.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconComponent size={15} color={skill.color} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--neutral-dark)' }}>
                      {skill.name}
                    </span>
                  </div>
                </div>

                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: skill.color }}>
                  {skill.score}%
                </span>
              </div>

              <ProgressBar
                value={skill.score}
                max={100}
                height="8px"
                color={skill.color}
                animated={true}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

