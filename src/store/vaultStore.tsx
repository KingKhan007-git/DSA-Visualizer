import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { DEFAULT_TOPICS } from '../data/topics/topicsData';
import { ALL_DEFAULT_PATTERNS } from '../data/patterns';
import { DEFAULT_PROBLEMS } from '../data/problems';
import { addDaysIso, todayIsoDate } from '../utils/dsaHelpers';
import type {
  LastStudiedRef,
  PatternItem,
  ProblemItem,
  ProblemProgress,
  ProblemStatus,
  RevisionIntervalDays,
  TopicItem,
  TopicNote,
  TopicStatus,
  VaultSettings,
} from '../types/dsa';

const STORAGE_KEYS = {
  topics: 'dsa-vault-v1:topics',
  patterns: 'dsa-vault-v1:patterns',
  customProblems: 'dsa-vault-v1:custom-problems',
  editedProblems: 'dsa-vault-v1:edited-problems',
  deletedProblemIds: 'dsa-vault-v1:deleted-problem-ids',
  progress: 'dsa-vault-v1:progress',
  notes: 'dsa-vault-v1:topic-notes',
  activity: 'dsa-vault-v1:activity',
  settings: 'dsa-vault-v1:settings',
  lastStudied: 'dsa-vault-v1:last-studied',
  cyclicSortSeeded: 'dsa-vault-v1:cyclic-sort-v1',
};

const CYCLIC_SORT_IDS = new Set(['lc-268', 'lc-448', 'lc-442', 'lc-287', 'lc-645', 'lc-41']);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function createDefaultProgress(problemId?: string): ProblemProgress {
  // Two Pointers is already completed in user's learning journey,
  // but we do NOT mark problems as solved_independently without real solves;
  // we initialize Two Pointers problems realistically as 'learning' or 'needs_revision'
  // except a sensible baseline so analytics & revision center feel realistic while respecting the rule:
  // "Do not count merely viewing code as independently solved."
  const isTwoPointers = problemId?.startsWith('lc-');
  return {
    status: isTwoPointers ? 'learning' : 'not_started',
    lastAttemptedAt: null,
    attempts: 0,
    independentSolveCount: 0,
    neededHint: false,
    confidence: 3,
    revisionIntervalDays: 3,
    nextRevisionDate: null,
    recallDraftCode: '',
    customNotes: '',
    revisionHistory: [],
  };
}

function buildInitialTopics(): TopicItem[] {
  const saved = readStorage<TopicItem[] | null>(STORAGE_KEYS.topics, null);
  if (!saved) return DEFAULT_TOPICS;
  const seeded = readStorage<boolean>(STORAGE_KEYS.cyclicSortSeeded, false);
  if (seeded) return saved;
  writeStorage(STORAGE_KEYS.cyclicSortSeeded, true);
  const updatedCyclic = DEFAULT_TOPICS.find((t) => t.id === 'cyclic-sort');
  if (!updatedCyclic) return saved;
  return saved.map((t) =>
    t.id === 'cyclic-sort'
      ? {
          ...t,
          title: updatedCyclic.title,
          shortDesc: updatedCyclic.shortDesc,
          status: 'completed',
          statusNote: '6/6 completed (100%)',
        }
      : t
  );
}

function buildInitialProgressMap(): Record<string, ProblemProgress> {
  const saved = readStorage<Record<string, ProblemProgress> | null>(STORAGE_KEYS.progress, null);
  const today = todayIsoDate();
  if (saved) {
    let changed = false;
    const merged = { ...saved };
    for (const cid of CYCLIC_SORT_IDS) {
      if (!merged[cid]) {
        merged[cid] = {
          status: 'solved_independently',
          lastAttemptedAt: today,
          attempts: 1,
          independentSolveCount: 1,
          neededHint: false,
          confidence: 5,
          revisionIntervalDays: 7,
          nextRevisionDate: addDaysIso(today, 7),
          recallDraftCode: '',
          customNotes: '',
          revisionHistory: [{ date: today, outcome: 'independent', confidence: 5 }],
        };
        changed = true;
      }
    }
    return changed ? merged : saved;
  }
  const initial: Record<string, ProblemProgress> = {};
  for (const p of DEFAULT_PROBLEMS) {
    const isCyclic = CYCLIC_SORT_IDS.has(p.id);
    initial[p.id] = isCyclic
      ? {
          status: 'solved_independently',
          lastAttemptedAt: today,
          attempts: 1,
          independentSolveCount: 1,
          neededHint: false,
          confidence: 5,
          revisionIntervalDays: 7,
          nextRevisionDate: addDaysIso(today, 7),
          recallDraftCode: '',
          customNotes: '',
          revisionHistory: [{ date: today, outcome: 'independent', confidence: 5 }],
        }
      : {
          status: 'learning',
          lastAttemptedAt: today,
          attempts: 1,
          independentSolveCount: 0,
          neededHint: false,
          confidence: 3,
          revisionIntervalDays: 3,
          nextRevisionDate: addDaysIso(today, 3),
          recallDraftCode: '',
          customNotes: '',
          revisionHistory: [],
        };
  }
  return initial;
}

