import React, { useMemo, useState } from 'react';
import { Code2, Edit3, Play, Plus, Trash2 } from 'lucide-react';
import { useVault } from '../store/vaultStore';
import {
  Card,
  DifficultyBadge,
  PROBLEM_STATUS_LABELS,
  ProblemStatusBadge,
} from '../components/StatusBadges';
import type { Difficulty, ProblemItem, ProblemStatus } from '../types/dsa';
import { parseNumberArray } from '../utils/dsaHelpers';

interface ProblemsPageProps {
  searchQuery: string;
  onOpenProblem: (problemId: string, mode?: 'learning' | 'recall') => void;
}

export const ProblemsPage: React.FC<ProblemsPageProps> = ({ searchQuery, onOpenProblem }) => {
  const {
    problems,
    topics,
    patterns,
    getProblemProgress,
    addProblem,
    updateProblem,
    deleteProblem,
  } = useVault();

  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | Difficulty>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [patternFilter, setPatternFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProblemStatus>('ALL');

  const [showForm, setShowForm] = useState(false);
  const [editingProblem, setEditingProblem] = useState<ProblemItem | null>(null);

  // Form fields
  const [lcNumber, setLcNumber] = useState('268');
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [topicId, setTopicId] = useState('cyclic-sort');
  const [patternId, setPatternId] = useState('opposite-direction');
  const [statement, setStatement] = useState('');
  const [javaCode, setJavaCode] = useState(
    `class Solution {\n    public int solve(int[] nums) {\n        return 0;\n    }\n}`
  );
  const [explanation, setExplanation] = useState('');
  const [tagsText, setTagsText] = useState('Array, Cyclic Sort');
  const [defaultArrayText, setDefaultArrayText] = useState('3, 0, 1');
  const [customNotes, setCustomNotes] = useState('');

  const openCreateForm = () => {
    setEditingProblem(null);
    setLcNumber('');
    setTitle('');
    setDifficulty('Easy');
    setTopicId('cyclic-sort');
    setPatternId(patterns[0]?.id ?? 'opposite-direction');
    setStatement('');
    setJavaCode(`class Solution {\n    public int solve(int[] nums) {\n        return 0;\n    }\n}`);
    setExplanation('');
    setTagsText('Array');
    setDefaultArrayText('4, 2, 1, 5, 3');
    setCustomNotes('');
    setShowForm(true);
  };

  const openEditForm = (p: ProblemItem) => {
    setEditingProblem(p);
    setLcNumber(String(p.lcNumber));
    setTitle(p.title);
    setDifficulty(p.difficulty);
    setTopicId(p.topicId);
    setPatternId(p.patternId);
    setStatement(p.statement);
    setJavaCode(p.javaCode);
    setExplanation(p.optimizedApproach);
    setTagsText(p.tags.join(', '));
    setDefaultArrayText(
      Array.isArray(p.defaultInput.nums) ? (p.defaultInput.nums as number[]).join(', ') : '1, 2, 3, 4'
    );
    setCustomNotes(p.customNotes ?? '');
    setShowForm(true);
  };

  const handleSaveProblem = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(lcNumber) || 0;
    const parsedNums = parseNumberArray(defaultArrayText) ?? [1, 2, 3, 4];
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingProblem) {
      updateProblem(editingProblem.id, {
        lcNumber: num,
        title: title.trim(),
        difficulty,
        topicId,
        patternId,
        statement: statement.trim(),
        javaCode,
        optimizedApproach: explanation.trim(),
        tags,
        defaultInput: { nums: parsedNums, target: parsedNums[0] ?? 0 },
        customNotes,
      });
    } else {
      addProblem({
        lcNumber: num,
        title: title.trim(),
        difficulty,
        topicId,
        patternId,
        tags,
        statement: statement.trim() || 'Custom LeetCode problem added to DSA Vault.',
        constraints: ['Custom constraints'],
        examples: [{ input: `nums = [${parsedNums.join(', ')}]`, output: 'See trace' }],
        identificationKeywords: tags,
        whyPatternFits: explanation.trim() || 'Pattern fits problem structure.',
        bruteForceApproach: 'Evaluate baseline approach.',
        optimizedApproach: explanation.trim() || 'Apply optimal pattern.',
        stepByStepAlgorithm: ['Initialize state', 'Iterate linearly', 'Return result'],
        javaCode,
        lineExplanations: {},
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        commonMistakes: ['Check boundary conditions'],
        dryRun: [`Input: [${parsedNums.join(', ')}]`],
        hints: ['Identify the core invariant first.'],
        visualizerId: 'custom',
        defaultInputLabel: `nums = [${parsedNums.join(', ')}]`,
        defaultInput: { nums: parsedNums, target: 6 },
        customNotes,
      });
    }
    setShowForm(false);
    setEditingProblem(null);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (difficultyFilter !== 'ALL' && p.difficulty !== difficultyFilter) return false;
      if (topicFilter !== 'ALL' && p.topicId !== topicFilter) return false;
      if (patternFilter !== 'ALL' && p.patternId !== patternFilter) return false;
      const st = getProblemProgress(p.id).status;
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (q) {
        const hay = `${p.lcNumber} lc ${p.lcNumber} ${p.title} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, difficultyFilter, topicFilter, patternFilter, statusFilter, searchQuery, getProblemProgress]);

  const grouped: { label: string; diff: Difficulty; items: ProblemItem[] }[] = [
    { label: 'Easy', diff: 'Easy', items: filtered.filter((p) => p.difficulty === 'Easy') },
    { label: 'Medium', diff: 'Medium', items: filtered.filter((p) => p.difficulty === 'Medium') },
    { label: 'Advanced (Hard)', diff: 'Hard', items: filtered.filter((p) => p.difficulty === 'Hard') },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Problems Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {problems.length} problems across DSA Vault • Click any problem to launch its Java line-by-line visualizer or Recall Mode.
          </p>
        </div>
        <button
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4" />
          Add Problem
        </button>
      </div>

      {/* Filters Bar */}
      <Card className="p-3 flex flex-wrap gap-2 items-center">
        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as 'ALL' | Difficulty)}
          aria-label="Filter by difficulty"
          className="px-2.5 py-1.5 rounded text-xs border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117]"
        >
          <option value="ALL">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Advanced (Hard)</option>
        </select>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          aria-label="Filter by topic"
          className="px-2.5 py-1.5 rounded text-xs border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117]"
        >
          <option value="ALL">All Topics</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>

        <select
          value={patternFilter}
          onChange={(e) => setPatternFilter(e.target.value)}
          aria-label="Filter by pattern"
          className="px-2.5 py-1.5 rounded text-xs border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117]"
        >
          <option value="ALL">All Patterns</option>
          {patterns.map((pat) => (
            <option key={pat.id} value={pat.id}>
              {pat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ProblemStatus)}
          aria-label="Filter by status"
          className="px-2.5 py-1.5 rounded text-xs border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117]"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(PROBLEM_STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>

        <span className="ml-auto text-xs font-mono text-slate-500">
          Showing {filtered.length} of {problems.length}
        </span>
      </Card>

      {/* Add / Edit Problem Form */}
      {showForm && (
        <Card className="p-5 border-blue-500/40">
          <form onSubmit={handleSaveProblem} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                {editingProblem ? `Edit LC ${editingProblem.lcNumber}` : 'Add New LeetCode Problem'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">LC Number</label>
                <input
                  type="number"
                  value={lcNumber}
                  onChange={(e) => setLcNumber(e.target.value)}
                  placeholder="268"
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-500 mb-1">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Missing Number"
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Advanced (Hard)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Topic</label>
                <select
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Pattern</label>
                <select
                  value={patternId}
                  onChange={(e) => setPatternId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                >
                  {patterns.map((pat) => (
                    <option key={pat.id} value={pat.id}>
                      {pat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">
                  Default Visualization Array
                </label>
                <input
                  value={defaultArrayText}
                  onChange={(e) => setDefaultArrayText(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Problem Statement</label>
              <textarea
                rows={2}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Java Solution</label>
                <textarea
                  rows={5}
                  value={javaCode}
                  onChange={(e) => setJavaCode(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs font-mono"
                />
              </div>
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Explanation / Approach
                  </label>
                  <textarea
                    rows={2}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Tags (comma-separated)</label>
                  <input
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-[#252b3b] bg-slate-50 dark:bg-[#0e1117] text-xs"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-1.5 rounded text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {editingProblem ? 'Update Problem' : 'Create Problem'}
            </button>
          </form>
        </Card>
      )}

      {/* Grouped Problem Tables */}
      {grouped.map((group) =>
        group.items.length === 0 ? null : (
          <div key={group.diff} className="space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {group.label}
              </h2>
              <span className="text-xs font-mono text-slate-500">({group.items.length})</span>
            </div>

            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#232836] bg-slate-50/70 dark:bg-[#0f1218] text-slate-500">
                      <th className="py-2.5 px-4 font-semibold w-20">ID</th>
                      <th className="py-2.5 px-3 font-semibold">Problem</th>
                      <th className="py-2.5 px-3 font-semibold hidden md:table-cell">Pattern</th>
                      <th className="py-2.5 px-3 font-semibold">Difficulty</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1f2431]">
                    {group.items.map((p) => {
                      const prog = getProblemProgress(p.id);
                      const pat = patterns.find((pt) => pt.id === p.patternId);
                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-slate-50 dark:hover:bg-[#161a24] transition-colors"
                        >
                          <td className="py-2.5 px-4 font-mono text-slate-500">LC {p.lcNumber}</td>
                          <td
                            onClick={() => onOpenProblem(p.id, 'learning')}
                            className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            {p.title}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 hidden md:table-cell">
                            {pat?.name ?? p.patternId}
                          </td>
                          <td className="py-2.5 px-3">
                            <DifficultyBadge difficulty={p.difficulty} />
                          </td>
                          <td className="py-2.5 px-3">
                            <ProblemStatusBadge status={prog.status} />
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => onOpenProblem(p.id, 'learning')}
                                title="Open Visualizer & Learning Mode"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium"
                              >
                                <Play className="w-3 h-3" />
                                Visualize
                              </button>
                              <button
                                onClick={() => onOpenProblem(p.id, 'recall')}
                                title="Practice in Recall Mode"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-[#252b3b] hover:bg-slate-100 dark:hover:bg-[#181c26] text-[11px]"
                              >
                                <Code2 className="w-3 h-3" />
                                Recall
                              </button>
                              <button
                                onClick={() => openEditForm(p)}
                                title="Edit problem"
                                className="p-1 rounded border border-slate-200 dark:border-[#252b3b] hover:bg-slate-100 dark:hover:bg-[#181c26]"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => deleteProblem(p.id)}
                                title="Delete problem"
                                className="p-1 rounded border border-rose-200 dark:border-rose-900/40 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )
      )}
    </div>
  );
};
