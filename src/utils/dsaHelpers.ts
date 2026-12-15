import type { ProblemItem } from '../types/dsa';

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T00:00:00`);
  base.setDate(base.getDate() + days);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStudyStreak(activity: Record<string, number>): number {
  let streak = 0;
  const today = todayIsoDate();
  let cursor = today;
  // If no activity today yet, allow streak ending yesterday
  if (!activity[cursor]) {
    cursor = addDaysIso(today, -1);
  }
  while (activity[cursor] && activity[cursor] > 0) {
    streak++;
    cursor = addDaysIso(cursor, -1);
  }
  return streak;
}

export function getLast7DaysActivity(activity: Record<string, number>): { day: string; date: string; actions: number }[] {
  const days: { day: string; date: string; actions: number }[] = [];
  const today = todayIsoDate();
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let offset = -6; offset <= 0; offset++) {
    const iso = addDaysIso(today, offset);
    const dt = new Date(`${iso}T00:00:00`);
    days.push({
      day: labels[dt.getDay()],
      date: iso.slice(5),
      actions: activity[iso] ?? 0,
    });
  }
  return days;
}

export function parseNumberArray(raw: string): number[] | null {
  const cleaned = raw.replace(/[[\]\s]+/g, ' ').trim();
  if (!cleaned) return [];
  const parts = raw
    .replace(/[[\]]/g, '')
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => Number.isNaN(n))) return null;
  return nums;
}

export function parseCharArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inside = trimmed.slice(1, -1);
    const parts = inside
      .split(',')
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter((s) => s.length > 0);
    if (parts.length > 0) return parts.map((p) => p[0]);
  }
  return trimmed.split('').filter((ch) => ch !== '\n' && ch !== '\r');
}

export interface RecallAnalysisResult {
  score: number;
  hasMethodSignature: boolean;
  matchedChecks: string[];
  missingConditions: string[];
  potentialIssues: string[];
  lineDiffSummary: { userLines: number; refLines: number };
}

function stripCommentsAndSpaces(code: string): string {
  return code
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function analyzeJavaRecall(userCode: string, problem: ProblemItem): RecallAnalysisResult {
  const cleanUser = stripCommentsAndSpaces(userCode);
  const cleanRef = stripCommentsAndSpaces(problem.javaCode);

  const matchedChecks: string[] = [];
  const missingConditions: string[] = [];
  const potentialIssues: string[] = [];

  if (cleanUser.length < 25) {
    return {
      score: 0,
      hasMethodSignature: false,
      matchedChecks: [],
      missingConditions: ['Implementation is empty or incomplete. Write your full Java method before submitting.'],
      potentialIssues: ['No loop or return logic detected.'],
      lineDiffSummary: {
        userLines: userCode.split('\n').length,
        refLines: problem.javaCode.split('\n').length,
      },
    };
  }

  // Extract method name from reference
  const methodMatch = problem.javaCode.match(/public\s+[\w<>[\]]+\s+(\w+)\s*\(/);
  const methodName = methodMatch ? methodMatch[1] : '';
  const hasMethodSignature = methodName ? cleanUser.includes(methodName) : true;
  if (hasMethodSignature && methodName) {
    matchedChecks.push(`Method signature '${methodName}(...)' present`);
  } else if (methodName) {
    missingConditions.push(`Expected LeetCode method '${methodName}(...)'`);
  }

  // Check problem-specific invariants & key conditions
  const checks: { test: () => boolean; passMsg: string; failMsg: string; onlyIfRefHas?: RegExp }[] = [
    {
      test: () => /\bwhile\b|\bfor\b/.test(cleanUser),
      passMsg: 'Iterative traversal loop present',
      failMsg: 'Missing iterative while/for pointer traversal loop',
    },
    {
      test: () => /Arrays\.sort/.test(cleanUser),
      passMsg: 'Input sorted with Arrays.sort(...)',
      failMsg: 'Missing Arrays.sort(...) before applying two-pointer scan',
      onlyIfRefHas: /Arrays\.sort/,
    },
    {
      test: () => /<=\s*heavy|<=\s*high|<=\s*right/.test(cleanUser) || !/<=\s*(heavy|high)/.test(cleanRef),
      passMsg: 'Inclusive boundary check (<=) preserved',
      failMsg: 'Loop boundary should use <= (not <) so the final middle element is inspected',
      onlyIfRefHas: /while\s*\([^)]*<=\s*(heavy|high)/,
    },
    {
      test: () => /<\s*right|<\s*fast/.test(cleanUser) || !/while\s*\(\s*left\s*<\s*right/.test(cleanRef),
      passMsg: 'Distinct opposite-pointer loop condition (left < right)',
      failMsg: 'Use strict left < right condition to avoid pairing the same index or crossing boundaries',
      onlyIfRefHas: /while\s*\(\s*left\s*<\s*right/,
    },
    {
      test: () => /fast\s*!=\s*null\s*&&\s*fast\.next\s*!=\s*null/.test(cleanUser),
      passMsg: 'Safe fast.next null guard before 2-step jump',
      failMsg: 'Missing null guard: fast != null && fast.next != null before fast.next.next',
      onlyIfRefHas: /fast\s*!=\s*null\s*&&\s*fast\.next\s*!=\s*null/,
    },
    {
      test: () => /\(long\)/.test(cleanUser),
      passMsg: '64-bit (long) cast protects against integer overflow',
      failMsg: 'Missing (long) cast when summing 4 integers up to 10^9',
      onlyIfRefHas: /\(long\)/,
    },
    {
      test: () => /isLetterOrDigit/.test(cleanUser) || /Character\./.test(cleanUser),
      passMsg: 'Alphanumeric / case normalization check included',
      failMsg: 'Missing Character.isLetterOrDigit / toLowerCase normalization',
      onlyIfRefHas: /isLetterOrDigit/,
    },
    {
      test: () => /write\s*-\s*2/.test(cleanUser),
      passMsg: 'Compares against nums[write - 2] in compacted prefix',
      failMsg: 'Should compare against nums[write - 2] (not nums[read - 2])',
      onlyIfRefHas: /write\s*-\s*2/,
    },
    {
      test: () => /==\s*nums\[[^\]]+\s*-\s*1\]|==\s*nums\[[^\]]+\s*\+\s*1\]/.test(cleanUser),
      passMsg: 'Duplicate skipping logic present',
      failMsg: 'Missing duplicate-skipping guard on outer or inner pointers',
      onlyIfRefHas: /nums\[left\s*\+\s*1\]/,
    },
    {
      test: () => /leftMax/.test(cleanUser) && /rightMax/.test(cleanUser),
      passMsg: 'Tracks both leftMax and rightMax running heights',
      failMsg: 'Need both leftMax and rightMax running boundaries to compute trapped water',
      onlyIfRefHas: /leftMax[\s\S]*rightMax/,
    },
    {
      test: () => /\breturn\b/.test(cleanUser) || /void\s+/.test(cleanRef),
      passMsg: 'Return / in-place void contract satisfied',
      failMsg: 'Missing return statement',
    },
  ];

  for (const check of checks) {
    if (check.onlyIfRefHas && !check.onlyIfRefHas.test(cleanRef)) continue;
    if (check.test()) {
      matchedChecks.push(check.passMsg);
    } else {
      missingConditions.push(check.failMsg);
    }
  }

  // Problem-specific bug heuristics
  if (problem.id === 'lc-75') {
    const elseBlock = cleanUser.split('else').pop() ?? '';
    if (/mid\s*\+\+/.test(elseBlock)) {
      potentialIssues.push('Possible bug in Sort Colors: mid++ inside the high-swap branch skips inspecting the swapped element!');
    }
  }
  if (problem.id === 'lc-167' && !/left\s*\+\s*1/.test(cleanUser)) {
    potentialIssues.push('Two Sum II requires 1-indexed positions (left + 1, right + 1).');
  }
  if (problem.id === 'lc-88' && /for\s*\(\s*int\s+\w+\s*=\s*0/.test(cleanUser)) {
    potentialIssues.push('Merging forward from index 0 risks overwriting unmerged nums1 elements; prefer backward merge from m + n - 1.');
  }
  if (problem.id === 'lc-141' && /slow\.val\s*==\s*fast\.val/.test(cleanUser)) {
    potentialIssues.push('Compare node references (slow == fast), not node values (slow.val == fast.val).');
  }
  if (/HashMap|HashSet/.test(cleanUser) && /O\(1\)/.test(problem.spaceComplexity)) {
    potentialIssues.push('Using HashMap/HashSet consumes O(n) extra space, whereas optimal Two Pointers runs in O(1) space.');
  }

  const totalChecks = matchedChecks.length + missingConditions.length;
  const rawScore = totalChecks > 0 ? Math.round((matchedChecks.length / totalChecks) * 100) : 50;
  const penalty = potentialIssues.length * 15;
  const score = Math.max(0, Math.min(100, rawScore - penalty));

  return {
    score,
    hasMethodSignature,
    matchedChecks,
    missingConditions,
    potentialIssues,
    lineDiffSummary: {
      userLines: userCode.split('\n').length,
      refLines: problem.javaCode.split('\n').length,
    },
  };
}
