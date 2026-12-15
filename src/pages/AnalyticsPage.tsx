import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, Award, CheckCircle2, Flame, TrendingUp } from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { computeStudyStreak, getLast7DaysActivity } from '../utils/dsaHelpers';
import { Card } from '../components/StatusBadges';

export const AnalyticsPage: React.FC = () => {
  const { problems, topics, patterns, getProblemProgress, activity } = useVault();

  const totalProblems = problems.length;
  const enriched = problems.map((p) => ({ p, prog: getProblemProgress(p.id) }));

  const solvedIndep = enriched.filter(
    ({ prog }) => prog.status === 'solved_independently' || prog.status === 'mastered'
  ).length;
  const indepPct = totalProblems > 0 ? Math.round((solvedIndep / totalProblems) * 100) : 0;

  const allRevisionLogs = enriched.flatMap(({ prog }) => prog.revisionHistory);
  const revisionSuccessCount = allRevisionLogs.filter(
    (r) => r.outcome === 'independent' || r.outcome === 'mastered'
  ).length;
  const revisionSuccessRate =
    allRevisionLogs.length > 0
      ? Math.round((revisionSuccessCount / allRevisionLogs.length) * 100)
      : 0;

  // Difficulty distribution
  const difficultyData = (['Easy', 'Medium', 'Hard'] as const).map((diff) => {
    const items = enriched.filter(({ p }) => p.difficulty === diff);
    const solved = items.filter(
      ({ prog }) => prog.status === 'solved_independently' || prog.status === 'mastered'
    ).length;
    return {
      name: diff === 'Hard' ? 'Advanced' : diff,
      Total: items.length,
      Solved: solved,
    };
  });

  // Topic completion chart (topics with problems or active)
  const topicChartData = topics
    .filter((t) => problems.some((p) => p.topicId === t.id) || t.status !== 'upcoming')
    .map((t) => {
      const tp = enriched.filter(({ p }) => p.topicId === t.id);
      const solved = tp.filter(
        ({ prog }) => prog.status === 'solved_independently' || prog.status === 'mastered'
      ).length;
      return {
        name: t.title.length > 16 ? t.title.slice(0, 15) + '…' : t.title,
        Total: tp.length,
        Independent: solved,
      };
    });

  // Weak patterns (lowest average confidence or lowest independent solve rate)
  const patternStats = patterns
    .map((pat) => {
      const items = enriched.filter(({ p }) => p.patternId === pat.id);
      if (items.length === 0) return null;
      const avgConf =
        items.reduce((acc, { prog }) => acc + prog.confidence, 0) / items.length;
      const solved = items.filter(
        ({ prog }) => prog.status === 'solved_independently' || prog.status === 'mastered'
      ).length;
      return {
        id: pat.id,
        name: pat.name,
        count: items.length,
        solved,
        avgConf: Number(avgConf.toFixed(1)),
        needsWork: items.filter(
          ({ prog }) => prog.status === 'needs_revision' || prog.neededHint
        ).length,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.avgConf - b.avgConf || a.solved - b.solved);

  const weeklyData = getLast7DaysActivity(activity);
  const streak = computeStudyStreak(activity);

  const statusBreakdown = [
    {
      name: 'Mastered',
      value: enriched.filter(({ prog }) => prog.status === 'mastered').length,
      color: '#8b5cf6',
    },
    {
      name: 'Solved Independently',
      value: enriched.filter(({ prog }) => prog.status === 'solved_independently').length,
      color: '#10b981',
    },
    {
      name: 'Needs Revision',
      value: enriched.filter(({ prog }) => prog.status === 'needs_revision').length,
      color: '#f59e0b',
    },
    {
      name: 'Learning',
      value: enriched.filter(({ prog }) => prog.status === 'learning').length,
      color: '#3b82f6',
    },
    {
      name: 'Not Started',
      value: enriched.filter(({ prog }) => prog.status === 'not_started').length,
      color: '#64748b',
    },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Progress Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Only verified independent recalls and mastery logs count toward solved percentages — viewing code in Learning Mode never inflates your score.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Independent Solve %</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
            {indepPct}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {solvedIndep} of {totalProblems} problems
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Revision Success Rate</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
            {allRevisionLogs.length > 0 ? `${revisionSuccessRate}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {allRevisionLogs.length} logged revision checks
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Mastered Questions</span>
            <Award className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
            {enriched.filter(({ prog }) => prog.status === 'mastered').length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Zero-hint confidence 5/5 target</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>Weekly Consistency</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
            {streak} {streak === 1 ? 'day' : 'days'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {weeklyData.reduce((s, d) => s + d.actions, 0)} actions this week
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-5 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Difficulty Distribution (Total vs Independent)
          </h2>
          <p className="text-xs text-slate-500 mb-3">Easy, Medium, and Advanced coverage</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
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
                <Bar dataKey="Total" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Solved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Completion Status Mix
          </h2>
          <p className="text-xs text-slate-500 mb-3">Current breakdown across {totalProblems} problems</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {statusBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12151c',
                    borderColor: '#232836',
                    borderRadius: 6,
                    fontSize: 12,
                    color: '#f1f5f9',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3 p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Weekly Consistency
          </h2>
          <p className="text-xs text-slate-500 mb-3">Study actions per day</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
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
      </div>

      {/* Topic Completion + Weak Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Questions Completed by Active Topic
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topicChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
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
                <Bar dataKey="Total" fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Independent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Pattern Confidence & Weak Areas
          </h2>
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {patternStats.map((ps) => (
              <div
                key={ps.id}
                className="p-2.5 rounded-md border border-slate-200 dark:border-[#232836] bg-slate-50/50 dark:bg-[#0f1218] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {ps.name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {ps.solved}/{ps.count} solved independently • {ps.needsWork} flagged for revision
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-xs font-mono bg-slate-100 dark:bg-[#181c26] shrink-0">
                  Conf {ps.avgConf}/5
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
