import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { CellHighlightRole, PointerMarker, TraceStep } from '../types/dsa';

const CELL_STYLES: Record<CellHighlightRole, string> = {
  default:
    'bg-white dark:bg-[#1e2536] border-2 border-zinc-300 dark:border-[#39445c] text-zinc-950 dark:text-white shadow-xs',
  compare:
    'bg-blue-500/15 dark:bg-blue-500/22 border-2 border-blue-600 dark:border-blue-400 text-blue-950 dark:text-white ring-2 ring-blue-500/25',
  swap:
    'bg-amber-500/18 dark:bg-amber-500/24 border-2 border-amber-500 dark:border-amber-400 text-amber-950 dark:text-white ring-2 ring-amber-500/30',
  write:
    'bg-emerald-500/15 dark:bg-emerald-500/22 border-2 border-emerald-600 dark:border-emerald-400 text-emerald-950 dark:text-white ring-2 ring-emerald-500/25',
  match:
    'bg-emerald-500/20 dark:bg-emerald-500/28 border-2 border-emerald-500 dark:border-emerald-300 text-emerald-950 dark:text-white ring-2 ring-emerald-500/35',
  discard:
    'bg-zinc-100 dark:bg-[#131824] border-2 border-zinc-200 dark:border-[#262e40] text-zinc-400 dark:text-zinc-500 opacity-65',
  sorted:
    'bg-emerald-500/10 dark:bg-emerald-500/15 border-2 border-emerald-500/60 dark:border-emerald-400/55 text-emerald-900 dark:text-emerald-100',
  pivot:
    'bg-violet-500/15 dark:bg-violet-500/22 border-2 border-violet-500 dark:border-violet-400 text-violet-950 dark:text-white',
  water:
    'bg-cyan-500/18 dark:bg-cyan-500/24 border-2 border-cyan-500 dark:border-cyan-400 text-cyan-950 dark:text-white',
};

const POINTER_COLORS: Record<PointerMarker['color'], string> = {
  blue: 'bg-blue-600 text-white border-blue-500 dark:bg-blue-500/25 dark:text-blue-200 dark:border-blue-400/80',
  emerald:
    'bg-emerald-600 text-white border-emerald-500 dark:bg-emerald-500/25 dark:text-emerald-200 dark:border-emerald-400/80',
  amber:
    'bg-amber-500 text-zinc-950 border-amber-400 dark:bg-amber-500/25 dark:text-amber-200 dark:border-amber-400/80',
  rose: 'bg-rose-600 text-white border-rose-500 dark:bg-rose-500/25 dark:text-rose-200 dark:border-rose-400/80',
  violet:
    'bg-violet-600 text-white border-violet-500 dark:bg-violet-500/25 dark:text-violet-200 dark:border-violet-400/80',
  cyan: 'bg-cyan-600 text-white border-cyan-500 dark:bg-cyan-500/25 dark:text-cyan-200 dark:border-cyan-400/80',
};

function computeCellGeometry(count: number, containerWidth: number, spacious: boolean) {
  const safeCount = Math.max(1, count);
  const avail = containerWidth > 0 ? containerWidth - 16 : 680;
  const gap = safeCount <= 8 ? 16 : safeCount <= 12 ? 12 : 8;
  const maxCell = spacious ? 92 : 76;
  const minCell = 48;
  const raw = Math.floor((avail - gap * (safeCount - 1)) / safeCount);
  const width = Math.max(minCell, Math.min(maxCell, raw));
  const height = Math.max(52, Math.min(spacious ? 84 : 70, Math.round(width * 0.92)));
  const fits = width * safeCount + gap * (safeCount - 1) <= avail + 4;
  return { width, height, gap, fits };
}

