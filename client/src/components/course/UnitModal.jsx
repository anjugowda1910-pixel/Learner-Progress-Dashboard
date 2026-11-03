import React, { useState, useEffect } from 'react';
import { courseService } from '../../services/courseService';
import { progressService } from '../../services/progressService';
import { StatusBadge, SkillBadge } from '../common/Badge';
import { X, CheckCircle2, Clock, Sparkles, AlertCircle, Volume2, Check, ArrowRight } from 'lucide-react';

export const UnitModal = ({ unit, currentStatus, onClose, onProgressUpdated }) => {
  const [unitDetails, setUnitDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  // Interactive Quiz State
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [userInputs, setUserInputs] = useState({});
  const [feedback, setFeedback] = useState({});
  const [quizScore, setQuizScore] = useState(null);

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

  // Audio pronunciation using native browser SpeechSynthesis
  const speakSpanishText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSelectOption = (promptId, option, expected) => {
    setSelectedAnswers((prev) => ({ ...prev, [promptId]: option }));
    const isCorrect = option.trim().toLowerCase() === expected.trim().toLowerCase();
    setFeedback((prev) => ({
      ...prev,
      [promptId]: {
        isCorrect,
        message: isCorrect ? '¡Correcto! Well done.' : `Incorrect. The correct answer is: "${expected}"`,
      },
    }));
  };

  const handleCheckTextTranslation = (promptId, expected) => {
    const input = (userInputs[promptId] || '').trim().toLowerCase();
    const expectedNormalized = expected.trim().toLowerCase();
    const isCorrect = input === expectedNormalized || expectedNormalized.includes(input);
    setFeedback((prev) => ({
      ...prev,
      [promptId]: {
        isCorrect,
        message: isCorrect ? '¡Excelente! Perfect translation.' : `Not quite. Expected: "${expected}"`,
      },
    }));
  };

  const handleCompleteUnitWithQuiz = async () => {
    setUpdating(true);
    setError(null);
    try {
      // Calculate dynamic score based on answered prompts
      let score = 95;
      const prompts = unitDetails?.prompts || [];
      if (prompts.length > 0) {
        let correctCount = 0;
        prompts.forEach((p) => {
          if (feedback[p._id]?.isCorrect) correctCount++;
        });
        score = correctCount > 0 ? Math.round((correctCount / prompts.length) * 100) : 90;
      }

      await progressService.updateUnitProgress(unit._id, 'completed', score);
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

  const handleMarkInProgress = async () => {
    setUpdating(true);
    try {
      await progressService.updateUnitProgress(unit._id, 'in_progress', 50);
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
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#ffffff',
          borderRadius: 'var(--radius-lg)',
          padding: '2.25rem',
          boxShadow: 'var(--shadow-lg)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
              <SkillBadge skill={unit.focusSkill} />
              <StatusBadge status={currentStatus} />
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--neutral-dark)' }}>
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

        {/* Interactive Practice Prompts */}
        <div style={{ borderTop: '1px solid var(--neutral-border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Sparkles size={16} color="var(--primary)" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--neutral-dark)' }}>
                Interactive Prompts & Practice Challenges
              </h3>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--neutral-muted)' }}>
              {unitDetails?.prompts?.length || 0} Exercises
            </span>
          </div>

          {loading ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--neutral-muted)' }}>Loading prompts...</p>
          ) : unitDetails?.prompts?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {unitDetails.prompts.map((p, idx) => (
                <div
                  key={p._id || idx}
                  style={{
                    padding: '1.1rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--neutral-border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                      Prompt {idx + 1} • {p.type.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981' }}>
                      +{p.points} XP
                    </span>
                  </div>

                  <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--neutral-dark)', marginBottom: '0.75rem' }}>
                    {p.question}
                  </div>

                  {/* 1. Multiple Choice Prompts */}
                  {p.type === 'multiple_choice' && p.options?.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      {p.options.map((opt, oIdx) => {
                        const isSelected = selectedAnswers[p._id] === opt;
                        return (
                          <button
                            key={oIdx}
                            onClick={() => handleSelectOption(p._id, opt, p.expectedAnswer)}
                            style={{
                              padding: '0.55rem 0.8rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid',
                              borderColor: isSelected ? 'var(--primary)' : 'var(--neutral-border)',
                              backgroundColor: isSelected ? 'var(--primary-light)' : '#ffffff',
                              color: isSelected ? 'var(--primary)' : 'var(--neutral-dark)',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* 2. Text Translation Prompts */}
                  {p.type === 'text_translation' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input
                        type="text"
                        placeholder="Type Spanish translation..."
                        value={userInputs[p._id] || ''}
                        onChange={(e) => setUserInputs({ ...userInputs, [p._id]: e.target.value })}
                        style={{
                          flex: 1,
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--neutral-border)',
                          fontSize: '0.85rem',
                        }}
                      />
                      <button
                        onClick={() => handleCheckTextTranslation(p._id, p.expectedAnswer)}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                      >
                        Check
                      </button>
                    </div>
                  )}

                  {/* 3. Audio Repeat Prompts */}
                  {p.type === 'audio_repeat' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <button
                        onClick={() => speakSpanishText(p.expectedAnswer)}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', gap: '0.35rem' }}
                      >
                        <Volume2 size={16} color="var(--primary)" />
                        Listen Native Audio
                      </button>
                      <button
                        onClick={() =>
                          setFeedback((prev) => ({
                            ...prev,
                            [p._id]: { isCorrect: true, message: '¡Excelente pronunciación! Recorded.' },
                          }))
                        }
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                      >
                        <Check size={14} color="#10b981" />
                        I Practiced Aloud
                      </button>
                    </div>
                  )}

                  {/* Real-time Feedback Banner */}
                  {feedback[p._id] && (
                    <div
                      style={{
                        marginTop: '0.5rem',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        backgroundColor: feedback[p._id].isCorrect ? '#ecfdf5' : '#fef2f2',
                        color: feedback[p._id].isCorrect ? '#065f46' : '#991b1b',
                        border: `1px solid ${feedback[p._id].isCorrect ? '#a7f3d0' : '#fecaca'}`,
                      }}
                    >
                      {feedback[p._id].message}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-sm)', color: 'var(--neutral-muted)', fontSize: '0.85rem' }}>
              Standard practice exercises for this unit.
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div style={{ borderTop: '1px solid var(--neutral-border)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={handleMarkInProgress}
            disabled={updating || currentStatus === 'in_progress'}
            className="btn btn-secondary"
            style={{ fontSize: '0.85rem' }}
          >
            <Clock size={15} />
            Save As In Progress
          </button>

          <button
            onClick={handleCompleteUnitWithQuiz}
            disabled={updating || currentStatus === 'completed'}
            className="btn btn-primary"
            style={{ fontSize: '0.85rem' }}
          >
            <CheckCircle2 size={15} />
            {currentStatus === 'completed' ? 'Unit Completed' : 'Submit & Mark Completed (+XP)'}
          </button>
        </div>
      </div>
    </div>
  );
};
