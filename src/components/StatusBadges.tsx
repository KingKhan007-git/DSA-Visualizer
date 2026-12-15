import React from 'react';
import type { Difficulty, ProblemStatus, TopicStatus } from '../types/dsa';

export const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${DIFFICULTY_STYLES[difficulty]}`}
    >
      {difficulty === 'Hard' ? 'Advanced (Hard)' : difficulty}
    </span>
  );
}

export const PROBLEM_STATUS_LABELS: Record<ProblemStatus, string> = {
  not_started: 'Not Started',
  learning: 'Learning',
  needs_revision: 'Needs Revision',
  solved_independently: 'Solved Independently',
  mastered: 'Mastered',
};

export const PROBLEM_STATUS_STYLES: Record<ProblemStatus, string> = {
  not_started: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  learning: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  needs_revision: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  solved_independently: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  mastered: 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20',
};

export function ProblemStatusBadge({ status }: { status: ProblemStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${PROBLEM_STATUS_STYLES[status]}`}
    >
      {PROBLEM_STATUS_LABELS[status]}
    </span>
  );
}

export const TOPIC_STATUS_LABELS: Record<TopicStatus, string> = {
  completed: 'Completed',
  in_progress: 'In Progress',
  studying: 'Currently Studying',
  upcoming: 'Upcoming',
};

export const TOPIC_STATUS_STYLES: Record<TopicStatus, string> = {
  completed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
  in_progress: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25',
  studying: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  upcoming: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
};

export function TopicStatusBadge({ status, note }: { status: TopicStatus; note?: string }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${TOPIC_STATUS_STYLES[status]}`}
    >
      {note || TOPIC_STATUS_LABELS[status]}
    </span>
  );
}

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div
    className={`bg-white dark:bg-[#131720] border border-zinc-200 dark:border-[#202634] rounded-lg ${className}`}
  >
    {children}
  </div>
);
