import React from 'react';
import {
  ArrowRight,
  BookMarked,
  CalendarClock,
  CheckCircle2,
  Flame,
  Layers,
  RefreshCw,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useVault } from '../store/vaultStore';
import { computeStudyStreak, getLast7DaysActivity } from '../utils/dsaHelpers';
import { Card, DifficultyBadge, ProblemStatusBadge, TopicStatusBadge } from '../components/StatusBadges';
import type { NavSection } from '../types/dsa';

interface DashboardPageProps {
  onNavigate: (section: NavSection) => void;
  onOpenProblem: (problemId: string, mode?: 'learning' | 'recall') => void;
  onOpenTopic: (topicId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onOpenProblem,
  onOpenTopic,
}) => {
  const { topics, problems, getProblemProgress, activity, lastStudied } = useVault();

  const topicsStudiedCount = topics.filter((t) => t.status !== 'upcoming').length;
  const currentPhaseTopic =
    topics.find((t) => t.status === 'studying') ??
    topics.find((t) => t.status === 'in_progress') ??
    topics[0];

  const statuses = problems.map((p) => ({ problem: p, progress: getProblemProgress(p.id) }));
  const attemptedCount = statuses.filter(
    (s) => s.progress.attempts > 0 || s.progress.status !== 'not_started'
  ).length;
  const solvedIndepCount = statuses.filter(
    (s) => s.progress.status === 'solved_independently' || s.progress.status === 'mastered'
  ).length;
  const needsRevisionCount = statuses.filter(
    (s) => s.progress.status === 'needs_revision'
  ).length;
  const masteredCount = statuses.filter((s) => s.progress.status === 'mastered').length;

  const streak = computeStudyStreak(activity);
  const weeklyData = getLast7DaysActivity(activity);

  const lastProblem = problems.find((p) => p.id === lastStudied.problemId) ?? problems[0];
  const lastTopic = topics.find((t) => t.id === lastStudied.topicId) ?? topics[0];

  const recentProblems = [...statuses]
    .sort((a, b) => (b.progress.lastAttemptedAt ?? '').localeCompare(a.progress.lastAttemptedAt ?? ''))
    .slice(0, 5);

  const upcomingRevisions = [...statuses]
    .filter((s) => s.progress.nextRevisionDate !== null)
    .sort((a, b) =>
      (a.progress.nextRevisionDate ?? '9999').localeCompare(b.progress.nextRevisionDate ?? '9999')
    )
    .slice(0, 5);

  const metrics = [
    {
      label: 'Topics Studied',
      value: `${topicsStudiedCount} / ${topics.length}`,
      icon: Layers,
      accent: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Questions Attempted',
      value: `${attemptedCount} / ${problems.length}`,
      icon: Target,
      accent: 'text-slate-700 dark:text-slate-300',
    },
    {
      label: 'Solved Independently',
      value: String(solvedIndepCount),
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Needs Revision',
      value: String(needsRevisionCount),
      icon: RefreshCw,
      accent: 'text-amber-600 dark:text-amber-400',
    },
    {
      label: 'Mastered',
      value: String(masteredCount),
      icon: Trophy,
      accent: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'Study Streak',
      value: `${streak} ${streak === 1 ? 'day' : 'days'}`,
      icon: Flame,
      accent: 'text-orange-600 dark:text-orange-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Continue Learning */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Learning Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Current phase:{' '}
            <button
              onClick={() => currentPhaseTopic && onOpenTopic(currentPhaseTopic.id)}
              className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              {currentPhaseTopic?.title}
            </button>{' '}
            {currentPhaseTopic?.statusNote ? `(${currentPhaseTopic.statusNote})` : ''}
          </p>
        </div>

        {lastProblem && (
          <button
            onClick={() => onOpenProblem(lastProblem.id, lastStudied.mode)}
            className="inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors shadow-xs"
          >
            <div className="text-left">
              <div className="text-[11px] opacity-75">
                Continue Learning • {lastTopic?.title}
              </div>
              <div className="text-xs font-semibold">
                LC {lastProblem.lcNumber} — {lastProblem.title}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} className="p-3.5">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">{m.label}</span>
                <Icon className={`w-4 h-4 ${m.accent}`} />
              </div>
              <div className="text-xl font-semibold font-mono text-slate-900 dark:text-slate-100">
                {m.value}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Weekly Activity + Topic Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulations, recall checks, and revisions over the last 7 days
              </p>
            </div>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12151c',
                    borderColor: '#232836',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="actions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Progress by DSA Topic
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active roadmap phases and independent problem mastery
              </p>
            </div>
            <button
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Open Roadmap →
            </button>
          </div>

          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {topics.slice(0, 9).map((topic) => {
              const topicProblems = problems.filter((p) => p.topicId === topic.id);
              const solved = topicProblems.filter((p) => {
                const st = getProblemProgress(p.id).status;
                return st === 'solved_independently' || st === 'mastered';
              }).length;
              const pct =
                topicProblems.length > 0
                  ? Math.round((solved / topicProblems.length) * 100)
                  : topic.status === 'completed'
                    ? 100
                    : topic.status === 'in_progress'
                      ? 35
                      : topic.status === 'studying'
                        ? 20
                        : 0;

              return (
                <div
                  key={topic.id}
                  onClick={() => onOpenTopic(topic.id)}
                  className="cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 w-5">{topic.order}.</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {topic.title}
                      </span>
                      <TopicStatusBadge status={topic.status} note={topic.statusNote} />
                    </div>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {topicProblems.length > 0
                        ? `${solved}/${topicProblems.length} solved`
                        : `${pct}%`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#1a1f2b] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        topic.status === 'completed'
                          ? 'bg-emerald-500'
                          : topic.status === 'studying'
                            ? 'bg-amber-500'
                            : 'bg-blue-500'
                      }`}
                      style={{ width: `${Math.max(pct, topic.status === 'upcoming' ? 0 : 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recently Studied & Upcoming Revisions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-blue-500" />
              Recently Studied Problems
            </h2>
            <button
              onClick={() => onNavigate('problems')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              View all ({problems.length})
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#1f2431]">
            {recentProblems.map(({ problem, progress }) => (
              <div
                key={problem.id}
                onClick={() => onOpenProblem(problem.id, 'learning')}
                className="py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161a24] px-2 -mx-2 rounded transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">LC {problem.lcNumber}</span>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {problem.title}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <DifficultyBadge difficulty={problem.difficulty} />
                  <ProblemStatusBadge status={progress.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-amber-500" />
              Upcoming Revision Schedule
            </h2>
            <button
              onClick={() => onNavigate('revision')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Revision Center →
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#1f2431]">
            {upcomingRevisions.map(({ problem, progress }) => (
              <div
                key={problem.id}
                onClick={() => onOpenProblem(problem.id, 'recall')}
                className="py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161a24] px-2 -mx-2 rounded transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">LC {problem.lcNumber}</span>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {problem.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Interval: {progress.revisionIntervalDays === 0 ? 'Same day' : `${progress.revisionIntervalDays}d`} • Confidence {progress.confidence}/5
                  </div>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-[#181c26] text-slate-700 dark:text-slate-300 shrink-0">
                  {progress.nextRevisionDate}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
