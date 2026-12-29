import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  StickyNote,
} from 'lucide-react';
import { useVault } from '../store/vaultStore';
import { generateProblemTrace } from '../visualizers';
import { parseNumberArray } from '../utils/dsaHelpers';
import { TraceCanvas } from '../components/TraceCanvas';
import { JavaCodeEditor } from '../components/JavaCodeEditor';
import { FullscreenVisualizerOverlay } from '../components/FullscreenVisualizerOverlay';
import { Card, DifficultyBadge, TopicStatusBadge } from '../components/StatusBadges';

interface CyclicSortModulePageProps {
  onOpenProblemWorkspace: (problemId: string, mode?: 'learning' | 'recall') => void;
}

type ModuleTab = 'questions' | 'visualizer' | 'notes' | 'revision';

type CyclicVisualizerModeId =
  | 'standard-1-to-n'
  | 'standard-0-to-n-1'
  | 'lc-268'
  | 'lc-448'
  | 'lc-442'
  | 'lc-645'
  | 'lc-41'
  | 'lc-287';

interface VisualizerModeConfig {
  id: CyclicVisualizerModeId;
  label: string;
  subtitle: string;
  defaultInput: number[];
  sampleOutput: string;
  timeComplexity: string;
  spaceComplexity: string;
  codeExplanation: string;
  javaCode: string;
  lineExplanations: Record<number, string>;
}

const STANDARD_1_TO_N_CODE = `class Solution {
    public void cyclicSort(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i] - 1;
            if (nums[i] >= 1 && nums[i] <= nums.length && nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
    }
}`;

const STANDARD_0_TO_N_MINUS_1_CODE = `class Solution {
    public void cyclicSortZeroBased(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i];
            if (nums[i] >= 0 && nums[i] < nums.length && nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
    }
}`;

const CYCLIC_QUESTION_IDS = ['lc-268', 'lc-448', 'lc-442', 'lc-287', 'lc-645', 'lc-41'];

const REVISION_QA: { q: string; a: string }[] = [
  {
    q: 'What is Cyclic Sort?',
    a: 'An in-place O(n) time, O(1) space algorithm that sorts arrays containing numbers in a known bounded range ([1..n] or [0..n-1]) by swapping each value directly to its canonical index.',
  },
  {
    q: 'When should we use Cyclic Sort?',
    a: 'Use it whenever the input contains integers in a tight range like [1..n] or [0..n], the array is mutable, and you need to find missing numbers, duplicates, or the first missing positive in O(n) time and O(1) space.',
  },
  {
    q: 'Why does correctIndex = nums[i] - 1 work for 1 to n?',
    a: 'Arrays are 0-indexed ([0..n-1]), while values are 1-indexed ([1..n]). Subtracting 1 maps value 1 -> index 0, value 2 -> index 1, ..., and value n -> index n - 1.',
  },
  {
    q: 'Why does correctIndex = nums[i] work for 0 to n-1?',
    a: 'Both the values ([0..n-1]) and array indices ([0..n-1]) start at 0, so every value v directly equals its home index v.',
  },
  {
    q: 'Why should we not increment i immediately after swapping?',
    a: 'Swapping places nums[i] into its correct position, but the element brought back from correctIndex into index i is uninspected and may still belong elsewhere. Only advance i when index i is settled or ignored.',
  },
  {
    q: 'How do we prevent infinite swapping when duplicates exist?',
    a: 'Compare nums[i] != nums[correctIndex] instead of i != correctIndex. If nums[correctIndex] already holds the exact same value, swapping would achieve nothing — so we skip and increment i.',
  },
  {
    q: 'How do we handle negative numbers and values greater than n?',
    a: 'Guard index access before swapping: only swap when nums[i] >= 1 && nums[i] <= nums.length (or < nums.length for 0-based). Any negative, zero, or > n value is ignored by incrementing i.',
  },
  {
    q: 'How do we identify missing numbers?',
    a: 'After Cyclic Sort completes, scan j from 0 to n - 1: any index where nums[j] != j + 1 (or nums[j] != j for 0-based) means the expected value (j + 1 or j) is missing.',
  },
  {
    q: 'How do we identify duplicate numbers?',
    a: 'After Cyclic Sort puts one copy of each value at its home index, any extra duplicate copy remains stranded at a mismatched index j (nums[j] != j + 1), so nums[j] is a duplicate.',
  },
  {
    q: 'When should we NOT use Cyclic Sort?',
    a: 'Do NOT use Cyclic Sort when the array is read-only/immutable (like LC 287), when values are arbitrary/unbounded without a [1..n] mapping, or when relative order of unrelated elements must be preserved.',
  },
];

