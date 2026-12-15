import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Eye,
  EyeOff,
  FastForward,
  HelpCircle,
  Lightbulb,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { ProblemItem, ProblemStatus, RevisionIntervalDays } from '../types/dsa';
import { useVault } from '../store/vaultStore';
import { generateProblemTrace } from '../visualizers';
import {
  analyzeJavaRecall,
  parseCharArray,
  parseNumberArray,
  type RecallAnalysisResult,
} from '../utils/dsaHelpers';
import { JavaCodeEditor } from './JavaCodeEditor';
import { TraceCanvas } from './TraceCanvas';
import { FullscreenVisualizerOverlay } from './FullscreenVisualizerOverlay';
import { Card, DifficultyBadge, PROBLEM_STATUS_LABELS } from './StatusBadges';

interface VisualizerWorkspaceProps {
  problem: ProblemItem;
  initialMode?: 'learning' | 'recall';
  blindMode?: boolean;
  onBack: () => void;
}

function getDefaultDraft(problem: ProblemItem): string {
  const sigLine =
    problem.javaCode.split('\n').find((l) => l.includes('public ')) ?? '    public void solve() {';
  return `class Solution {\n${sigLine}\n        // Write your Java solution from memory\n        \n    }\n}`;
}

export const VisualizerWorkspace: React.FC<VisualizerWorkspaceProps> = ({
  problem,
  initialMode = 'learning',
  blindMode = false,
  onBack,
}) => {
  const {
    patterns,
    getProblemProgress,
    setProblemStatus,
    saveRecallDraft,
    saveProblemNotes,
    recordRevisionOutcome,
    updateLastStudied,
    logStudyAction,
    isImmersiveFullscreen,
    enterImmersiveFullscreen,
    exitImmersiveFullscreen,
  } = useVault();

  const progress = getProblemProgress(problem.id);
  const pattern = patterns.find((p) => p.id === problem.patternId);

  const [activeTab, setActiveTab] = useState<'visualizer' | 'concept' | 'recall'>(
    initialMode === 'recall' ? 'recall' : 'visualizer'
  );

  // Clean workspace UI toggles (default collapsed to keep visualization spacious)
  const [showProblemDetails, setShowProblemDetails] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showCodePanel, setShowCodePanel] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const activeFullscreen = isFullscreen && isImmersiveFullscreen;

  useEffect(() => {
    return () => {
      exitImmersiveFullscreen();
    };
  }, [exitImmersiveFullscreen]);
  const [mobilePane, setMobilePane] = useState<'visual' | 'code'>('visual');
  const [codeWidthPct, setCodeWidthPct] = useState(37); // ~63% visual / ~37% IDE
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isResizingRef = useRef(false);

  // Custom input state
  const [customInput, setCustomInput] = useState<Record<string, unknown>>(problem.defaultInput);
  const [numsText, setNumsText] = useState<string>(() =>
    Array.isArray(problem.defaultInput.nums) ? (problem.defaultInput.nums as number[]).join(', ') : ''
  );
  const [nums1Text, setNums1Text] = useState<string>(() =>
    Array.isArray(problem.defaultInput.nums1) ? (problem.defaultInput.nums1 as number[]).join(', ') : ''
  );
  const [nums2Text, setNums2Text] = useState<string>(() =>
    Array.isArray(problem.defaultInput.nums2) ? (problem.defaultInput.nums2 as number[]).join(', ') : ''
  );
  const [charsText, setCharsText] = useState<string>(() =>
    Array.isArray(problem.defaultInput.chars) ? (problem.defaultInput.chars as string[]).join(', ') : ''
  );
  const [strText, setStrText] = useState<string>(() =>
    typeof problem.defaultInput.text === 'string' ? problem.defaultInput.text : ''
  );
  const [targetVal, setTargetVal] = useState<string>(() =>
    typeof problem.defaultInput.target === 'number'
      ? String(problem.defaultInput.target)
      : typeof problem.defaultInput.val === 'number'
        ? String(problem.defaultInput.val)
        : typeof problem.defaultInput.cyclePos === 'number'
          ? String(problem.defaultInput.cyclePos)
          : ''
  );
  const [inputError, setInputError] = useState<string | null>(null);

  // Playback state
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);

  // Recall & Notes state
  const [recallCode, setRecallCode] = useState<string>(
    progress.recallDraftCode || getDefaultDraft(problem)
  );
  const [revealedHintsCount, setRevealedHintsCount] = useState(0);
  const [showReferenceInRecall, setShowReferenceInRecall] = useState(false);
  const [analysis, setAnalysis] = useState<RecallAnalysisResult | null>(null);
  const [revealPatternInBlind, setRevealPatternInBlind] = useState(!blindMode);
  const [notesText, setNotesText] = useState(progress.customNotes);
  const [notesSavedToast, setNotesSavedToast] = useState(false);

  useEffect(() => {
    updateLastStudied({
      topicId: problem.topicId,
      problemId: problem.id,
      mode: activeTab === 'recall' ? 'recall' : 'learning',
    });
  }, [problem.id, problem.topicId, activeTab, updateLastStudied]);

  // Drag-resize handler for desktop IDE code panel
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const rightPx = rect.right - e.clientX;
      const pct = Math.max(26, Math.min(52, (rightPx / rect.width) * 100));
      setCodeWidthPct(Math.round(pct));
    };
    const handleMouseUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const traceSteps = useMemo(
    () => generateProblemTrace(problem.id, customInput),
    [problem.id, customInput]
  );

  const safeStepIdx = Math.min(stepIdx, Math.max(0, traceSteps.length - 1));
  const currentStep = traceSteps[safeStepIdx];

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

  const handleApplyCustomInput = () => {
    setInputError(null);
    const next: Record<string, unknown> = {};

    if ('text' in problem.defaultInput) {
      if (!strText.trim()) {
        setInputError('Please enter a non-empty string.');
        return;
      }
      next.text = strText;
    } else if ('chars' in problem.defaultInput) {
      const parsed = parseCharArray(charsText);
      if (parsed.length === 0) {
        setInputError('Enter comma-separated characters, e.g., h, e, l, l, o');
        return;
      }
      next.chars = parsed;
    } else if ('nums1' in problem.defaultInput) {
      const n1 = parseNumberArray(nums1Text);
      const n2 = parseNumberArray(nums2Text);
      if (!n1 || !n2) {
        setInputError('Enter valid comma-separated numbers for both arrays.');
        return;
      }
      next.nums1 = n1;
      next.nums2 = n2;
    } else {
      const parsed = parseNumberArray(numsText);
      if (!parsed || parsed.length === 0) {
        setInputError('Enter valid comma-separated integers, e.g., 2, 7, 11, 15');
        return;
      }
      next.nums = parsed;
      if ('target' in problem.defaultInput) {
        const t = Number(targetVal);
        if (Number.isNaN(t)) {
          setInputError('Target / limit must be a valid integer.');
          return;
        }
        next.target = t;
      }
      if ('val' in problem.defaultInput) {
        const v = Number(targetVal);
        if (Number.isNaN(v)) {
          setInputError('Value must be a valid integer.');
          return;
        }
        next.val = v;
      }
      if ('cyclePos' in problem.defaultInput) {
        const c = Number(targetVal);
        if (Number.isNaN(c)) {
          setInputError('Cycle index must be an integer (-1 for no cycle).');
          return;
        }
        next.cyclePos = c;
      }
    }

    setCustomInput(next);
    setStepIdx(0);
    setIsPlaying(false);
    setShowCustomInput(false);
    logStudyAction(1);
  };

  const handleResetInput = () => {
    setCustomInput(problem.defaultInput);
    setNumsText(
      Array.isArray(problem.defaultInput.nums) ? (problem.defaultInput.nums as number[]).join(', ') : ''
    );
    setNums1Text(
      Array.isArray(problem.defaultInput.nums1) ? (problem.defaultInput.nums1 as number[]).join(', ') : ''
    );
    setNums2Text(
      Array.isArray(problem.defaultInput.nums2) ? (problem.defaultInput.nums2 as number[]).join(', ') : ''
    );
    setCharsText(
      Array.isArray(problem.defaultInput.chars) ? (problem.defaultInput.chars as string[]).join(', ') : ''
    );
    setStrText(typeof problem.defaultInput.text === 'string' ? problem.defaultInput.text : '');
    setTargetVal(
      typeof problem.defaultInput.target === 'number'
        ? String(problem.defaultInput.target)
        : typeof problem.defaultInput.val === 'number'
          ? String(problem.defaultInput.val)
          : typeof problem.defaultInput.cyclePos === 'number'
            ? String(problem.defaultInput.cyclePos)
            : ''
    );
    setInputError(null);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleRunRecallCheck = () => {
    saveRecallDraft(problem.id, recallCode);
    const res = analyzeJavaRecall(recallCode, problem);
    setAnalysis(res);
    logStudyAction(1);
  };

  const handleCompleteIndependentRecall = (intervalDays: RevisionIntervalDays = 7) => {
    const usedHint = revealedHintsCount > 0 || showReferenceInRecall;
    recordRevisionOutcome(
      problem.id,
      usedHint ? 'needed_hint' : 'independent',
      usedHint ? 3 : 4,
      intervalDays,
      usedHint
    );
  };

  const activeLineExplanation =
    problem.lineExplanations[currentStep.line] || currentStep.whatHappens;

  const javaLineCount = problem.javaCode.split('\n').length;
  const editorHeight = `${Math.min(460, Math.max(260, javaLineCount * 22 + 28))}px`;

  return (
    <div>
      <div className={activeFullscreen ? 'hidden' : 'space-y-4'}>
      {/* Compact Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-[#1e2330]">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-zinc-400">LC {problem.lcNumber}</span>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 truncate">
                {problem.title}
              </h1>
              <DifficultyBadge difficulty={problem.difficulty} />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {revealPatternInBlind && pattern ? (
                <span className="text-blue-600 dark:text-blue-400 font-medium">
                  {pattern.name}
                </span>
              ) : (
                <button
                  onClick={() => setRevealPatternInBlind(true)}
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline"
                >
                  <Eye className="w-3 h-3" /> Blind Mode (Reveal pattern)
                </button>
              )}
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span className="font-mono text-[11px]">
                {problem.timeComplexity} / {problem.spaceComplexity}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <button
                onClick={() => setShowProblemDetails((s) => !s)}
                className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
              >
                {showProblemDetails ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Hide Problem
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    Show Problem
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={progress.status}
            onChange={(e) => setProblemStatus(problem.id, e.target.value as ProblemStatus)}
            aria-label="Completion Status"
            className="px-2.5 py-1 rounded-md text-xs border border-zinc-200 dark:border-[#222733] bg-white dark:bg-[#131720] text-zinc-700 dark:text-zinc-200 focus:outline-none focus:border-blue-500"
          >
            {Object.entries(PROBLEM_STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-md border border-zinc-200 dark:border-[#222733] bg-zinc-100/80 dark:bg-[#131720] p-0.5">
            <button
              onClick={() => setActiveTab('visualizer')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'visualizer'
                  ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Play className="w-3 h-3" />
              Visualizer
            </button>
            <button
              onClick={() => setActiveTab('concept')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'concept'
                  ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              Notes & Dry Run
            </button>
            <button
              onClick={() => setActiveTab('recall')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                activeTab === 'recall'
                  ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Code2 className="w-3 h-3" />
              Recall Mode
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Problem Details Drawer (Collapsed by default) */}
      {showProblemDetails && (
        <div className="p-4 rounded-lg bg-zinc-50 dark:bg-[#12161f] border border-zinc-200 dark:border-[#202634] space-y-3">
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-4xl">
            {problem.statement}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {problem.examples.slice(0, 2).map((ex, i) => (
              <div
                key={i}
                className="text-xs font-mono text-zinc-600 dark:text-zinc-400 bg-white dark:bg-[#0d1017] px-3 py-2 rounded border border-zinc-200/80 dark:border-[#202634]"
              >
                <div>
                  <span className="text-zinc-400">Input:</span> {ex.input}
                </div>
                <div className="text-emerald-600 dark:text-emerald-400">
                  <span className="text-zinc-400">Output:</span> {ex.output}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: SPACIOUS TWO-COLUMN LEARNING WORKSPACE */}
      {activeTab === 'visualizer' && (
        <div className="space-y-3">
          {/* Mobile Pane Switcher (Visualization vs Code) */}
          <div className="flex md:hidden items-center justify-between gap-2 pb-1">
            <div className="inline-flex w-full rounded-md border border-zinc-200 dark:border-[#222733] bg-zinc-100 dark:bg-[#131720] p-0.5">
              <button
                onClick={() => setMobilePane('visual')}
                className={`flex-1 py-1.5 rounded text-xs font-medium ${
                  mobilePane === 'visual'
                    ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500'
                }`}
              >
                Visualization
              </button>
              <button
                onClick={() => setMobilePane('code')}
                className={`flex-1 py-1.5 rounded text-xs font-medium ${
                  mobilePane === 'code'
                    ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100'
                    : 'text-zinc-500'
                }`}
              >
                Java Code (Line {currentStep.line})
              </button>
            </div>
          </div>

          <div
            ref={splitContainerRef}
            className="flex flex-col lg:flex-row items-stretch gap-5 min-w-0"
          >
            {/* LEFT / MAIN VISUALIZATION AREA (~65% on desktop, 100% if code collapsed) */}
            <div
              className={`min-w-0 flex-1 space-y-5 ${
                mobilePane === 'code' ? 'hidden md:block' : 'block'
              }`}
            >
              {/* Clean Playback Controls Bar (No permanent slider) */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-zinc-200/80 dark:border-[#1e2330]">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={safeStepIdx === 0}
                    title="Previous Step"
                    aria-label="Previous Step"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40 text-zinc-700 dark:text-zinc-200 transition-colors"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  <button
                    onClick={() => {
                      if (safeStepIdx >= traceSteps.length - 1) setStepIdx(0);
                      setIsPlaying((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>

                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => Math.min(traceSteps.length - 1, prev + 1));
                    }}
                    disabled={safeStepIdx >= traceSteps.length - 1}
                    title="Next Step"
                    aria-label="Next Step"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40 text-zinc-700 dark:text-zinc-200 transition-colors"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(0);
                    }}
                    title="Reset"
                    aria-label="Reset"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>

                  <span className="ml-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                    Step {safeStepIdx + 1} / {traceSteps.length}
                  </span>
                </div>

                {/* Secondary Controls — Quiet Toggles */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setShowCustomInput((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                      showCustomInput
                        ? 'bg-zinc-200 dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    Input
                  </button>

                  <button
                    onClick={() => setShowTimeline((v) => !v)}
                    className={`px-2 py-1 rounded text-xs transition-colors ${
                      showTimeline
                        ? 'bg-zinc-200 dark:bg-white/[0.08] text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    Timeline
                  </button>

                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx(traceSteps.length - 1);
                    }}
                    title="Jump to final step"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.04]"
                  >
                    <FastForward className="w-3 h-3" />
                    End
                  </button>

                  <select
                    value={speedMs}
                    onChange={(e) => setSpeedMs(Number(e.target.value))}
                    aria-label="Playback speed"
                    className="px-1.5 py-1 rounded text-xs bg-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 focus:outline-none"
                  >
                    <option value={1400}>0.5x</option>
                    <option value={750}>1x</option>
                    <option value={420}>1.5x</option>
                    <option value={220}>2x</option>
                  </select>

                  {!showCodePanel && (
                    <button
                      onClick={() => setShowCodePanel(true)}
                      className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-zinc-100 dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.1]"
                    >
                      <PanelRightOpen className="w-3.5 h-3.5" />
                      Show Code
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setIsFullscreen(true);
                      enterImmersiveFullscreen();
                    }}
                    title="Full Screen Visualization Mode"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Full Screen</span>
                  </button>
                </div>
              </div>

              {/* Optional Expandable Timeline Scrubber (hidden by default) */}
              {showTimeline && (
                <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-zinc-100/70 dark:bg-[#131720] border border-zinc-200 dark:border-[#202634]">
                  <span className="text-[11px] font-mono text-zinc-500">Jump</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, traceSteps.length - 1)}
                    value={safeStepIdx}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setStepIdx(Number(e.target.value));
                    }}
                    aria-label="Step timeline"
                    className="flex-1 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-zinc-500">
                    {safeStepIdx + 1}/{traceSteps.length}
                  </span>
                </div>
              )}

              {/* Optional Expandable Custom Input Panel (hidden by default) */}
              {showCustomInput && (
                <div className="p-3.5 rounded-md bg-zinc-50 dark:bg-[#131720] border border-zinc-200 dark:border-[#202634] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      Custom Input
                    </span>
                    <button
                      onClick={handleResetInput}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Restore default
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 items-end">
                    {'text' in problem.defaultInput ? (
                      <div className="flex-1 w-full">
                        <label className="block text-[11px] text-zinc-500 mb-1">Input String s</label>
                        <input
                          value={strText}
                          onChange={(e) => setStrText(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                        />
                      </div>
                    ) : 'chars' in problem.defaultInput ? (
                      <div className="flex-1 w-full">
                        <label className="block text-[11px] text-zinc-500 mb-1">
                          Characters (comma-separated)
                        </label>
                        <input
                          value={charsText}
                          onChange={(e) => setCharsText(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                        />
                      </div>
                    ) : 'nums1' in problem.defaultInput ? (
                      <>
                        <div className="flex-1 w-full">
                          <label className="block text-[11px] text-zinc-500 mb-1">nums1</label>
                          <input
                            value={nums1Text}
                            onChange={(e) => setNums1Text(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                          />
                        </div>
                        <div className="flex-1 w-full">
                          <label className="block text-[11px] text-zinc-500 mb-1">nums2</label>
                          <input
                            value={nums2Text}
                            onChange={(e) => setNums2Text(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex-1 w-full">
                          <label className="block text-[11px] text-zinc-500 mb-1">
                            Array (comma-separated)
                          </label>
                          <input
                            value={numsText}
                            onChange={(e) => setNumsText(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                          />
                        </div>
                        {('target' in problem.defaultInput ||
                          'val' in problem.defaultInput ||
                          'cyclePos' in problem.defaultInput) && (
                          <div className="w-full sm:w-36">
                            <label className="block text-[11px] text-zinc-500 mb-1">
                              {'val' in problem.defaultInput
                                ? 'val'
                                : 'cyclePos' in problem.defaultInput
                                  ? 'cyclePos'
                                  : problem.id === 'lc-881'
                                    ? 'limit'
                                    : 'target'}
                            </label>
                            <input
                              value={targetVal}
                              onChange={(e) => setTargetVal(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-white dark:bg-[#0d1017] text-xs font-mono"
                            />
                          </div>
                        )}
                      </>
                    )}

                    <button
                      onClick={handleApplyCustomInput}
                      className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shrink-0"
                    >
                      Apply
                    </button>
                  </div>
                  {inputError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{inputError}</p>
                  )}
                </div>
              )}

              {/* Primary Visualization Canvas */}
              <TraceCanvas step={currentStep} hideVariables />
            </div>

            {/* Subtle Desktop Drag Resize Handle */}
            {showCodePanel && (
              <div
                onMouseDown={() => {
                  isResizingRef.current = true;
                  document.body.style.cursor = 'col-resize';
                }}
                title="Drag to resize code panel"
                className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center group shrink-0"
              >
                <div className="w-px h-full bg-zinc-200 dark:bg-[#1e2330] group-hover:bg-blue-500/60 transition-colors" />
              </div>
            )}

            {/* RIGHT IDE CODE PANEL (~35% on desktop, collapsible, below on tablet, tabbed on mobile) */}
            {showCodePanel && (
              <div
                style={{ '--code-panel-w': `${codeWidthPct}%` } as React.CSSProperties}
                className={`min-w-0 lg:w-[var(--code-panel-w)] lg:shrink-0 space-y-4 ${
                  mobilePane === 'visual' ? 'hidden md:block' : 'block'
                }`}
              >
                <div className="rounded-md border border-zinc-200 dark:border-[#202634] bg-white dark:bg-[#131720] overflow-hidden">
                  {/* Minimal IDE Toolbar */}
                  <div className="h-9 px-3 flex items-center justify-between border-b border-zinc-200 dark:border-[#202634] bg-zinc-50/70 dark:bg-[#10141c]">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-medium text-zinc-700 dark:text-zinc-200">
                        Solution.java
                      </span>
                      <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                        Line {currentStep.line}
                      </span>
                    </div>

                    <button
                      onClick={() => setShowCodePanel(false)}
                      title="Collapse code panel"
                      className="hidden lg:inline-flex p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      <PanelRightClose className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Monaco Editor */}
                  <JavaCodeEditor
                    code={problem.javaCode}
                    activeLine={currentStep.line}
                    readOnly
                    borderless
                    height={editorHeight}
                  />
                </div>

                {/* Live Variables & Current Line Explanation */}
                <div className="space-y-3 px-1">
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Variables
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-mono">
                      {Object.entries(currentStep.variables).map(([key, val]) => (
                        <div key={key}>
                          <span className="text-zinc-500 dark:text-zinc-400">{key}=</span>
                          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {val === null ? 'null' : String(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-200/70 dark:border-[#1e2330]">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
                      Line {currentStep.line} Note
                    </div>
                    <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {activeLineExplanation}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CONCEPT, DRY RUN & PERSONAL NOTES */}
      {activeTab === 'concept' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                Why This Pattern Fits
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {problem.whyPatternFits}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                Identification Keywords
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {problem.identificationKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded text-xs bg-zinc-100 dark:bg-[#171c26] text-zinc-700 dark:text-zinc-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="border-l-2 border-zinc-300 dark:border-zinc-700 pl-3">
                <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Brute-Force
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {problem.bruteForceApproach}
                </p>
              </div>
              <div className="border-l-2 border-emerald-500/70 pl-3">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Optimized
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {problem.optimizedApproach}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                Step-by-Step Algorithm
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                {problem.stepByStepAlgorithm.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1.5">
                Dry Run Trace
              </h3>
              <div className="p-3 rounded-md bg-zinc-100/70 dark:bg-[#131720] space-y-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                {problem.dryRun.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400 mb-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Common Mistakes
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                {problem.commonMistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Personal Revision Notes
                </h3>
                {notesSavedToast && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">Saved!</span>
                )}
              </div>
              <textarea
                rows={4}
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Write your mental trigger, edge-case reminder, or complexity takeaway..."
                className="w-full p-2.5 rounded-md border border-zinc-200 dark:border-[#222733] bg-white dark:bg-[#131720] text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => {
                  saveProblemNotes(problem.id, notesText);
                  setNotesSavedToast(true);
                  window.setTimeout(() => setNotesSavedToast(false), 1800);
                }}
                className="mt-2 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RECALL MODE (INDEPENDENT PRACTICE) */}
      {activeTab === 'recall' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pt-1">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Active Recall Prompt
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                Independent solves: {progress.independentSolveCount}
              </span>
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {problem.statement}
            </p>

            {revealPatternInBlind && (
              <div className="flex flex-wrap gap-1.5">
                {problem.identificationKeywords.map((k) => (
                  <span
                    key={k}
                    className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[11px]"
                  >
                    {k}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-2">
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded bg-zinc-100/70 dark:bg-[#131720] text-xs font-mono space-y-0.5"
                >
                  <div className="text-zinc-600 dark:text-zinc-300">In: {ex.input}</div>
                  <div className="text-emerald-600 dark:text-emerald-400">Out: {ex.output}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-[#1e2330]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Hints ({revealedHintsCount}/{problem.hints.length})
                </span>
                {revealedHintsCount < problem.hints.length && (
                  <button
                    onClick={() => setRevealedHintsCount((c) => c + 1)}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Show Hint {revealedHintsCount + 1}
                  </button>
                )}
              </div>
              {problem.hints.slice(0, revealedHintsCount).map((hint, i) => (
                <div
                  key={i}
                  className="border-l-2 border-amber-500/70 pl-3 py-1 text-xs text-zinc-700 dark:text-zinc-300"
                >
                  <span className="font-semibold">Hint {i + 1}:</span> {hint}
                </div>
              ))}
            </div>
          </div>

          <Card className="lg:col-span-8 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Write Java Solution Without Looking
                </h2>
                <p className="text-xs text-zinc-500">
                  Draft saves automatically. Submit to verify pointer conditions and edge cases.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const fresh = getDefaultDraft(problem);
                    setRecallCode(fresh);
                    saveRecallDraft(problem.id, fresh);
                    setAnalysis(null);
                  }}
                  className="px-2.5 py-1.5 rounded text-xs border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
                >
                  Reset Draft
                </button>
                <button
                  onClick={() => setShowReferenceInRecall((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05]"
                >
                  {showReferenceInRecall ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  {showReferenceInRecall ? 'Hide Reference' : 'Reveal Reference Code'}
                </button>
                <button
                  onClick={handleRunRecallCheck}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Submit & Compare
                </button>
              </div>
            </div>

            <JavaCodeEditor
              code={recallCode}
              readOnly={false}
              onChange={(val) => {
                setRecallCode(val);
                saveRecallDraft(problem.id, val);
              }}
              height="340px"
            />

            {analysis && (
              <div className="p-4 rounded-md border border-zinc-200 dark:border-[#222733] bg-zinc-50 dark:bg-[#0f131b] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Logic Check Score: {analysis.score}%
                    </span>
                    <span className="text-xs font-mono text-zinc-500">
                      ({analysis.lineDiffSummary.userLines} lines vs {analysis.lineDiffSummary.refLines} ref)
                    </span>
                  </div>
                  <button
                    onClick={() => handleCompleteIndependentRecall(7)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {revealedHintsCount > 0 || showReferenceInRecall
                      ? 'Log Solve (With Hint)'
                      : 'Mark Solved Independently'}
                  </button>
                </div>

                {analysis.matchedChecks.length > 0 && (
                  <ul className="space-y-0.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {analysis.matchedChecks.map((c, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                )}

                {analysis.missingConditions.length > 0 && (
                  <ul className="space-y-0.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {analysis.missingConditions.map((m, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        {m}
                      </li>
                    ))}
                  </ul>
                )}

                {analysis.potentialIssues.length > 0 && (
                  <ul className="space-y-0.5 text-xs text-rose-600 dark:text-rose-400">
                    {analysis.potentialIssues.map((p, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {showReferenceInRecall && (
              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-[#1e2330]">
                <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Reference Java Solution
                </div>
                <JavaCodeEditor code={problem.javaCode} readOnly height="280px" />
              </div>
            )}
          </Card>
        </div>
      )}
      </div>

      {/* Full Screen Split-Screen Visualization Mode (preserves live stepIdx, playing, speed) */}
      {activeFullscreen && (
        <FullscreenVisualizerOverlay
          title={`LC ${problem.lcNumber} — ${problem.title}`}
          subtitle={revealPatternInBlind && pattern ? pattern.name : undefined}
          javaCode={problem.javaCode}
          step={currentStep}
          stepIdx={safeStepIdx}
          totalSteps={traceSteps.length}
          isPlaying={isPlaying}
          speedMs={speedMs}
          lineExplanation={activeLineExplanation}
          onPrev={() => {
            setIsPlaying(false);
            setStepIdx((prev) => Math.max(0, prev - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStepIdx((prev) => Math.min(traceSteps.length - 1, prev + 1));
          }}
          onTogglePlay={() => {
            if (safeStepIdx >= traceSteps.length - 1) setStepIdx(0);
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