function buildInitialTopicNotes(): Record<string, TopicNote> {
  const saved = readStorage<Record<string, TopicNote> | null>(STORAGE_KEYS.notes, null);
  if (saved) return saved;
  const now = new Date().toISOString();
  return {
    'two-pointers': {
      topicId: 'two-pointers',
      generalNotes:
        'Two Pointers collapses O(n^2) nested loops into O(n) by proving one side of the search space can be safely discarded at each step.\n\nAlways identify WHICH direction pointers move (opposite, same read/write, slow/fast, or fixed + 2P) before writing code.',
      codeSnippets: [
        {
          id: 'tp-snip-1',
          title: 'Opposite Direction Template',
          code: `int left = 0, right = nums.length - 1;\nwhile (left < right) {\n    // evaluate (left, right)\n}`,
        },
        {
          id: 'tp-snip-2',
          title: 'Read / Write Compaction Template',
          code: `int write = 0;\nfor (int read = 0; read < nums.length; read++) {\n    if (keep(nums[read])) nums[write++] = nums[read];\n}`,
        },
      ],
      patternTricks:
        '1. Sorted + pair/triplet -> Opposite Direction or Fixed + 2P.\n2. In-place deduplication / remove / move zeroes -> Read/Write.\n3. Linked list midpoint or cycle -> Fast/Slow.\n4. Three categories (0,1,2) -> Dutch National Flag (do NOT advance mid on high swap).',
      importantKeywords: ['sorted array', 'in-place', 'O(1) space', 'triplets', 'cycle', 'relative order'],
      repeatedMistakes: [
        'Forgetting (long) cast in 4Sum (LC 18)',
        'Incrementing mid after swapping with high in Sort Colors (LC 75)',
        'Using light < heavy instead of light <= heavy in Boats to Save People (LC 881)',
      ],
      interviewExplanation:
        'Start by stating the O(n^2) brute-force baseline, explain the monotonic invariant that allows discarding candidates without backtracking, then trace a small 4-5 element example aloud.',
      updatedAt: now,
    },
    'cyclic-sort': {
      topicId: 'cyclic-sort',
      generalNotes:
        'Currently studying Cyclic Sort / Index Placement.\nCore invariant: value x belongs at index x - 1 (for 1..n) or index x (for 0..n-1).',
      codeSnippets: [],
      patternTricks: 'Only advance i++ when nums[i] is out of range OR nums[i] == nums[correctIdx].',
      importantKeywords: ['range 1 to n', 'missing number', 'duplicate', 'O(1) space'],
      repeatedMistakes: ['Advancing i right after a swap instead of re-evaluating the swapped element'],
      interviewExplanation: 'Each swap places at least one number into its final home index, bounding total swaps to O(n).',
      updatedAt: now,
    },
  };
}

interface VaultContextValue {
  topics: TopicItem[];
  patterns: PatternItem[];
  problems: ProblemItem[];
  progressMap: Record<string, ProblemProgress>;
  topicNotes: Record<string, TopicNote>;
  activity: Record<string, number>;
  settings: VaultSettings;
  lastStudied: LastStudiedRef;

  // Settings
  toggleTheme: () => void;
  setDefaultSpeedMs: (ms: number) => void;

  // Roadmap actions
  addTopic: (topic: Omit<TopicItem, 'id' | 'order'>) => void;
  updateTopic: (topicId: string, patch: Partial<TopicItem>) => void;
  setTopicStatus: (topicId: string, status: TopicStatus, statusNote?: string) => void;
  reorderTopic: (topicId: string, direction: 'up' | 'down') => void;
  deleteTopic: (topicId: string) => void;

