import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Compass,
  Play,
  Plus,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { PATTERN_COMPARISONS } from '../data/patterns/twoPointersPatterns';
import { generateProblemTrace } from '../visualizers';
import { Card, DifficultyBadge } from '../components/StatusBadges';
import { JavaCodeEditor } from '../components/JavaCodeEditor';
import { TraceCanvas } from '../components/TraceCanvas';

interface PatternsPageProps {
  selectedPatternId: string | null;
  onSelectPattern: (patternId: string | null) => void;
  onOpenProblem: (problemId: string, mode?: 'learning' | 'recall') => void;
}

export const PatternsPage: React.FC<PatternsPageProps> = ({
  selectedPatternId,
  onSelectPattern,
  onOpenProblem,
}) => {
  const { patterns, problems, topics, addPattern } = useVault();
  const [viewMode, setViewMode] = useState<'library' | 'compare'>('library');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState('');
  const [newTagline, setNewTagline] = useState('');
  const [newConcept, setNewConcept] = useState('');
  const [newTopicId, setNewTopicId] = useState('cyclic-sort');
  const [newKeywords, setNewKeywords] = useState('');
  const [newRules, setNewRules] = useState('');
  const [newTime, setNewTime] = useState('O(n)');
  const [newSpace, setNewSpace] = useState('O(1)');

  const activePattern =
    patterns.find((p) => p.id === selectedPatternId) ?? patterns[0] ?? null;

  // Live step preview inside pattern detail using its first related problem
  const [demoStepIdx, setDemoStepIdx] = useState(0);
  const demoProblem = useMemo(() => {
    if (!activePattern) return null;
    const related = problems.find((p) => activePattern.relatedProblemIds.includes(p.id));
    return related ?? null;
  }, [activePattern, problems]);

  const demoTrace = useMemo(() => {
    if (!demoProblem) return [];
    return generateProblemTrace(demoProblem.id, demoProblem.defaultInput);
  }, [demoProblem]);

  const safeDemoIdx = Math.min(demoStepIdx, Math.max(0, demoTrace.length - 1));

  const handleAddPattern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addPattern({
      topicId: newTopicId,
      name: newName.trim(),
      tagline: newTagline.trim() || 'Custom DSA problem-solving pattern.',
      concept: newConcept.trim() || 'Describe the invariant behind this pattern.',
      howItWorks: ['Identify invariant', 'Initialize state', 'Advance step-by-step'],
      whenToUse: ['Apply when keywords and constraints align'],
      identificationKeywords: newKeywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pointerMovementRules: newRules
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      exampleArray: [3, 1, 5, 4, 2],
      relatedProblemIds: [],
      timeComplexity: newTime,
      spaceComplexity: newSpace,
      commonMistakes: ['Verify loop boundary conditions'],
      templateJava: `// Template for ${newName.trim()}\n`,
    });
    setNewName('');
    setNewTagline('');
    setNewConcept('');
    setNewKeywords('');
    setNewRules('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            DSA Patterns Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Master reusable problem-solving archetypes and distinguish closely related pointer strategies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-slate-200 dark:border-[#252b3b] bg-slate-100 dark:bg-[#0e1117] p-0.5">
            <button
              onClick={() => setViewMode('library')}
              className={`px-3 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 ${
                viewMode === 'library'
                  ? 'bg-white dark:bg-[#181c26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Pattern Explorer ({patterns.length})
            </button>
            <button
              onClick={() => setViewMode('compare')}
              className={`px-3 py-1 rounded text-xs font-medium inline-flex items-center gap-1.5 ${
                viewMode === 'compare'
                  ? 'bg-white dark:bg-[#181c26] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              Pattern Comparison
            </button>
          </div>
          <button
            onClick={() => setShowAddModal((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Pattern
          </button>
        </div>
      </div>

      {showAddModal && (
        <Card className="p-4">
          <form onSubmit={handleAddPattern} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Add Future Pattern</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-xs text-slate-500">
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Pattern Name (e.g., Cyclic Sort)"
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                required
              />
              <select
                value={newTopicId}
                onChange={(e) => setNewTopicId(e.target.value)}
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <input
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                placeholder="One-line tagline"
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea
                rows={2}
                value={newConcept}
                onChange={(e) => setNewConcept(e.target.value)}
                placeholder="Concept explanation..."
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
              <textarea
                rows={2}
                value={newRules}
                onChange={(e) => setNewRules(e.target.value)}
                placeholder="Pointer / movement rules (one per line)..."
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={newKeywords}
                onChange={(e) => setNewKeywords(e.target.value)}
                placeholder="Keywords (comma-separated)"
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
              <input
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="Time Complexity"
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
              <input
                value={newSpace}
                onChange={(e) => setNewSpace(e.target.value)}
                placeholder="Space Complexity"
                className="px-3 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-1.5 rounded text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Save Pattern
            </button>
          </form>
        </Card>
      )}

      {viewMode === 'compare' ? (
        <div className="space-y-4">
          {PATTERN_COMPARISONS.map((cmp) => {
            const leftPat = patterns.find((p) => p.id === cmp.leftPatternId);
            const rightPat = patterns.find((p) => p.id === cmp.rightPatternId);
            return (
              <Card key={cmp.id} className="p-5 space-y-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {cmp.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    <strong className="text-slate-800 dark:text-slate-200">Key Distinction: </strong>
                    {cmp.keyDifference}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#232836] text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Dimension</th>
                        <th className="py-2 pr-4 font-semibold text-blue-600 dark:text-blue-400">
                          {leftPat?.name ?? cmp.leftPatternId}
                        </th>
                        <th className="py-2 font-semibold text-emerald-600 dark:text-emerald-400">
                          {rightPat?.name ?? cmp.rightPatternId}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1f2431]">
                      {cmp.comparisonRows.map((row) => (
                        <tr key={row.dimension}>
                          <td className="py-2.5 pr-4 font-medium text-slate-700 dark:text-slate-300">
                            {row.dimension}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                            {row.leftValue}
                          </td>
                          <td className="py-2.5 text-slate-600 dark:text-slate-400">
                            {row.rightValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Pattern List */}
          <div className="lg:col-span-4 space-y-2">
            {patterns.map((pat) => {
              const isSelected = activePattern?.id === pat.id;
              const relCount = problems.filter(
                (p) => p.patternId === pat.id || pat.relatedProblemIds.includes(p.id)
              ).length;
              return (
                <button
                  key={pat.id}
                  onClick={() => {
                    onSelectPattern(pat.id);
                    setDemoStepIdx(0);
                  }}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/25 border-blue-400 dark:border-blue-500/60'
                      : 'bg-white dark:bg-[#12151c] border-slate-200 dark:border-[#232836] hover:border-slate-300 dark:hover:border-[#32394c]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {pat.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{relCount} probs</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {pat.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Pattern Details */}
          {activePattern && (
            <div className="lg:col-span-8 space-y-4">
              <Card className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#232836]">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {activePattern.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {activePattern.tagline}
                    </p>
                  </div>
                  <div className="flex gap-2 text-xs font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#181c26]">
                      Time: {activePattern.timeComplexity}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#181c26]">
                      Space: {activePattern.spaceComplexity}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Concept
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activePattern.concept}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      How It Works
                    </h3>
                    <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {activePattern.howItWorks.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      When to Use It
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {activePattern.whenToUse.map((u, i) => (
                        <li key={i}>{u}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Pointer Movement Rules
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#0f1218] p-3 rounded-md border border-slate-200 dark:border-[#232836]">
                    {activePattern.pointerMovementRules.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Identification Keywords
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {activePattern.identificationKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded text-xs bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Common Mistakes
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {activePattern.commonMistakes.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Java Pattern Template
                  </h3>
                  <JavaCodeEditor code={activePattern.templateJava} readOnly height="200px" />
                </div>
              </Card>

              {/* Step-by-step live visualization preview */}
              {demoProblem && demoTrace.length > 0 && (
                <Card className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Step-by-Step Pattern Walkthrough (LC {demoProblem.lcNumber} — {demoProblem.title})
                      </h3>
                      <p className="text-xs text-slate-500">
                        Example array: {JSON.stringify(activePattern.exampleArray)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDemoStepIdx((s) => Math.max(0, s - 1))}
                        disabled={safeDemoIdx === 0}
                        className="p-1.5 rounded border border-slate-200 dark:border-[#252b3b] disabled:opacity-40"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono px-2">
                        {safeDemoIdx + 1}/{demoTrace.length}
                      </span>
                      <button
                        onClick={() => setDemoStepIdx((s) => Math.min(demoTrace.length - 1, s + 1))}
                        disabled={safeDemoIdx >= demoTrace.length - 1}
                        className="p-1.5 rounded border border-slate-200 dark:border-[#252b3b] disabled:opacity-40"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onOpenProblem(demoProblem.id, 'learning')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium bg-blue-600 text-white"
                      >
                        <Play className="w-3 h-3" /> Open Full Studio
                      </button>
                    </div>
                  </div>
                  <TraceCanvas step={demoTrace[safeDemoIdx]} />
                </Card>
              )}

              {/* Related Problems */}
              <Card className="p-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                  Related LeetCode Problems
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {problems
                    .filter(
                      (p) =>
                        p.patternId === activePattern.id ||
                        activePattern.relatedProblemIds.includes(p.id)
                    )
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => onOpenProblem(p.id, 'learning')}
                        className="p-2.5 rounded-md border border-slate-200 dark:border-[#232836] hover:border-blue-500/50 text-left flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-[#0f1218]"
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-mono text-slate-400">LC {p.lcNumber} </span>
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {p.title}
                          </span>
                        </div>
                        <DifficultyBadge difficulty={p.difficulty} />
                      </button>
                    ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
