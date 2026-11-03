import React from 'react';
import {
  CheckCircle2,
  Clock,
  Circle,
  Headphones,
  Mic,
  BookOpen,
  PenTool,
} from 'lucide-react';

export const StatusBadge = ({ status }) => {
  switch (status) {
    case 'completed':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} />
          Completed
        </span>
      );
    case 'in_progress':
      return (
        <span className="badge badge-warning">
          <Clock size={12} />
          In Progress
        </span>
      );
    case 'yet_to_start':
    default:
      return (
        <span className="badge badge-neutral">
          <Circle size={12} />
          Yet to Start
        </span>
      );
  }
};

export const SkillBadge = ({ skill }) => {
  const normalized = (skill || '').toLowerCase();

  const getIcon = () => {
    switch (normalized) {
      case 'listening':
        return <Headphones size={12} />;
      case 'speaking':
        return <Mic size={12} />;
      case 'reading':
        return <BookOpen size={12} />;
      case 'writing':
        return <PenTool size={12} />;
      default:
        return null;
    }
  };

  return (
    <span
      className="badge"
      style={{
        backgroundColor: '#f1f5f9',
        color: '#475569',
        textTransform: 'capitalize',
        fontWeight: 500,
      }}
    >
      {getIcon()}
      {normalized}
    </span>
  );
};

