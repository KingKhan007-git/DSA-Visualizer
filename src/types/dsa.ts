export type NavSection =
  | 'dashboard'
  | 'roadmap'
  | 'cyclic-sort'
  | 'patterns'
  | 'problems'
  | 'playground'
  | 'revision'
  | 'analytics'
  | 'notes';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type TopicStatus = 'completed' | 'in_progress' | 'studying' | 'upcoming';

export type ProblemStatus =
  | 'not_started'
  | 'learning'
  | 'needs_revision'
  | 'solved_independently'
  | 'mastered';

export type RevisionIntervalDays = 0 | 1 | 3 | 7 | 14 | 30;

export interface TopicItem {
  id: string;
  order: number;
  title: string;
  shortDesc: string;
  status: TopicStatus;
  statusNote?: string;
  conceptExplanation: string;
  whenToUse: string[];
  identificationKeywords: string[];
  bruteForceApproach: string;
  optimizedApproach: string;
  timeComplexity: string;
  spaceComplexity: string;
  javaCode: string;
  commonMistakes: string[];
  isCustom?: boolean;
}

export interface PatternItem {
  id: string;
  topicId: string;
  name: string;
  tagline: string;
  concept: string;
  howItWorks: string[];
  whenToUse: string[];
  identificationKeywords: string[];
  pointerMovementRules: string[];
  exampleArray: (number | string)[];
  playgroundPreset?: PlaygroundPatternId;
  relatedProblemIds: string[];
  timeComplexity: string;
  spaceComplexity: string;
  commonMistakes: string[];
  templateJava: string;
  isCustom?: boolean;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemItem {
  id: string;
  lcNumber: number;
  title: string;
  difficulty: Difficulty;
  topicId: string;
  patternId: string;
  tags: string[];
  statement: string;
  constraints: string[];
  examples: ProblemExample[];
  identificationKeywords: string[];
  whyPatternFits: string;
  bruteForceApproach: string;
  optimizedApproach: string;
  stepByStepAlgorithm: string[];
  javaCode: string;
  lineExplanations: Record<number, string>;
  timeComplexity: string;
  spaceComplexity: string;
  commonMistakes: string[];
  dryRun: string[];
  hints: string[];
  visualizerId: string;
  defaultInputLabel: string;
  defaultInput: Record<string, unknown>;
  customNotes?: string;
  isCustom?: boolean;
}

export interface RevisionEntry {
  date: string;
  outcome: 'forgot' | 'needed_hint' | 'independent' | 'mastered';
  confidence: number;
}

export interface ProblemProgress {
  status: ProblemStatus;
  lastAttemptedAt: string | null;
  attempts: number;
  independentSolveCount: number;
  neededHint: boolean;
  confidence: 1 | 2 | 3 | 4 | 5;
  revisionIntervalDays: RevisionIntervalDays;
  nextRevisionDate: string | null;
  recallDraftCode: string;
  customNotes: string;
  revisionHistory: RevisionEntry[];
}

export interface CodeSnippetNote {
  id: string;
  title: string;
  code: string;
}

export interface TopicNote {
  topicId: string;
  generalNotes: string;
  codeSnippets: CodeSnippetNote[];
  patternTricks: string;
  importantKeywords: string[];
  repeatedMistakes: string[];
  interviewExplanation: string;
  updatedAt: string;
}

export type PlaygroundPatternId =
  | 'opposite-direction'
  | 'same-direction'
  | 'fast-slow'
  | 'dutch-national-flag'
  | 'merge-from-ends'
  | 'trapping-rain-water';

// Visualization Trace Types
export type CellHighlightRole =
  | 'default'
  | 'compare'
  | 'swap'
  | 'write'
  | 'match'
  | 'discard'
  | 'sorted'
  | 'pivot'
  | 'water';

export interface PointerMarker {
  name: string;
  index: number;
  color: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet' | 'cyan';
  arrayTarget?: 'primary' | 'secondary' | 'result';
}

export interface LinkedListNodeVis {
  id: number;
  val: number;
  nextIndex: number | null; // index in nodes array, or null for tail
}

export interface TraceStep {
  stepIndex: number;
  line: number;
  iteration: number;
  phaseLabel: string;
  whatHappens: string;
  whyHappens: string;
  nextStateHint: string;
  variables: Record<string, string | number | boolean | null>;
  // Array-based state
  array?: (number | string)[];
  secondaryArray?: (number | string)[];
  resultArray?: (number | string)[];
  primaryLabel?: string;
  secondaryLabel?: string;
  resultLabel?: string;
  highlights?: Record<number, CellHighlightRole>;
  secondaryHighlights?: Record<number, CellHighlightRole>;
  resultHighlights?: Record<number, CellHighlightRole>;
  pointers: PointerMarker[];
  // Specialized overlays
  barMode?: boolean; // Container With Most Water / Trapping Rain Water
  waterPerIndex?: number[]; // Trapping Rain Water
  activeWaterBounds?: { left: number; right: number; height: number } | null; // Container With Most Water
  dnfRegions?: { low: number; mid: number; high: number } | null; // Sort Colors
  swapSnapshot?: {
    from: number;
    to: number;
    before: (number | string)[];
    after: (number | string)[];
  } | null;
  linkedList?: {
    nodes: LinkedListNodeVis[];
    cycleEntryIndex: number | null;
    slowIndex: number | null;
    fastIndex: number | null;
    meetIndex?: number | null;
  };
  outputValue?: string;
  isComplete?: boolean;
}

export interface VaultSettings {
  theme: 'light' | 'dark';
  defaultSpeedMs: number;
}

export interface LastStudiedRef {
  topicId: string;
  problemId: string;
  mode: 'learning' | 'recall';
}