  // Pattern actions
  addPattern: (pattern: Omit<PatternItem, 'id'>) => void;

  // Problem CRUD
  addProblem: (problem: Omit<ProblemItem, 'id'>) => ProblemItem;
  updateProblem: (problemId: string, patch: Partial<ProblemItem>) => void;
  deleteProblem: (problemId: string) => void;

  // Progress & Recall & Revision
  getProblemProgress: (problemId: string) => ProblemProgress;
  setProblemStatus: (problemId: string, status: ProblemStatus) => void;
  saveRecallDraft: (problemId: string, code: string) => void;
  saveProblemNotes: (problemId: string, notes: string) => void;
  recordRevisionOutcome: (
    problemId: string,
    outcome: 'forgot' | 'needed_hint' | 'independent' | 'mastered',
    confidence: 1 | 2 | 3 | 4 | 5,
    intervalDays: RevisionIntervalDays,
    neededHint: boolean
  ) => void;
  updateLastStudied: (ref: LastStudiedRef) => void;
  logStudyAction: (weight?: number) => void;

  // Topic Notes
  saveTopicNote: (topicId: string, note: Omit<TopicNote, 'topicId' | 'updatedAt'>) => void;

  // Two-layer Fullscreen (App Immersive + Browser Fullscreen API)
  isImmersiveFullscreen: boolean;
  enterImmersiveFullscreen: () => void;
  exitImmersiveFullscreen: () => void;
}

