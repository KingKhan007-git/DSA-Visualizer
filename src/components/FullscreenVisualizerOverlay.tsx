import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import type { TraceStep } from '../types/dsa';
import { TraceCanvas } from './TraceCanvas';
import { JavaCodeEditor } from './JavaCodeEditor';

interface FullscreenVisualizerOverlayProps {
  title: string;
  subtitle?: string;
  javaCode: string;
  step: TraceStep;
  stepIdx: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  lineExplanation: string;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (ms: number) => void;
  onClose: () => void;
}

export const FullscreenVisualizerOverlay: React.FC<FullscreenVisualizerOverlayProps> = ({
  title,
  subtitle,
  javaCode,
  step,
  stepIdx,
  totalSteps,
  isPlaying,
  speedMs,
  lineExplanation,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onClose,
}) => {
  // Default 60% Left Visualization / 40% Right Java Code
  const [rightWidthPct, setRightWidthPct] = useState(40);
  const [mobileTab, setMobileTab] = useState<'visual' | 'code'>('visual');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  // Escape key exits immersive mode even when browser Fullscreen API was denied
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Lock document scroll while fullscreen overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Adjustable split-panel drag resize
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const rightPx = rect.right - e.clientX;
      const pct = Math.max(25, Math.min(55, (rightPx / rect.width) * 100));
      setRightWidthPct(Math.round(pct));
    };
    const onMouseUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const overlayContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full Screen Visualization Mode"
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100dvh', zIndex: 9999 }}
      className="flex flex-col bg-[#fafafa] dark:bg-[#0d1017] text-zinc-900 dark:text-zinc-100 overflow-hidden"
    >
      {/* TOP BAR: DSA Vault + Current LeetCode Problem + Pattern Name + Exit Full Screen */}
      <header className="h-12 px-4 lg:px-6 shrink-0 border-b border-zinc-200 dark:border-[#1e2330] bg-white dark:bg-[#10131b] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-zinc-200 dark:border-[#222733]">
            <div className="w-6 h-6 rounded bg-zinc-900 dark:bg-blue-600/90 flex items-center justify-center text-white">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              DSA Vault
            </span>
          </div>

          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {title}
          </h2>

          {subtitle && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:inline text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            {100 - rightWidthPct}% / {rightWidthPct}%
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Exit Full Screen
          </button>
        </div>
      </header>

      {/* Smaller Screen Tabs (< lg) */}
      <div className="lg:hidden px-4 py-2 border-b border-zinc-200 dark:border-[#1e2330] bg-white/70 dark:bg-[#10131b]/70 shrink-0">
        <div className="inline-flex w-full rounded-md border border-zinc-200 dark:border-[#222733] bg-zinc-100 dark:bg-[#131720] p-0.5">
          <button
            type="button"
            onClick={() => setMobileTab('visual')}
            className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
              mobileTab === 'visual'
                ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Visualization
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('code')}
            className={`flex-1 py-1.5 rounded text-xs font-medium transition-colors ${
              mobileTab === 'code'
                ? 'bg-white dark:bg-[#1c2230] text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Java Code (Line {step.line})
          </button>
        </div>
      </div>

      {/* MAIN SPLIT-SCREEN BODY: Left 60% Visualization | Right 40% Java Code */}
      <div ref={containerRef} className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT 60% (Desktop): Large Interactive Algorithm Visualization */}
        <section
          className={`flex-1 min-w-0 min-h-0 overflow-y-auto px-5 py-6 lg:px-10 lg:py-8 flex-col ${
            mobileTab === 'code' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="w-full max-w-5xl mx-auto my-auto">
            <TraceCanvas step={step} spacious />
          </div>
        </section>

        {/* Adjustable Split Divider (Desktop) */}
        <div
          onMouseDown={() => {
            draggingRef.current = true;
            document.body.style.cursor = 'col-resize';
          }}
          title="Drag to resize panels"
          className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center bg-zinc-100 dark:bg-[#12161f] hover:bg-blue-500/20 border-x border-zinc-200 dark:border-[#1e2330] transition-colors shrink-0"
        >
          <div className="w-0.5 h-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* RIGHT 40% (Desktop): Complete Java Solution in Monaco + Current Line Explanation */}
        <aside
          style={{ '--fs-right-w': `${rightWidthPct}%` } as React.CSSProperties}
          className={`lg:w-[var(--fs-right-w)] lg:shrink-0 min-w-0 min-h-0 flex flex-col bg-white dark:bg-[#131720] border-t lg:border-t-0 border-zinc-200 dark:border-[#1e2330] ${
            mobileTab === 'visual' ? 'hidden lg:flex' : 'flex flex-1'
          }`}
        >
          <div className="h-9 px-4 shrink-0 flex items-center justify-between border-b border-zinc-200 dark:border-[#1e2330] bg-zinc-50/80 dark:bg-[#10131b]">
            <span className="text-xs font-mono font-medium text-zinc-700 dark:text-zinc-200">
              Solution.java
            </span>
            <div className="flex items-center gap-3">
              {rightWidthPct !== 40 && (
                <button
                  type="button"
                  onClick={() => setRightWidthPct(40)}
                  className="hidden lg:inline text-[11px] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  Reset 60/40
                </button>
              )}
              <span className="text-xs font-mono text-blue-600 dark:text-blue-400">
                Line {step.line}
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <JavaCodeEditor
              code={javaCode}
              activeLine={step.line}
              readOnly
              borderless
              height="100%"
            />
          </div>

          <div className="shrink-0 px-4 py-3 border-t border-zinc-200 dark:border-[#1e2330] bg-zinc-50/70 dark:bg-[#10141c]">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
              Line {step.line} Explanation
            </div>
            <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
              {lineExplanation}
            </p>
          </div>
        </aside>
      </div>

      {/* BOTTOM BAR: Reset, Previous, Play/Pause, Next, Speed, Step Counter */}
      <footer className="h-14 px-4 lg:px-6 shrink-0 border-t border-zinc-200 dark:border-[#1e2330] bg-white dark:bg-[#10131b] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            title="Reset"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={stepIdx === 0}
            title="Previous Step"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40 text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <SkipBack className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={stepIdx >= totalSteps - 1}
            title="Next Step"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-zinc-200 dark:border-[#242a38] hover:bg-zinc-100 dark:hover:bg-white/[0.05] disabled:opacity-40 text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <span className="hidden sm:inline">Next</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline text-xs text-zinc-500 dark:text-zinc-400">Speed</span>
            <select
              value={speedMs}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              aria-label="Full screen playback speed"
              className="px-2 py-1 rounded text-xs border border-zinc-200 dark:border-[#242a38] bg-zinc-50 dark:bg-[#131720] text-zinc-700 dark:text-zinc-200 focus:outline-none"
            >
              <option value={1400}>0.5x</option>
              <option value={750}>1x</option>
              <option value={420}>1.5x</option>
              <option value={220}>2x</option>
            </select>
          </div>

          <span className="text-xs font-mono font-medium text-zinc-700 dark:text-zinc-300">
            Step {stepIdx + 1} / {totalSteps}
          </span>
        </div>
      </footer>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(overlayContent, document.body);
  }
  return overlayContent;
};
