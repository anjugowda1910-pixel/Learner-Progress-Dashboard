import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import { progressService } from '../../services/progressService';
import { StatusBadge, SkillBadge } from '../common/Badge';
import { X, CheckCircle2, Clock, Sparkles, AlertCircle } from 'lucide-react';

export const UnitModal = ({ unit, currentStatus, onClose, onProgressUpdated }) => {
  const [unitDetails, setUnitDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUnitDetails = async () => {
      try {
        const res = await courseService.getUnitById(unit._id);
        if (res.success && res.data) {
          setUnitDetails(res.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUnitDetails();
  }, [unit._id]);

  const handleUpdateStatus = async (newStatus, scorePercentage = 95) => {
    setUpdating(true);
    setError(null);
    try {
      await progressService.updateUnitProgress(unit._id, newStatus, scorePercentage);
      if (onProgressUpdated) {
        await onProgressUpdated();
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
              <SkillBadge skill={unit.focusSkill} />
              <StatusBadge status={currentStatus} />
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--neutral-dark)' }}>
              {unit.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--neutral-muted)',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--neutral-body)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
          {unit.description}
        </p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} color="#dc2626" />
            <span style={{ fontSize: '0.85rem', color: '#b91c1c' }}>{error}</span>
          </div>
        )}

        {/* Interactive Prompts Section */}
        <div style={{ borderTop: '1px solid var(--neutral-border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.75rem' }}>
            <Sparkles size={16} color="var(--primary)" />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
              Unit Interactive Prompts & Challenges
            </h3>
          </div>

          {loading ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--neutral-muted)' }}>Loading prompts...</p>
          ) : unitDetails?.prompts?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {unitDetails.prompts.map((p, idx) => (
                <div
                  key={p._id || idx}
                  style={{
                    padding: '0.875rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--neutral-border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                      Prompt {idx + 1} • {p.type.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--neutral-muted)' }}>
                      +{p.points} XP
                    </span>
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--neutral-dark)', marginBottom: '0.25rem' }}>
                    {p.question}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#166534', backgroundColor: '#f0fdf4', padding: '0.25rem 0.5rem', borderRadius: '4px', display: 'inline-block' }}>
                    Expected Answer: <strong>{p.expectedAnswer}</strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', color: 'var(--neutral-muted)', fontSize: '0.85rem' }}>
              Focus on {unit.focusSkill} practice exercises for this unit.
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div style={{ borderTop: '1px solid var(--neutral-border)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button
            onClick={() => handleUpdateStatus('in_progress', 50)}
            disabled={updating || currentStatus === 'in_progress'}
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem' }}
          >
            <Clock size={15} />
            Mark In Progress
          </button>

          <button
            onClick={() => handleUpdateStatus('completed', 95)}
            disabled={updating || currentStatus === 'completed'}
            className="btn btn-primary"
            style={{ fontSize: '0.85rem' }}
          >
            <CheckCircle2 size={15} />
            {currentStatus === 'completed' ? 'Completed' : 'Complete Unit (+95%)'}
          </button>
        </div>
      </div>
    </div>
  );
};