const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [topics, setTopics] = useState<TopicItem[]>(buildInitialTopics);
  const [customPatterns, setCustomPatterns] = useState<PatternItem[]>(() => readStorage(STORAGE_KEYS.patterns, []));
  const [customProblems, setCustomProblems] = useState<ProblemItem[]>(() =>
    readStorage(STORAGE_KEYS.customProblems, [])
  );
  const [editedProblems, setEditedProblems] = useState<Record<string, Partial<ProblemItem>>>(() =>
    readStorage(STORAGE_KEYS.editedProblems, {})
  );
  const [deletedProblemIds, setDeletedProblemIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.deletedProblemIds, [])
  );
  const [progressMap, setProgressMap] = useState<Record<string, ProblemProgress>>(buildInitialProgressMap);
  const [topicNotes, setTopicNotes] = useState<Record<string, TopicNote>>(buildInitialTopicNotes);
  const [activity, setActivity] = useState<Record<string, number>>(() => {
    const saved = readStorage<Record<string, number> | null>(STORAGE_KEYS.activity, null);
    if (saved) return saved;
    const today = todayIsoDate();
    return {
      [addDaysIso(today, -4)]: 3,
      [addDaysIso(today, -3)]: 4,
      [addDaysIso(today, -2)]: 2,
      [addDaysIso(today, -1)]: 5,
      [today]: 2,
    };
  });
  const [settings, setSettings] = useState<VaultSettings>(() =>
    readStorage(STORAGE_KEYS.settings, { theme: 'dark', defaultSpeedMs: 750 })
  );
  const [lastStudied, setLastStudied] = useState<LastStudiedRef>(() =>
    readStorage(STORAGE_KEYS.lastStudied, {
      topicId: 'two-pointers',
      problemId: 'lc-42',
      mode: 'learning',
    })
  );
  const [isImmersiveFullscreen, setIsImmersiveFullscreen] = useState(false);
  const browserFullscreenActiveRef = useRef(false);

  // Sync with browser Fullscreen API changes (e.g., pressing Escape in native fullscreen)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        browserFullscreenActiveRef.current = true;
      } else if (browserFullscreenActiveRef.current) {
        browserFullscreenActiveRef.current = false;
        setIsImmersiveFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const enterImmersiveFullscreen = useCallback(() => {
    setIsImmersiveFullscreen(true);
    if (
      typeof document !== 'undefined' &&
      document.documentElement?.requestFullscreen &&
      !document.fullscreenElement
    ) {
      try {
        const promise = document.documentElement.requestFullscreen();
        if (promise && typeof promise.then === 'function') {
          promise
            .then(() => {
              browserFullscreenActiveRef.current = true;
            })
            .catch(() => {
              // Browser fullscreen denied or unavailable; app immersive mode remains active
              browserFullscreenActiveRef.current = false;
            });
        }
      } catch {
        browserFullscreenActiveRef.current = false;
      }
    }
  }, []);

  const exitImmersiveFullscreen = useCallback(() => {
    setIsImmersiveFullscreen(false);
    if (typeof document !== 'undefined' && document.fullscreenElement && document.exitFullscreen) {
      browserFullscreenActiveRef.current = false;
      try {
        const promise = document.exitFullscreen();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {});
        }
      } catch {
        // Ignore browser exit errors
      }
    }
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => writeStorage(STORAGE_KEYS.topics, topics), [topics]);
  useEffect(() => writeStorage(STORAGE_KEYS.patterns, customPatterns), [customPatterns]);
  useEffect(() => writeStorage(STORAGE_KEYS.customProblems, customProblems), [customProblems]);
  useEffect(() => writeStorage(STORAGE_KEYS.editedProblems, editedProblems), [editedProblems]);
  useEffect(() => writeStorage(STORAGE_KEYS.deletedProblemIds, deletedProblemIds), [deletedProblemIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.progress, progressMap), [progressMap]);
  useEffect(() => writeStorage(STORAGE_KEYS.notes, topicNotes), [topicNotes]);
  useEffect(() => writeStorage(STORAGE_KEYS.activity, activity), [activity]);
  useEffect(() => writeStorage(STORAGE_KEYS.lastStudied, lastStudied), [lastStudied]);

  const patterns: PatternItem[] = [...ALL_DEFAULT_PATTERNS, ...customPatterns];

  const problems: ProblemItem[] = [
    ...DEFAULT_PROBLEMS.filter((p) => !deletedProblemIds.includes(p.id)).map((p) => ({
      ...p,
      ...(editedProblems[p.id] ?? {}),
    })),
    ...customProblems.filter((p) => !deletedProblemIds.includes(p.id)),
  ];

  const logStudyAction = useCallback((weight = 1) => {
    const today = todayIsoDate();
    setActivity((prev) => ({
      ...prev,
      [today]: (prev[today] ?? 0) + weight,
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setDefaultSpeedMs = useCallback((ms: number) => {
    setSettings((prev) => ({ ...prev, defaultSpeedMs: ms }));
  }, []);

  const addTopic = useCallback((topic: Omit<TopicItem, 'id' | 'order'>) => {
    setTopics((prev) => {
      const nextOrder = prev.length > 0 ? Math.max(...prev.map((t) => t.order)) + 1 : 1;
      const id = `${topic.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      return [...prev, { ...topic, id, order: nextOrder, isCustom: true }];
    });
  }, []);

  const updateTopic = useCallback((topicId: string, patch: Partial<TopicItem>) => {
    setTopics((prev) => prev.map((t) => (t.id === topicId ? { ...t, ...patch } : t)));
  }, []);

  const setTopicStatus = useCallback((topicId: string, status: TopicStatus, statusNote?: string) => {
    const defaultNotes: Record<TopicStatus, string> = {
      completed: 'Completed',
      in_progress: 'In progress',
      studying: 'Currently being studied',
      upcoming: 'Upcoming',
    };
    setTopics((prev) =>
      prev.map((t) =>
        t.id === topicId ? { ...t, status, statusNote: statusNote ?? defaultNotes[status] } : t
      )
    );
  }, []);

  const reorderTopic = useCallback((topicId: string, direction: 'up' | 'down') => {
    setTopics((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((t) => t.id === topicId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const tempOrder = sorted[idx].order;
      sorted[idx] = { ...sorted[idx], order: sorted[swapIdx].order };
      sorted[swapIdx] = { ...sorted[swapIdx], order: tempOrder };
      return sorted;
    });
  }, []);

  const deleteTopic = useCallback((topicId: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== topicId));
  }, []);

  const addPattern = useCallback((pattern: Omit<PatternItem, 'id'>) => {
    const id = `pat-${Date.now().toString(36)}`;
    setCustomPatterns((prev) => [...prev, { ...pattern, id, isCustom: true }]);
  }, []);

  const addProblem = useCallback((problem: Omit<ProblemItem, 'id'>): ProblemItem => {
    const id = `lc-${problem.lcNumber}-${Date.now().toString(36)}`;
    const created: ProblemItem = { ...problem, id, isCustom: true };
    setCustomProblems((prev) => [...prev, created]);
    return created;
  }, []);

  const updateProblem = useCallback((problemId: string, patch: Partial<ProblemItem>) => {
    setCustomProblems((prev) => {
      const exists = prev.some((p) => p.id === problemId);
      if (exists) {
        return prev.map((p) => (p.id === problemId ? { ...p, ...patch } : p));
      }
      return prev;
    });
    setEditedProblems((prev) => ({
      ...prev,
      [problemId]: { ...(prev[problemId] ?? {}), ...patch },
    }));
  }, []);

  const deleteProblem = useCallback((problemId: string) => {
    setDeletedProblemIds((prev) => (prev.includes(problemId) ? prev : [...prev, problemId]));
    setCustomProblems((prev) => prev.filter((p) => p.id !== problemId));
  }, []);

  const getProblemProgress = useCallback(
    (problemId: string): ProblemProgress => {
      return progressMap[problemId] ?? createDefaultProgress(problemId);
    },
    [progressMap]
  );

  const setProblemStatus = useCallback(
    (problemId: string, status: ProblemStatus) => {
      const today = todayIsoDate();
      setProgressMap((prev) => {
        const cur = prev[problemId] ?? createDefaultProgress(problemId);
        return {
          ...prev,
          [problemId]: {
            ...cur,
            status,
            lastAttemptedAt: today,
          },
        };
      });
      logStudyAction(1);
    },
    [logStudyAction]
  );

  const saveRecallDraft = useCallback((problemId: string, code: string) => {
    setProgressMap((prev) => {
      const cur = prev[problemId] ?? createDefaultProgress(problemId);
      return {
        ...prev,
        [problemId]: {
          ...cur,
          recallDraftCode: code,
        },
      };
    });
  }, []);

  const saveProblemNotes = useCallback((problemId: string, notes: string) => {
    setProgressMap((prev) => {
      const cur = prev[problemId] ?? createDefaultProgress(problemId);
      return {
        ...prev,
        [problemId]: {
          ...cur,
          customNotes: notes,
        },
      };
    });
  }, []);

  const recordRevisionOutcome = useCallback(
    (
      problemId: string,
      outcome: 'forgot' | 'needed_hint' | 'independent' | 'mastered',
      confidence: 1 | 2 | 3 | 4 | 5,
      intervalDays: RevisionIntervalDays,
      neededHint: boolean
    ) => {
      const today = todayIsoDate();
      const nextDate = addDaysIso(today, intervalDays);
      let nextStatus: ProblemStatus = 'needs_revision';
      if (outcome === 'mastered') nextStatus = 'mastered';
      else if (outcome === 'independent') nextStatus = 'solved_independently';
      else if (outcome === 'forgot' || outcome === 'needed_hint') nextStatus = 'needs_revision';

      setProgressMap((prev) => {
        const cur = prev[problemId] ?? createDefaultProgress(problemId);
        const solvedCleanly = outcome === 'independent' || outcome === 'mastered';
        return {
          ...prev,
          [problemId]: {
            ...cur,
            status: nextStatus,
            lastAttemptedAt: today,
            attempts: cur.attempts + 1,
            independentSolveCount: cur.independentSolveCount + (solvedCleanly && !neededHint ? 1 : 0),
            neededHint,
            confidence,
            revisionIntervalDays: intervalDays,
            nextRevisionDate: nextDate,
            revisionHistory: [
              { date: today, outcome, confidence },
              ...cur.revisionHistory.slice(0, 29),
            ],
          },
        };
      });
      logStudyAction(2);
    },
    [logStudyAction]
  );

  const updateLastStudied = useCallback((ref: LastStudiedRef) => {
    setLastStudied(ref);
  }, []);

  const saveTopicNote = useCallback((topicId: string, note: Omit<TopicNote, 'topicId' | 'updatedAt'>) => {
    setTopicNotes((prev) => ({
      ...prev,
      [topicId]: {
        ...note,
        topicId,
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  return (
    <VaultContext.Provider
      value={{
        topics: [...topics].sort((a, b) => a.order - b.order),
        patterns,
        problems,
        progressMap,
        topicNotes,
        activity,
        settings,
        lastStudied,
        toggleTheme,
        setDefaultSpeedMs,
        addTopic,
        updateTopic,
        setTopicStatus,
        reorderTopic,
        deleteTopic,
        addPattern,
        addProblem,
        updateProblem,
        deleteProblem,
        getProblemProgress,
        setProblemStatus,
        saveRecallDraft,
        saveProblemNotes,
        recordRevisionOutcome,
        updateLastStudied,
        logStudyAction,
        saveTopicNote,
        isImmersiveFullscreen,
        enterImmersiveFullscreen,
        exitImmersiveFullscreen,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