const PATTERN_COMPARISON_ROWS = [
  {
    technique: 'Cyclic Sort',
    mutatesArray: 'Yes (in-place swaps)',
    rangeRequirement: 'Bounded [1..n] or [0..n-1]',
    timeSpace: 'O(n) time, O(1) space',
    bestUseCase: 'Sort bounded integers in-place before scanning',
  },
  {
    technique: 'Index Placement',
    mutatesArray: 'Yes (swaps or sign-flipping)',
    rangeRequirement: 'Bounded [1..n] or [0..n] (ignores out-of-range)',
    timeSpace: 'O(n) time, O(1) space',
    bestUseCase: 'Missing Number (LC 268), Disappeared/Duplicates (LC 448/442), First Missing Positive (LC 41)',
  },
  {
    technique: "Floyd's Cycle Detection",
    mutatesArray: 'No (read-only)',
    rangeRequirement: 'n + 1 values in [1..n] (index -> nums[index])',
    timeSpace: 'O(n) time, O(1) space',
    bestUseCase: 'LC 287 Find the Duplicate Number when modifying array is forbidden',
  },
  {
    technique: 'Binary Search (on Value Range)',
    mutatesArray: 'No (read-only)',
    rangeRequirement: 'Count <= mid monotonic across [1..n]',
    timeSpace: 'O(n log n) time, O(1) space',
    bestUseCase: 'Read-only duplicate check if pointer graph intuition is unavailable',
  },
];