function ArrayRow({
  items,
  highlights,
  pointers,
  label,
  containerWidth,
  spacious,
}: {
  items: (number | string)[];
  highlights: Record<number, CellHighlightRole> | undefined;
  pointers: PointerMarker[];
  label?: string;
  containerWidth: number;
  spacious: boolean;
}) {
  const { width, height, gap, fits } = computeCellGeometry(items.length, containerWidth, spacious);
  const fontSizeClass = width >= 72 ? 'text-xl sm:text-2xl' : width >= 58 ? 'text-lg' : 'text-base';

  return (
    <div className="space-y-2.5 w-full">
      {label && (
        <div className="text-xs font-medium text-zinc-600 dark:text-zinc-300 text-center">
          {label}
        </div>
      )}
      <div className="w-full overflow-x-auto pb-1">
        <div
          style={{ gap: `${gap}px` }}
          className={`flex items-end ${fits ? 'justify-center' : 'justify-start w-max mx-auto px-2'}`}
        >
          {items.map((val, idx) => {
            const role = highlights?.[idx] ?? 'default';
            const cellPointers = pointers.filter((p) => p.index === idx);
            const isEmphasized = role === 'compare' || role === 'swap' || role === 'match';
            return (
              <div
                key={idx}
                style={{ width: `${width}px` }}
                className="flex flex-col items-center shrink-0"
              >
                {/* Stacked pointer badges above cell (prevents overlap when sharing an index) */}
                <div className="min-h-[48px] flex flex-col justify-end items-center gap-1 mb-2">
                  {cellPointers.map((p) => (
                    <motion.span
                      key={p.name}
                      layoutId={`ptr-${p.arrayTarget ?? 'primary'}-${p.name}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`px-2 py-0.5 rounded border text-xs font-mono font-semibold leading-tight tracking-wide shadow-xs ${POINTER_COLORS[p.color]}`}
                    >
                      {p.name.toUpperCase()}
                    </motion.span>
                  ))}
                </div>

                {/* Prominent Array Cell */}
                <motion.div
                  layout
                  animate={{
                    scale: role === 'swap' ? 1.06 : isEmphasized ? 1.03 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                  style={{ width: `${width}px`, height: `${height}px` }}
                  className={`rounded-lg flex items-center justify-center font-mono font-semibold transition-colors select-none ${fontSizeClass} ${CELL_STYLES[role]}`}
                >
                  {String(val)}
                </motion.div>

                {/* Crisp Index Label Below */}
                <span className="mt-2 text-xs font-mono font-medium text-zinc-500 dark:text-zinc-300">
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const TraceCanvas: React.FC<{
  step: TraceStep;
  hideVariables?: boolean;
  spacious?: boolean;
}> = ({ step, hideVariables = false, spacious = false }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(720);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            setContainerWidth(entry.contentRect.width);
          }
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const primaryPointers = step.pointers.filter((p) => !p.arrayTarget || p.arrayTarget === 'primary');
  const secondaryPointers = step.pointers.filter((p) => p.arrayTarget === 'secondary');

  return (
    <div ref={containerRef} className={spacious ? 'space-y-8' : 'space-y-6'}>
      {/* 1. Iteration & Current Operation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-zinc-200/70 dark:bg-[#1e2536] text-zinc-700 dark:text-zinc-200">
            Iteration {step.iteration}
          </span>
          <span className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white">
            {step.phaseLabel}
          </span>
        </div>
        {step.outputValue !== undefined && (
          <span className="px-3 py-1 rounded-md text-xs font-mono font-semibold bg-emerald-500/18 text-emerald-700 dark:text-emerald-200 border border-emerald-500/40">
            Output: {step.outputValue}
          </span>
        )}
      </div>

      {/* 2. Main Array / Bar / Linked-List Visualization */}
      {step.barMode && step.array && (
        <div className="py-4 w-full">
          {(() => {
            const nums = step.array.map((n) => Number(n) || 0);
            const maxH = Math.max(1, ...nums);
            const barHeightClass = spacious ? 'h-64' : 'h-52';
            return (
              <div className={`flex items-end justify-center gap-2 sm:gap-3 ${barHeightClass} pt-10 overflow-x-auto`}>
                {nums.map((h, idx) => {
                  const barPct = (h / maxH) * 100;
                  const waterH = step.waterPerIndex ? step.waterPerIndex[idx] ?? 0 : 0;
                  const waterPct = (waterH / maxH) * 100;
                  const inContainer =
                    step.activeWaterBounds &&
                    idx >= step.activeWaterBounds.left &&
                    idx <= step.activeWaterBounds.right;
                  const containerWaterPct = inContainer
                    ? Math.max(0, ((step.activeWaterBounds!.height - h) / maxH) * 100)
                    : 0;
                  const cellPointers = primaryPointers.filter((p) => p.index === idx);
                  const isBoundary =
                    step.activeWaterBounds &&
                    (idx === step.activeWaterBounds.left || idx === step.activeWaterBounds.right);
                  const role = step.highlights?.[idx] ?? 'default';

                  return (
                    <div
                      key={idx}
                      className="flex-1 min-w-[34px] max-w-[76px] h-full flex flex-col justify-end items-center"
                    >
                      <div className="min-h-[42px] flex flex-col justify-end items-center gap-1 mb-1.5">
                        {cellPointers.map((p) => (
                          <span
                            key={p.name}
                            className={`px-1.5 py-0.5 rounded border text-[11px] font-mono font-semibold leading-none ${POINTER_COLORS[p.color]}`}
                          >
                            {p.name.toUpperCase()}
                          </span>
                        ))}
                      </div>
                      <div className="w-full flex-1 flex flex-col justify-end relative">
                        {waterPct > 0 && (
                          <div
                            style={{ height: `${waterPct}%` }}
                            className="w-full bg-cyan-400/55 dark:bg-cyan-400/45 border-t-2 border-cyan-400 rounded-t-xs transition-all duration-200 flex items-center justify-center"
                            title={`Trapped water: ${waterH}`}
                          >
                            <span className="text-[11px] font-mono font-semibold text-cyan-950 dark:text-white">
                              +{waterH}
                            </span>
                          </div>
                        )}
                        {containerWaterPct > 0 && (
                          <div
                            style={{ height: `${containerWaterPct}%` }}
                            className="w-full bg-blue-500/25 dark:bg-blue-400/25 border-t border-dashed border-blue-400 transition-all duration-200"
                          />
                        )}
                        <div
                          style={{ height: `${barPct}%` }}
                          className={`w-full rounded-t-md transition-all duration-200 flex items-start justify-center pt-1.5 border-x border-t ${
                            isBoundary || role === 'compare' || role === 'match'
                              ? 'bg-blue-600 dark:bg-blue-500 border-blue-400 text-white'
                              : role === 'discard'
                                ? 'bg-zinc-200 dark:bg-[#1b2232] border-zinc-300 dark:border-[#2d374c] text-zinc-500 dark:text-zinc-400 opacity-70'
                                : 'bg-slate-700 dark:bg-[#2a344a] border-slate-600 dark:border-[#41506e] text-white'
                          }`}
                        >
                          <span className="text-xs font-mono font-semibold">{h}</span>
                        </div>
                      </div>
                      <span className="mt-2 text-xs font-mono font-medium text-zinc-500 dark:text-zinc-300">
                        {idx}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {step.array && !step.barMode && (
        <div className={spacious ? 'py-5 space-y-7' : 'py-3 space-y-6'}>
          <ArrayRow
            items={step.array}
            highlights={step.highlights}
            pointers={primaryPointers}
            label={step.primaryLabel}
            containerWidth={containerWidth}
            spacious={spacious}
          />
          {step.secondaryArray && (
            <ArrayRow
              items={step.secondaryArray}
              highlights={step.secondaryHighlights}
              pointers={secondaryPointers}
              label={step.secondaryLabel}
              containerWidth={containerWidth}
              spacious={spacious}
            />
          )}
          {step.resultArray && (
            <ArrayRow
              items={step.resultArray}
              highlights={step.resultHighlights}
              pointers={[]}
              label={step.resultLabel}
              containerWidth={containerWidth}
              spacious={spacious}
            />
          )}
        </div>
      )}

      {/* Linked List Visualization */}
      {step.linkedList && (
        <div className="py-5 overflow-x-auto">
          <div className="flex items-center justify-center gap-3 min-w-max mx-auto px-2">
            {step.linkedList.nodes.map((node, idx) => {
              const isSlow = step.linkedList!.slowIndex === idx;
              const isFast = step.linkedList!.fastIndex === idx;
              const isMeet = step.linkedList!.meetIndex === idx;
              const isCycleEntry = step.linkedList!.cycleEntryIndex === idx;
              return (
                <React.Fragment key={node.id}>
                  <div className="flex flex-col items-center">
                    <div className="min-h-[46px] flex flex-col justify-end items-center gap-1 mb-2">
                      {isSlow && (
                        <span className={`px-2 py-0.5 rounded border text-xs font-mono font-semibold leading-tight ${POINTER_COLORS.blue}`}>
                          SLOW
                        </span>
                      )}
                      {isFast && (
                        <span className={`px-2 py-0.5 rounded border text-xs font-mono font-semibold leading-tight ${POINTER_COLORS.emerald}`}>
                          FAST
                        </span>
                      )}
                      {isMeet && (
                        <span className={`px-2 py-0.5 rounded border text-xs font-mono font-semibold leading-tight ${POINTER_COLORS.violet}`}>
                          MATCH
                        </span>
                      )}
                    </div>
                    <div
                      className={`w-16 h-14 rounded-lg border-2 flex items-center justify-center font-mono text-lg font-semibold transition-colors ${
                        isMeet
                          ? 'bg-violet-500/20 border-violet-400 text-violet-950 dark:text-white'
                          : isSlow || isFast
                            ? 'bg-blue-500/18 border-blue-400 text-zinc-950 dark:text-white'
                            : 'bg-white dark:bg-[#1e2536] border-zinc-300 dark:border-[#39445c] text-zinc-950 dark:text-white'
                      }`}
                    >
                      {node.val}
                    </div>
                    <span className="mt-2 text-xs font-mono font-medium text-zinc-500 dark:text-zinc-300">
                      {idx}
                      {isCycleEntry ? ' (cycle)' : ''}
                    </span>
                  </div>
                  {idx < step.linkedList!.nodes.length - 1 ? (
                    <span className="text-zinc-400 dark:text-zinc-500 font-mono text-base">→</span>
                  ) : step.linkedList!.cycleEntryIndex !== null ? (
                    <span className="px-2.5 py-1 rounded text-xs font-mono font-semibold text-rose-600 dark:text-rose-300 bg-rose-500/15 border border-rose-500/30">
                      ↩ idx {step.linkedList!.cycleEntryIndex}
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-zinc-400 dark:text-zinc-400">→ null</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Pointer / Region Indicators & Before/After Swap State */}
      {step.swapSnapshot && (
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono py-2 px-3 rounded-md bg-zinc-100/80 dark:bg-[#151a26] border border-zinc-200 dark:border-[#242c3e]">
          <span className="text-zinc-500 dark:text-zinc-400">
            Before Swap ({step.swapSnapshot.from} ↔ {step.swapSnapshot.to}):{' '}
            <strong className="text-zinc-800 dark:text-zinc-200">
              [{step.swapSnapshot.before.join(', ')}]
            </strong>
          </span>
          <span className="text-amber-500 font-bold">→</span>
          <span className="text-zinc-500 dark:text-zinc-400">
            After Swap:{' '}
            <strong className="text-emerald-700 dark:text-emerald-300">
              [{step.swapSnapshot.after.join(', ')}]
            </strong>
          </span>
        </div>
      )}

      {step.dnfRegions && step.array && (
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-mono font-medium">
          <span className="text-rose-600 dark:text-rose-300">
            0s (RED): [0..{step.dnfRegions.low - 1}]
          </span>
          <span className="text-amber-600 dark:text-amber-300">
            1s (WHITE): [{step.dnfRegions.low}..{step.dnfRegions.mid - 1}]
          </span>
          <span className="text-zinc-600 dark:text-zinc-300">
            UNKNOWN: [{step.dnfRegions.mid}..{step.dnfRegions.high}]
          </span>
          <span className="text-blue-600 dark:text-blue-300">
            2s (BLUE): [{step.dnfRegions.high + 1}..{step.array.length - 1}]
          </span>
        </div>
      )}

      {/* 4 & 5. Current Step Explanation + Why This Operation Happens */}
      <div className="space-y-3.5 pt-4 border-t border-zinc-200/80 dark:border-[#1e2534]">
        <div className="border-l-2 border-blue-500 pl-3.5 py-0.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-0.5">
            Current Step
          </div>
          <p className="text-sm text-zinc-900 dark:text-zinc-100 leading-relaxed">
            {step.whatHappens}
          </p>
        </div>

        <div className="border-l-2 border-zinc-300 dark:border-zinc-600 pl-3.5 py-0.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-0.5">
            Why This Happens
          </div>
          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {step.whyHappens}
          </p>
        </div>
      </div>

      {/* 6. Variable Values */}
      {!hideVariables && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 pt-3 border-t border-zinc-200/80 dark:border-[#1e2534] text-xs font-mono">
          {Object.entries(step.variables).map(([key, val]) => (
            <div key={key}>
              <span className="text-zinc-500 dark:text-zinc-400">{key} = </span>
              <span className="font-semibold text-zinc-950 dark:text-white">
                {val === null ? 'null' : String(val)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
