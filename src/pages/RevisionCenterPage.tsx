import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { Card, DifficultyBadge, ProblemStatusBadge } from '../components/StatusBadges';
import type { RevisionIntervalDays } from '../types/dsa';
import { todayIsoDate } from '../utils/dsaHelpers';

interface RevisionCenterPageProps {
  onOpenProblem: (problemId: string, mode?: 'learning' | 'recall', blind?: boolean) => void;
}

type RevisionFilter =
  | 'all'
  | 'forgotten'
  | 'needs_revision'
  | 'solved_with_hints'
  | 'solved_independently'
  | 'mastered';

const INTERVAL_OPTIONS: { days: RevisionIntervalDays; label: string }[] = [
  { days: 0, label: 'Same day' },
  { days: 1, label: 'Next day' },
  { days: 3, label: '3 days' },
  { days: 7, label: '7 days' },
  { days: 14, label: '14 days' },
  { days: 30, label: '30 days' },
];

export const RevisionCenterPage: React.FC<RevisionCenterPageProps> = ({ onOpenProblem }) => {
  const { problems, patterns, getProblemProgress, recordRevisionOutcome } = useVault();
  const [filter, setFilter] = useState<RevisionFilter>('all');
  const [blindMode, setBlindMode] = useState(false);

  // Active quick-log drawer state per problem
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<'forgot' | 'needed_hint' | 'independent' | 'mastered'>(
    'independent'
  );
  const [confidence, setConfidence] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [intervalDays, setIntervalDays] = useState<RevisionIntervalDays>(7);
  const [neededHint, setNeededHint] = useState(false);

  const today = todayIsoDate();

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      const prog = getProblemProgress(p.id);
      switch (filter) {
        case 'forgotten':
          return (
            prog.revisionHistory.some((h) => h.outcome === 'forgot') ||
            (prog.nextRevisionDate !== null && prog.nextRevisionDate <= today && prog.confidence <= 2)
          );
        case 'needs_revision':
          return prog.status === 'needs_revision' || prog.status === 'learning';
        case 'solved_with_hints':
          return prog.neededHint;
        case 'solved_independently':
          return prog.status === 'solved_independently';
        case 'mastered':
          return prog.status === 'mastered';
        default:
          return true;
      }
    });
  }, [problems, filter, getProblemProgress, today]);

  const filterTabs: { id: RevisionFilter; label: string }[] = [
    { id: 'all', label: 'All Problems' },
    { id: 'forgotten', label: 'Forgotten' },
    { id: 'needs_revision', label: 'Needs Revision' },
    { id: 'solved_with_hints', label: 'Solved With Hints' },
    { id: 'solved_independently', label: 'Solved Independently' },
    { id: 'mastered', label: 'Mastered' },
  ];

  const handleSaveLog = (problemId: string) => {
    recordRevisionOutcome(problemId, outcome, confidence, intervalDays, neededHint);
    setLoggingId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Revision Center (Active Recall)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Schedule spaced repetition intervals, track independent solves, and test yourself blind without pattern hints.
          </p>
        </div>

        <button
          onClick={() => setBlindMode((b) => !b)}
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
            blindMode
              ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300'
              : 'bg-white dark:bg-[#12151c] border-slate-200 dark:border-[#252b3b] text-slate-700 dark:text-slate-300'
          }`}
        >
          <EyeOff className="w-4 h-4" />
          Blind Revision Mode: {blindMode ? 'ON (Patterns Hidden)' : 'OFF'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5">
        {filterTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              filter === t.id
                ? 'bg-slate-900 dark:bg-blue-600 text-white border-transparent'
                : 'bg-white dark:bg-[#12151c] border-slate-200 dark:border-[#232836] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Problem Cards */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          No problems match this revision filter right now.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const prog = getProblemProgress(p.id);
            const pat = patterns.find((pt) => pt.id === p.patternId);
            const isLogging = loggingId === p.id;
            const isDue = prog.nextRevisionDate !== null && prog.nextRevisionDate <= today;

            return (
              <Card key={p.id} className="p-4 space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">LC {p.lcNumber}</span>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {p.title}
                      </h3>
                      <DifficultyBadge difficulty={p.difficulty} />
                      <ProblemStatusBadge status={prog.status} />
                      {isDue && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                          Due Today
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Pattern:{' '}
                        {blindMode ? (
                          <span className="italic text-amber-600 dark:text-amber-400">
                            Hidden (Blind Mode)
                          </span>
                        ) : (
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            {pat?.name ?? p.patternId}
                          </span>
                        )}
                      </span>
                      <span>Attempts: {prog.attempts}</span>
                      <span>Independent solves: {prog.independentSolveCount}</span>
                      <span>Confidence: {prog.confidence}/5</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Next: {prog.nextRevisionDate ?? 'Unscheduled'} (
                        {prog.revisionIntervalDays === 0
                          ? 'Same day'
                          : `${prog.revisionIntervalDays}d`}
                        )
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenProblem(p.id, 'recall', blindMode)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {blindMode ? 'Blind Recall' : 'Practice Recall'}
                    </button>
                    <button
                      onClick={() => {
                        if (isLogging) {
                          setLoggingId(null);
                        } else {
                          setLoggingId(p.id);
                          setConfidence(prog.confidence);
                          setIntervalDays(prog.revisionIntervalDays);
                          setNeededHint(prog.neededHint);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-[#252b3b] hover:bg-slate-50 dark:hover:bg-[#181c26]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Log Revision
                    </button>
                  </div>
                </div>

                {isLogging && (
                  <div className="pt-3 border-t border-slate-200 dark:border-[#232836] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Outcome</label>
                      <select
                        value={outcome}
                        onChange={(e) => {
                          const val = e.target.value as typeof outcome;
                          setOutcome(val);
                          if (val === 'needed_hint') setNeededHint(true);
                          if (val === 'independent' || val === 'mastered') setNeededHint(false);
                        }}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                      >
                        <option value="forgot">Forgot Logic</option>
                        <option value="needed_hint">Solved With Hint</option>
                        <option value="independent">Solved Independently</option>
                        <option value="mastered">Mastered</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Confidence (1–5)
                      </label>
                      <select
                        value={confidence}
                        onChange={(e) => setConfidence(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                      >
                        {[1, 2, 3, 4, 5].map((c) => (
                          <option key={c} value={c}>
                            {c} / 5
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">
                        Next Revision Interval
                      </label>
                      <select
                        value={intervalDays}
                        onChange={(e) =>
                          setIntervalDays(Number(e.target.value) as RevisionIntervalDays)
                        }
                        className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                      >
                        {INTERVAL_OPTIONS.map((opt) => (
                          <option key={opt.days} value={opt.days}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <input
                          type="checkbox"
                          checked={neededHint}
                          onChange={(e) => setNeededHint(e.target.checked)}
                        />
                        Hint
                      </label>
                      <button
                        onClick={() => handleSaveLog(p.id)}
                        className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