export const CyclicSortModulePage: React.FC<CyclicSortModulePageProps> = ({
  onOpenProblemWorkspace,
}) => {
  const {
    problems,
    topics,
    patterns,
    getProblemProgress,
    setProblemStatus,
    logStudyAction,
    isImmersiveFullscreen,
    enterImmersiveFullscreen,
    exitImmersiveFullscreen,
  } = useVault();

  const cyclicTopic = topics.find((t) => t.id === 'cyclic-sort');
  const cyclicProblems = useMemo(
    () =>
      CYCLIC_QUESTION_IDS.map((id) => problems.find((p) => p.id === id)).filter(
        (p): p is NonNullable<typeof p> => Boolean(p)
      ),
    [problems]
  );

  const completedCount = cyclicProblems.filter((p) => {
    const st = getProblemProgress(p.id).status;
    return st === 'solved_independently' || st === 'mastered';
  }).length;
  const totalCount = cyclicProblems.length || 6;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const easyCount = cyclicProblems.filter((p) => p.difficulty === 'Easy').length;
  const mediumCount = cyclicProblems.filter((p) => p.difficulty === 'Medium').length;
  const hardCount = cyclicProblems.filter((p) => p.difficulty === 'Hard').length;

  const [activeTab, setActiveTab] = useState<ModuleTab>('questions');
  const [selectedMode, setSelectedMode] = useState<CyclicVisualizerModeId>('standard-1-to-n');
  const [customArrayText, setCustomArrayText] = useState('3, 1, 5, 4, 2');
  const [appliedNums, setAppliedNums] = useState<number[]>([3, 1, 5, 4, 2]);
  const [inputError, setInputError] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const activeFullscreen = isFullscreen && isImmersiveFullscreen;

  useEffect(() => {
    return () => {
      exitImmersiveFullscreen();
    };
  }, [exitImmersiveFullscreen]);

  const modeConfigs = useMemo<Record<CyclicVisualizerModeId, VisualizerModeConfig>>(() => {
    const byId = (id: string) => cyclicProblems.find((p) => p.id === id);
    const p268 = byId('lc-268');
    const p448 = byId('lc-448');
    const p442 = byId('lc-442');
    const p645 = byId('lc-645');
    const p41 = byId('lc-41');
    const p287 = byId('lc-287');

    return {
      'standard-1-to-n': {
        id: 'standard-1-to-n',
        label: '1. Standard Cyclic Sort (1 to n)',
        subtitle: 'correctIndex = nums[i] - 1',
        defaultInput: [3, 1, 5, 4, 2],
        sampleOutput: '[1, 2, 3, 4, 5]',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        codeExplanation:
          'Places each integer in [1..n] at index nums[i] - 1 via in-place swaps without advancing i after a swap.',
        javaCode: STANDARD_1_TO_N_CODE,
        lineExplanations: {
          3: 'Start pointer i at index 0.',
          5: 'Map 1-based value to 0-based home index nums[i] - 1.',
          7: 'Swap nums[i] to its home index; keep i stationary to inspect the swapped-in value.',
          11: 'Advance i when nums[i] is settled, duplicate, or out of range.',
          12: 'All elements placed in canonical order.',
        },
      },
      'standard-0-to-n-1': {
        id: 'standard-0-to-n-1',
        label: '2. Cyclic Sort (0 to n-1)',
        subtitle: 'correctIndex = nums[i]',
        defaultInput: [4, 0, 3, 1, 2],
        sampleOutput: '[0, 1, 2, 3, 4]',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        codeExplanation:
          'When values are 0-indexed [0..n-1], each value directly equals its target index (correctIndex = nums[i]).',
        javaCode: STANDARD_0_TO_N_MINUS_1_CODE,
        lineExplanations: {
          3: 'Initialize pointer i at 0.',
          5: 'For 0-based values, target index equals nums[i].',
          7: 'Swap nums[i] into index nums[i].',
          11: 'Advance i when nums[i] == i or duplicate/out-of-range.',
          12: 'All 0..n-1 values placed.',
        },
      },
      'lc-268': {
        id: 'lc-268',
        label: '3. Missing Number (LC 268)',
        subtitle: '0 to n • correctIndex = nums[i]',
        defaultInput: [3, 0, 1],
        sampleOutput: '2',
        timeComplexity: p268?.timeComplexity ?? 'O(n)',
        spaceComplexity: p268?.spaceComplexity ?? 'O(1)',
        codeExplanation: p268?.optimizedApproach ?? '',
        javaCode: p268?.javaCode ?? '',
        lineExplanations: p268?.lineExplanations ?? {},
      },
      'lc-448': {
        id: 'lc-448',
        label: 'Disappeared Numbers (LC 448)',
        subtitle: '1 to n • find all missing',
        defaultInput: [4, 3, 2, 7, 8, 2, 3, 1],
        sampleOutput: '[5, 6]',
        timeComplexity: p448?.timeComplexity ?? 'O(n)',
        spaceComplexity: p448?.spaceComplexity ?? 'O(1) auxiliary',
        codeExplanation: p448?.optimizedApproach ?? '',
        javaCode: p448?.javaCode ?? '',
        lineExplanations: p448?.lineExplanations ?? {},
      },
      'lc-442': {
        id: 'lc-442',
        label: '4. Duplicate Numbers (LC 442)',
        subtitle: '1 to n • find all duplicates',
        defaultInput: [4, 3, 2, 7, 8, 2, 3, 1],
        sampleOutput: '[2, 3]',
        timeComplexity: p442?.timeComplexity ?? 'O(n)',
        spaceComplexity: p442?.spaceComplexity ?? 'O(1) auxiliary',
        codeExplanation: p442?.optimizedApproach ?? '',
        javaCode: p442?.javaCode ?? '',
        lineExplanations: p442?.lineExplanations ?? {},
      },
      'lc-645': {
        id: 'lc-645',
        label: '5. Set Mismatch (LC 645)',
        subtitle: '1 to n • [duplicate, missing]',
        defaultInput: [1, 2, 2, 4],
        sampleOutput: '[2, 3]',
        timeComplexity: p645?.timeComplexity ?? 'O(n)',
        spaceComplexity: p645?.spaceComplexity ?? 'O(1)',
        codeExplanation: p645?.optimizedApproach ?? '',
        javaCode: p645?.javaCode ?? '',
        lineExplanations: p645?.lineExplanations ?? {},
      },
      'lc-41': {
        id: 'lc-41',
        label: '6. First Missing Positive (LC 41)',
        subtitle: 'Ignore <= 0 & > n',
        defaultInput: [3, 4, -1, 1],
        sampleOutput: '2',
        timeComplexity: p41?.timeComplexity ?? 'O(n)',
        spaceComplexity: p41?.spaceComplexity ?? 'O(1)',
        codeExplanation: p41?.optimizedApproach ?? '',
        javaCode: p41?.javaCode ?? '',
        lineExplanations: p41?.lineExplanations ?? {},
      },
      'lc-287': {
        id: 'lc-287',
        label: "7. Floyd's Cycle Detection (LC 287)",
        subtitle: 'Read-only • Phase 1 & Phase 2',
        defaultInput: [1, 3, 4, 2, 2],
        sampleOutput: '2',
        timeComplexity: p287?.timeComplexity ?? 'O(n)',
        spaceComplexity: p287?.spaceComplexity ?? 'O(1)',
        codeExplanation: p287?.optimizedApproach ?? '',
        javaCode: p287?.javaCode ?? '',
        lineExplanations: p287?.lineExplanations ?? {},
      },
    };
  }, [cyclicProblems]);

  const activeMode = modeConfigs[selectedMode];

  const handleSelectMode = (modeId: CyclicVisualizerModeId) => {
    const cfg = modeConfigs[modeId];
    setSelectedMode(modeId);
    setCustomArrayText(cfg.defaultInput.join(', '));
    setAppliedNums(cfg.defaultInput);
    setInputError(null);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleApplyCustomArray = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseNumberArray(customArrayText);
    if (!parsed || parsed.length === 0) {
      setInputError('Enter valid comma-separated integers, e.g. 3, 1, 5, 4, 2');
      return;
    }
    if (selectedMode === 'lc-287' && parsed.length < 2) {
      setInputError('LC 287 requires at least 2 elements (n + 1 values in [1..n]).');
      return;
    }
    setInputError(null);
    setAppliedNums(parsed);
    setStepIdx(0);
    setIsPlaying(false);
    logStudyAction(1);
  };

  const traceSteps = useMemo(
    () => generateProblemTrace(selectedMode, { nums: appliedNums }),
    [selectedMode, appliedNums]
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, traceSteps.length - 1));
  const currentStep = traceSteps[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        const next = prev + 1;
        if (next >= traceSteps.length - 1) {
          setIsPlaying(false);
          return traceSteps.length - 1;
        }
        return next;
      });
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, traceSteps.length, speedMs]);

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeMode.javaCode).catch(() => {});
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const activeLineNote =
    activeMode.lineExplanations[currentStep.line] || currentStep.whatHappens;

  return (
    <div className="space-y-5">
      {/* Module Header & Progress Overview */}
      <div className={activeFullscreen ? 'hidden' : 'space-y-5'}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#1e2330]">
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-mono text-zinc-500">Phase {cyclicTopic?.order ?? 9}</span>
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Cyclic Sort & Index Placement
              </h1>
              <TopicStatusBadge
                status={completedCount === totalCount ? 'completed' : 'in_progress'}
                note={completedCount === totalCount ? 'Completed (6/6)' : `In Progress (${completedCount}/${totalCount})`}
              />
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Learn how to place elements at their correct indices using in-place swapping, identify missing and duplicate numbers, and understand related cycle detection techniques.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs shrink-0">
            <div className="px-3 py-2 rounded-md border border-zinc-200 dark:border-[#202634] bg-white dark:bg-[#131720] space-y-1 min-w-[190px]">
              <div className="flex items-center justify-between">
                <span className="text-zinc-500">Module Progress</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {completedCount}/{totalCount} ({progressPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-[#1f2636] overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-[11px] font-mono text-zinc-500 pt-0.5">
                Easy {easyCount} • Medium {mediumCount} • Hard {hardCount}
              </div>
            </div>
          </div>
        </div>

        {/* Module Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-zinc-200 dark:border-[#1e2330] pb-2.5">
          {(
            [
              { id: 'questions', label: 'Module Questions (6/6)', icon: Layers },
              { id: 'visualizer', label: 'Interactive Visualizer & Java', icon: Play },
              { id: 'notes', label: 'Concise Question Notes', icon: StickyNote },
              { id: 'revision', label: 'Pattern Revision Guide', icon: BookOpen },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'bg-zinc-900 dark:bg-blue-600/20 text-white dark:text-blue-300 border border-transparent dark:border-blue-500/40'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-zinc-200/80 dark:border-[#202634]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: MODULE OVERVIEW & 6 QUESTIONS */}
        {activeTab === 'questions' && (
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-[#202634] bg-zinc-50 dark:bg-[#10141c] text-zinc-500">
                      <th className="py-2.5 px-4 font-semibold w-12">Done</th>
                      <th className="py-2.5 px-3 font-semibold w-20">ID</th>
                      <th className="py-2.5 px-3 font-semibold">Problem</th>
                      <th className="py-2.5 px-3 font-semibold hidden md:table-cell">Pattern</th>
                      <th className="py-2.5 px-3 font-semibold">Difficulty</th>
                      <th className="py-2.5 px-3 font-semibold hidden sm:table-cell">Complexity</th>
                      <th className="py-2.5 px-4 font-semibold text-right">Workspace</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-[#1d222e]">
                    {cyclicProblems.map((p) => {
                      const prog = getProblemProgress(p.id);
                      const isDone =
                        prog.status === 'solved_independently' || prog.status === 'mastered';
                      const pat = patterns.find((pt) => pt.id === p.patternId);
                      const isFloyd = p.id === 'lc-287';

                      return (
                        <tr
                          key={p.id}
                          className="hover:bg-zinc-50/80 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-3 px-4">
                            <button
                              onClick={() =>
                                setProblemStatus(
                                  p.id,
                                  isDone ? 'needs_revision' : 'solved_independently'
                                )
                              }
                              title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                              className="text-emerald-600 dark:text-emerald-400 hover:opacity-80"
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <Circle className="w-4 h-4 text-zinc-400" />
                              )}
                            </button>
                          </td>
                          <td className="py-3 px-3 font-mono text-zinc-500">LC {p.lcNumber}</td>
                          <td className="py-3 px-3 font-medium text-zinc-900 dark:text-zinc-100">
                            {p.title}
                          </td>
                          <td className="py-3 px-3 hidden md:table-cell">
                            <span
                              className={
                                isFloyd
                                  ? 'text-amber-600 dark:text-amber-400 font-medium'
                                  : 'text-zinc-600 dark:text-zinc-400'
                              }
                            >
                              {pat?.name ?? p.patternId}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <DifficultyBadge difficulty={p.difficulty} />
                          </td>
                          <td className="py-3 px-3 font-mono text-zinc-500 hidden sm:table-cell">
                            {p.timeComplexity} • {p.spaceComplexity.split(' ')[0]}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  handleSelectMode(p.id as CyclicVisualizerModeId);
                                  setActiveTab('visualizer');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium"
                              >
                                <Play className="w-3 h-3" />
                                Visualize
                              </button>
                              <button
                                onClick={() => onOpenProblemWorkspace(p.id, 'recall')}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-[11px]"
                              >
                                <Code2 className="w-3 h-3" />
                                Recall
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
        )}

        {/* TAB 2: SIDE-BY-SIDE INTERACTIVE VISUALIZER & JAVA CODE WORKSPACE */}
        {activeTab === 'visualizer' && (
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {(Object.values(modeConfigs) as VisualizerModeConfig[]).map((m) => {
                const active = m.id === selectedMode;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleSelectMode(m.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-[#131720] border-zinc-200 dark:border-[#202634] text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-600'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Desktop Side-by-Side (60% Visualizer / 40% Java IDE), Stacked on Mobile */}
            <div className="flex flex-col lg:flex-row gap-5 items-stretch">
              {/* LEFT: Array Visualization + Custom Input + Controls */}
              <div className="flex-1 min-w-0 space-y-4">
                {/* Controls + Custom Input */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-[#1e2330]">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx((p) => Math.max(0, p - 1));
                      }}
                      disabled={safeIdx === 0}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40"
                    >
                      <SkipBack className="w-3.5 h-3.5" />
                      Previous
                    </button>
                    <button
                      onClick={() => {
                        if (safeIdx >= traceSteps.length - 1) setStepIdx(0);
                        setIsPlaying((p) => !p);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <button
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx((p) => Math.min(traceSteps.length - 1, p + 1));
                      }}
                      disabled={safeIdx >= traceSteps.length - 1}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40"
                    >
                      Next
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(0);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                    <span className="ml-2 text-xs font-mono text-zinc-500">
                      Step {safeIdx + 1} / {traceSteps.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={speedMs}
                      onChange={(e) => setSpeedMs(Number(e.target.value))}
                      aria-label="Animation speed"
                      className="px-2 py-1 rounded text-xs border border-zinc-200 dark:border-[#242a38] bg-white dark:bg-[#131720]"
                    >
                      <option value={1400}>0.5x</option>
                      <option value={750}>1x</option>
                      <option value={420}>1.5x</option>
                      <option value={220}>2x</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setIsFullscreen(true);
                        enterImmersiveFullscreen();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Full Screen
                    </button>
                  </div>
                </div>

                {/* Custom Array Input Row */}
                <form onSubmit={handleApplyCustomArray} className="flex flex-wrap items-center gap-2">
                  <input
                    value={customArrayText}
                    onChange={(e) => setCustomArrayText(e.target.value)}
                    placeholder="Custom array e.g. 3, 1, 5, 4, 2"
                    aria-label="Custom array input"
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-md border border-zinc-200 dark:border-[#222733] bg-white dark:bg-[#131720] text-xs font-mono"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                  >
                    Simulate Input
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMode(selectedMode)}
                    className="px-2.5 py-1.5 rounded-md text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    Restore Default
                  </button>
                </form>
                {inputError && <p className="text-xs text-rose-500">{inputError}</p>}

                {/* Live Algorithm Trace Canvas */}
                <TraceCanvas step={currentStep} hideVariables />
              </div>

              {/* RIGHT: Java Code Workspace */}
              <div className="w-full lg:w-[42%] lg:shrink-0 space-y-3">
                <div className="rounded-md border border-zinc-200 dark:border-[#202634] bg-white dark:bg-[#131720] overflow-hidden">
                  <div className="h-9 px-3 flex items-center justify-between border-b border-zinc-200 dark:border-[#202634] bg-zinc-50 dark:bg-[#10141c]">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                        Solution.java
                      </span>
                      <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                        Line {currentStep.line}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-white/[0.06]"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy Java
                        </>
                      )}
                    </button>
                  </div>

                  <JavaCodeEditor
                    code={activeMode.javaCode}
                    activeLine={currentStep.line}
                    readOnly
                    borderless
                    height="360px"
                  />
                </div>

                {/* Variables, Complexity & Line Explanation */}
                <div className="space-y-3 px-1">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono">
                    {Object.entries(currentStep.variables).map(([k, v]) => (
                      <div key={k}>
                        <span className="text-zinc-500">{k}=</span>
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {v === null ? 'null' : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-zinc-200/80 dark:border-[#1e2330] space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        Line {currentStep.line}:{' '}
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-300">{activeLineNote}</span>
                    </div>
                    <div className="text-zinc-500 dark:text-zinc-400">
                      <strong className="text-zinc-700 dark:text-zinc-300">Summary: </strong>
                      {activeMode.codeExplanation}
                    </div>
                    <div className="flex flex-wrap gap-4 font-mono text-[11px] text-zinc-500 pt-1">
                      <span>Time: {activeMode.timeComplexity}</span>
                      <span>Space: {activeMode.spaceComplexity}</span>
                      <span>
                        Test Case: [{activeMode.defaultInput.join(', ')}] → {activeMode.sampleOutput}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CONCISE 5-PART REVISION NOTES FOR ALL 6 QUESTIONS */}
        {activeTab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {cyclicProblems.map((p) => {
              const pat = patterns.find((pt) => pt.id === p.patternId);
              return (
                <Card key={p.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-200/80 dark:border-[#1e2330]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-zinc-400">LC {p.lcNumber}</span>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {p.title}
                      </h3>
                    </div>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        1. Problem:{' '}
                      </span>
                      <span className="text-zinc-600 dark:text-zinc-400">{p.statement}</span>
                    </div>

                    <div>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        2. Pattern:{' '}
                      </span>
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        {pat?.name ?? p.patternId}
                      </span>
                    </div>

                    <div>
                      <div className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                        3. Logic:
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-zinc-600 dark:text-zinc-400">
                        {p.stepByStepAlgorithm.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-6 pt-1 font-mono">
                      <div>
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          4. Time Complexity:{' '}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {p.timeComplexity}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                          5. Space Complexity:{' '}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {p.spaceComplexity}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* TAB 4: DEDICATED PATTERN REVISION GUIDE */}
        {activeTab === 'revision' && (
          <div className="space-y-6">
            <div className="border-l-2 border-amber-500 pl-4 py-1 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              <strong className="text-amber-600 dark:text-amber-400">Important Distinction: </strong>
              <strong>LC 287 (Find the Duplicate Number)</strong> uses{' '}
              <strong>Floyd's Cycle Detection (Fast & Slow Pointers)</strong>, NOT standard Cyclic Sort, because the problem explicitly forbids modifying the input array.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {REVISION_QA.map((item, idx) => (
                <Card key={idx} className="p-4 space-y-1.5">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {idx + 1}. {item.q}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.a}
                  </p>
                </Card>
              ))}
            </div>

            <Card className="p-4 space-y-3">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Cyclic Sort vs Index Placement vs Floyd's Cycle Detection vs Binary Search
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-[#202634] text-zinc-500">
                      <th className="py-2 pr-4 font-semibold">Technique</th>
                      <th className="py-2 pr-4 font-semibold">Mutates Array?</th>
                      <th className="py-2 pr-4 font-semibold">Range / Condition</th>
                      <th className="py-2 pr-4 font-semibold">Complexity</th>
                      <th className="py-2 font-semibold">Best Used For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-[#1d222e]">
                    {PATTERN_COMPARISON_ROWS.map((row) => (
                      <tr key={row.technique}>
                        <td className="py-2.5 pr-4 font-semibold text-zinc-900 dark:text-zinc-100">
                          {row.technique}
                        </td>
                        <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400">
                          {row.mutatesArray}
                        </td>
                        <td className="py-2.5 pr-4 text-zinc-600 dark:text-zinc-400">
                          {row.rangeRequirement}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-zinc-700 dark:text-zinc-300">
                          {row.timeSpace}
                        </td>
                        <td className="py-2.5 text-zinc-600 dark:text-zinc-400">
                          {row.bestUseCase}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Full Screen Split-Screen Mode */}
      {activeFullscreen && (
        <FullscreenVisualizerOverlay
          title={activeMode.label}
          subtitle={activeMode.subtitle}
          javaCode={activeMode.javaCode}
          step={currentStep}
          stepIdx={safeIdx}
          totalSteps={traceSteps.length}
          isPlaying={isPlaying}
          speedMs={speedMs}
          lineExplanation={activeLineNote}
          onPrev={() => {
            setIsPlaying(false);
            setStepIdx((p) => Math.max(0, p - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStepIdx((p) => Math.min(traceSteps.length - 1, p + 1));
          }}
          onTogglePlay={() => {
            if (safeIdx >= traceSteps.length - 1) setStepIdx(0);
            setIsPlaying((p) => !p);
          }}
          onReset={() => {
            setIsPlaying(false);
            setStepIdx(0);
          }}
          onSpeedChange={setSpeedMs}
          onClose={() => {
            setIsFullscreen(false);
            exitImmersiveFullscreen();
          }}
        />
      )}
    </div>
  );
};
