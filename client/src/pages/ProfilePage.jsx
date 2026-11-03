import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { User, Mail, Globe, Award, Flame, Zap, Shield, CheckCircle2, BookOpen } from 'lucide-react';

export const ProfilePage = ({ summary }) => {
  const { user } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState(user?.targetLanguage || 'Spanish');
  const [savedNotice, setSavedNotice] = useState(false);

  const completedUnits = summary?.progress?.completedUnits || 7;
  const totalUnits = summary?.progress?.totalUnits || 12;
  const totalXp = completedUnits * 50 + 100; // 50 XP per completed unit + bonus

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const badges = [
    {
      id: 1,
      title: 'First Milestone',
      description: 'Completed your first 5 language lessons',
      unlocked: completedUnits >= 5,
      icon: Award,
      color: '#4f46e5',
      bgColor: '#eef2ff',
    },
    {
      id: 2,
      title: 'Speaking Champion',
      description: 'Maintained over 85% accuracy in speaking prompts',
      unlocked: (summary?.skillProgress?.speaking || 0) >= 85,
      icon: Zap,
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
    },
    {
      id: 3,
      title: 'Active Listener',
      description: 'Scored 90%+ in audio listening comprehension',
      unlocked: (summary?.skillProgress?.listening || 0) >= 90,
      icon: Shield,
      color: '#3b82f6',
      bgColor: '#eff6ff',
    },
    {
      id: 4,
      title: 'Study Momentum',
      description: 'Maintained a 7-day active study streak',
      unlocked: true,
      icon: Flame,
      color: '#f59e0b',
      bgColor: '#fffbeb',
    },
  ];

  return (
    <div className="container" style={{ maxWidth: '900px', paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Profile Header Card */}
      <div
        className="card"
        style={{
          padding: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          flexWrap: 'wrap',
          marginBottom: '1.5rem',
          background: 'linear-gradient(to right, #ffffff, #f8fafc)',
        }}
      >
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            fontWeight: 800,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
        </div>

        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--neutral-dark)' }}>
              {user?.name || 'Alex Rivera'}
            </h1>
            <span className="badge badge-primary">Active Learner</span>
          </div>

          <p style={{ color: 'var(--neutral-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Mail size={14} /> {user?.email || 'alex@lingotran.com'}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: '#f59e0b' }}>
              <Flame size={16} color="#f59e0b" />
              <span>7-Day Streak</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
              <Zap size={16} color="var(--primary)" />
              <span>{totalXp} Total XP</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>
              <BookOpen size={16} color="#10b981" />
              <span>{completedUnits} of {totalUnits} Units Done</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Section: Badges & Preferences */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Achievements / Badges */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Award size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
              Earned Badges & Milestones
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            {badges.map((b) => {
              const IconComp = b.icon;
              return (
                <div
                  key={b.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.875rem',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--neutral-border)',
                    backgroundColor: b.unlocked ? '#ffffff' : '#f8fafc',
                    opacity: b.unlocked ? 1 : 0.6,
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      backgroundColor: b.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={20} color={b.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
                        {b.title}
                      </span>
                      {b.unlocked && (
                        <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                          Unlocked
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--neutral-muted)', marginTop: '0.125rem' }}>
                      {b.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Study Preferences & Course Track */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <Globe size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
              Learning Track & Settings
            </h3>
          </div>

          <form onSubmit={handleSavePreferences} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-dark)', marginBottom: '0.375rem' }}>
                Active Language Track
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--neutral-border)',
                  fontSize: '0.9rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="Spanish">Spanish (Español A1 - Beginner)</option>
                <option value="French">French (Français A1 - Beginner)</option>
                <option value="German">German (Deutsch A1 - Beginner)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--neutral-dark)', marginBottom: '0.375rem' }}>
                Daily Study Goal
              </label>
              <select
                defaultValue="15"
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--neutral-border)',
                  fontSize: '0.9rem',
                  backgroundColor: '#ffffff',
                }}
              >
                <option value="10">Casual (10 min / day)</option>
                <option value="15">Regular (15 min / day)</option>
                <option value="30">Intensive (30 min / day)</option>
              </select>
            </div>

            {savedNotice && (
              <div
                style={{
                  padding: '0.625rem 0.875rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#ecfdf5',
                  color: '#065f46',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                }}
              >
                <CheckCircle2 size={16} />
                <span>Preferences updated successfully!</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              Save Preferences
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

