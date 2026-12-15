import React, { useEffect, useMemo, useState } from 'react';
import { FastForward, Maximize2, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import type { PlaygroundPatternId } from '../types/dsa';
import { generatePlaygroundTrace } from '../visualizers';
import { parseNumberArray } from '../utils/dsaHelpers';
import { TraceCanvas } from '../components/TraceCanvas';
import { JavaCodeEditor } from '../components/JavaCodeEditor';
import { FullscreenVisualizerOverlay } from '../components/FullscreenVisualizerOverlay';
import { useVault } from '../store/vaultStore';

const PLAYGROUND_PATTERNS: {
  id: PlaygroundPatternId;
  name: string;
  defaultArray: string;
  extraLabel?: string;
  defaultExtra?: string;
  description: string;
  code: string;
}[] = [
  {
    id: 'opposite-direction',
    name: 'Opposite Direction Two Pointers',
    defaultArray: '1, 2, 3, 4, 5',
    extraLabel: 'Target Sum',
    defaultExtra: '7',
    description: 'Sorts array and converges left=0, right=n-1 inward to find target pair sum.',
    code: `int left = 0, right = numbers.length - 1;
while (left < right) {
    int sum = numbers[left] + numbers[right];
    if (sum == target) return new int[] { left + 1, right + 1 };
    else if (sum < target) left++;
    else right--;
}`,
  },
  {
    id: 'same-direction',
    name: 'Same Direction (Deduplicate)',
    defaultArray: '4, 2, 1, 5, 3, 2, 4',
    description: 'Sorts array and compacts unique elements in-place using read and write pointers.',
    code: `int write = 1;
for (int read = 1; read < nums.length; read++) {
    if (nums[read] != nums[write - 1]) {
        nums[write++] = nums[read];
    }
}
return write;`,
  },
  {
    id: 'fast-slow',
    name: 'Fast and Slow Pointers',
    defaultArray: '4, 2, 1, 5, 3',
    extraLabel: 'Cycle Entry Index (-1 for none)',
    defaultExtra: '1',
    description: 'Builds a linked list from your array and runs Floyd Tortoise & Hare cycle detection.',
    code: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
}
return false;`,
  },
  {
    id: 'dutch-national-flag',
    name: 'Dutch National Flag',
    defaultArray: '2, 0, 2, 1, 1, 0',
    description: 'Partitions 0s, 1s, and 2s in one pass using low, mid, and high boundaries.',
    code: `int low = 0, mid = 0, high = nums.length - 1;
while (mid <= high) {
    if (nums[mid] == 0) swap(nums, low++, mid++);
    else if (nums[mid] == 1) mid++;
    else swap(nums, mid, high--);
}`,
  },
  {
    id: 'merge-from-ends',
    name: 'Merge from Ends',
    defaultArray: '1, 3, 5',
    extraLabel: 'Second Array (nums2)',
    defaultExtra: '2, 4, 6',
    description: 'Merges two sorted arrays backward into nums1 buffer without overwriting unread values.',
    code: `int i = m - 1, j = n - 1, k = m + n - 1;
while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
}`,
  },
  {
    id: 'trapping-rain-water',
    name: 'Trapping Rain Water',
    defaultArray: '4, 2, 0, 3, 2, 5',
    description: 'Simulates elevation bars, leftMax, rightMax, and trapped water per bar.',
    code: `int left = 0, right = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
while (left < right) {
    if (height[left] < height[right]) {
        leftMax = Math.max(leftMax, height[left]);
        water += leftMax - height[left++];
    } else {
        rightMax = Math.max(rightMax, height[right]);
        water += rightMax - height[right--];
    }
}`,
  },
];

export const PlaygroundPage: React.FC = () => {
  const {
    logStudyAction,
    problems,
    isImmersiveFullscreen,
    enterImmersiveFullscreen,
    exitImmersiveFullscreen,
  } = useVault();
  const [selectedPattern, setSelectedPattern] = useState<PlaygroundPatternId>('trapping-rain-water');
  const activeConfig = PLAYGROUND_PATTERNS.find((p) => p.id === selectedPattern)!;
  const patternProblemMap: Record<PlaygroundPatternId, string> = {
    'opposite-direction': 'lc-167',
    'same-direction': 'lc-26',
    'fast-slow': 'lc-141',
    'dutch-national-flag': 'lc-75',
    'merge-from-ends': 'lc-88',
    'trapping-rain-water': 'lc-42',
  };
  const syncedProblem = problems.find((p) => p.id === patternProblemMap[selectedPattern]);

  const [arrayInput, setArrayInput] = useState(activeConfig.defaultArray);
  const [extraInput, setExtraInput] = useState(activeConfig.defaultExtra ?? '');
  const [appliedNums, setAppliedNums] = useState<number[]>(
    () => parseNumberArray(activeConfig.defaultArray) ?? [4, 2, 0, 3, 2, 5]
  );
  const [appliedExtra, setAppliedExtra] = useState<{
    nums2?: number[];
    target?: number;
    cyclePos?: number;
  }>({ target: 7, cyclePos: 1, nums2: [2, 4, 6] });
  const [error, setError] = useState<string | null>(null);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);
  const [showTimeline, setShowTimeline] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const activeFullscreen = isFullscreen && isImmersiveFullscreen;

  useEffect(() => {
    return () => {
      exitImmersiveFullscreen();
    };
  }, [exitImmersiveFullscreen]);

  const handleSelectPattern = (id: PlaygroundPatternId) => {
    const cfg = PLAYGROUND_PATTERNS.find((p) => p.id === id)!;
    setSelectedPattern(id);
    setArrayInput(cfg.defaultArray);
    setExtraInput(cfg.defaultExtra ?? '');
    setAppliedNums(parseNumberArray(cfg.defaultArray) ?? [4, 2, 1, 5, 3]);
    setAppliedExtra({
      target: id === 'opposite-direction' ? Number(cfg.defaultExtra) || 7 : undefined,
      cyclePos: id === 'fast-slow' ? Number(cfg.defaultExtra) : undefined,
      nums2: id === 'merge-from-ends' ? parseNumberArray(cfg.defaultExtra ?? '') ?? [2, 4, 6] : undefined,
    });
    setError(null);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const handleRunCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseNumberArray(arrayInput);
    if (!parsed || parsed.length === 0) {
      setError('Enter valid comma-separated integers, e.g., [4, 2, 1, 5, 3]');
      return;
    }

    const nextExtra: { nums2?: number[]; target?: number; cyclePos?: number } = {};
    if (selectedPattern === 'opposite-direction') {
      const t = Number(extraInput);
      if (Number.isNaN(t)) {
        setError('Target sum must be a valid integer.');
        return;
      }
      nextExtra.target = t;
    } else if (selectedPattern === 'fast-slow') {
      const c = Number(extraInput);
      if (Number.isNaN(c)) {
        setError('Cycle index must be an integer (-1 for no cycle).');
        return;
      }
      nextExtra.cyclePos = c;
    } else if (selectedPattern === 'merge-from-ends') {
      const n2 = parseNumberArray(extraInput);
      if (!n2) {
        setError('Second array must contain valid integers.');
        return;
      }
      nextExtra.nums2 = n2;
    }

    setError(null);
    setAppliedNums(parsed);
    setAppliedExtra(nextExtra);
    setStepIdx(0);
    setIsPlaying(false);
    logStudyAction(1);
  };

  const trace = useMemo(
    () => generatePlaygroundTrace(selectedPattern, appliedNums, appliedExtra),
    [selectedPattern, appliedNums, appliedExtra]
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, trace.length - 1));
  const currentStep = trace[safeIdx];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setStepIdx((p) => {
        const next = p + 1;
        if (next >= trace.length - 1) {
          setIsPlaying(false);
          return trace.length - 1;
        }
        return next;
      });
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, trace.length, speedMs]);

  return (
    <div>
      <div className={activeFullscreen ? 'hidden' : 'space-y-5'}>
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Visual Playground
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Test custom arrays like [4, 2, 1, 5, 3] across core Two Pointers algorithms.
        </p>
      </div>

      {/* Quiet Pattern Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-zinc-200 dark:border-[#1e2330] pb-3">
        {PLAYGROUND_PATTERNS.map((pat) => {
          const active = pat.id === selectedPattern;
          return (
            <button
              key={pat.id}
              onClick={() => handleSelectPattern(pat.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                active
                  ? 'bg-zinc-900 dark:bg-blue-600/20 text-white dark:text-blue-300 border border-transparent dark:border-blue-500/40'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-zinc-200/80 dark:border-[#202634]'
              }`}
            >
              {pat.name}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Main Visualization (~65%) */}
        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-200 dark:border-[#1e2330]">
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
                  if (safeIdx >= trace.length - 1) setStepIdx(0);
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
                  setStepIdx((p) => Math.min(trace.length - 1, p + 1));
                }}
                disabled={safeIdx >= trace.length - 1}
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
                Step {safeIdx + 1} / {trace.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowTimeline((v) => !v)}
                className="px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                Timeline
              </button>
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(trace.length - 1);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                <FastForward className="w-3 h-3" /> End
              </button>
              <select
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                aria-label="Playback speed"
                className="px-1.5 py-1 rounded text-xs bg-transparent text-zinc-500"
              >
                <option value={1300}>0.5x</option>
                <option value={700}>1x</option>
                <option value={380}>1.5x</option>
                <option value={200}>2x</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(true);
                  enterImmersiveFullscreen();
                }}
                title="Full Screen Visualization Mode"
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Full Screen</span>
              </button>
            </div>
          </div>

          {showTimeline && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-zinc-100/70 dark:bg-[#131720] border border-zinc-200 dark:border-[#202634]">
              <input
                type="range"
                min={0}
                max={Math.max(0, trace.length - 1)}
                value={safeIdx}
                onChange={(e) => {
                  setIsPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                aria-label="Step timeline"
                className="flex-1 accent-blue-600"
              />
              <span className="text-xs font-mono text-zinc-500">
                {safeIdx + 1}/{trace.length}
              </span>
            </div>
          )}

          <TraceCanvas step={currentStep} />
        </div>

        {/* Right Custom Input & Java Reference (~35%) */}
        <div className="w-full lg:w-[35%] lg:shrink-0 space-y-4">
          <form onSubmit={handleRunCustom} className="space-y-3 p-4 rounded-md border border-zinc-200 dark:border-[#202634] bg-white dark:bg-[#131720]">
            <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {activeConfig.description}
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Primary Array (e.g., [4, 2, 1, 5, 3])
              </label>
              <input
                value={arrayInput}
                onChange={(e) => setArrayInput(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-zinc-50 dark:bg-[#0d1017] text-xs font-mono"
              />
            </div>
            {activeConfig.extraLabel && (
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  {activeConfig.extraLabel}
                </label>
                <input
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-zinc-200 dark:border-[#252c3b] bg-zinc-50 dark:bg-[#0d1017] text-xs font-mono"
                />
              </div>
            )}
            {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
            <button
              type="submit"
              className="w-full py-1.5 px-3 rounded-md text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white"
            >
              Simulate Algorithm
            </button>
          </form>

          <div className="rounded-md border border-zinc-200 dark:border-[#202634] overflow-hidden">
            <div className="h-8 px-3 flex items-center border-b border-zinc-200 dark:border-[#202634] bg-zinc-50 dark:bg-[#10141c] text-xs font-mono text-zinc-600 dark:text-zinc-400">
              Pattern Template.java
            </div>
            <JavaCodeEditor code={activeConfig.code} readOnly borderless height="210px" />
          </div>
        </div>
      </div>
      </div>

      {activeFullscreen && (
        <FullscreenVisualizerOverlay
          title={activeConfig.name}
          subtitle="Visual Playground"
          javaCode={syncedProblem?.javaCode ?? activeConfig.code}
          step={currentStep}
          stepIdx={safeIdx}
          totalSteps={trace.length}
          isPlaying={isPlaying}
          speedMs={speedMs}
          lineExplanation={
            syncedProblem?.lineExplanations[currentStep.line] || currentStep.whatHappens
          }
          onPrev={() => {
            setIsPlaying(false);
            setStepIdx((p) => Math.max(0, p - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStepIdx((p) => Math.min(trace.length - 1, p + 1));
          }}
          onTogglePlay={() => {
            if (safeIdx >= trace.length - 1) setStepIdx(0);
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
