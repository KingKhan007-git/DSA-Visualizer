import type { CellHighlightRole, TraceStep } from '../../types/dsa';

function buildCyclicSortSteps(
  inputNums: number[],
  mode: 'std-1-to-n' | 'std-0-to-n-1' | 'lc-268' | 'lc-448' | 'lc-442' | 'lc-645' | 'lc-41'
): TraceStep[] {
  const nums = [...inputNums];
  const n = nums.length;
  const steps: TraceStep[] = [];
  const isZeroBased = mode === 'std-0-to-n-1' || mode === 'lc-268';
  let i = 0;
  let iter = 0;
  const maxSteps = Math.max(40, n * 6);

  const getCorrectIdx = (val: number) => (isZeroBased ? val : val - 1);
  const inBounds = (val: number) => {
    const ci = getCorrectIdx(val);
    return ci >= 0 && ci < n;
  };

  steps.push({
    stepIndex: 0,
    line: 3,
    iteration: 0,
    phaseLabel: 'Initialize Pointer i',
    whatHappens: `Start at i = 0 on array [${nums.join(', ')}].`,
    whyHappens: isZeroBased
      ? 'For values 0..n-1 (or 0..n), each valid value v belongs at index v.'
      : 'For values 1..n, each valid value v belongs at index v - 1.',
    nextStateHint: n > 0 ? 'Inspect nums[0] and compute correctIndex.' : 'Empty array.',
    variables: { i, n, correctIndex: n > 0 ? getCorrectIdx(nums[0]) : null },
    array: [...nums],
    highlights: n > 0 ? { 0: 'compare' } : {},
    pointers: n > 0 ? [{ name: 'i', index: 0, color: 'blue' }] : [],
  });

  while (i < n && iter < maxSteps) {
    iter++;
    const val = nums[i];
    const correctIndex = getCorrectIdx(val);
    const valid = inBounds(val);
    const needsSwap = valid && nums[i] !== nums[correctIndex];

    const inspectHighlights: Record<number, CellHighlightRole> = { [i]: 'compare' };
    if (valid && correctIndex !== i) {
      inspectHighlights[correctIndex] = needsSwap ? 'pivot' : 'sorted';
    }

    steps.push({
      stepIndex: steps.length,
      line: 5,
      iteration: iter,
      phaseLabel: 'Compute correctIndex',
      whatHappens: `i = ${i}, nums[${i}] = ${val} -> correctIndex = ${correctIndex}${
        !valid ? ' (out of bounds — skip)' : needsSwap ? ` (nums[${correctIndex}] = ${nums[correctIndex]} != ${val})` : ' (already placed or duplicate)'
      }.`,
      whyHappens: isZeroBased
        ? 'Target index equals nums[i] when range starts at 0.'
        : 'Target index equals nums[i] - 1 when range starts at 1.',
      nextStateHint: needsSwap
        ? `Swap nums[${i}] and nums[${correctIndex}] (do NOT increment i yet).`
        : `Increment i from ${i} to ${i + 1}.`,
      variables: {
        i,
        'nums[i]': val,
        correctIndex,
        inRange: valid,
        'nums[correctIndex]': valid ? nums[correctIndex] : null,
      },
      array: [...nums],
      highlights: inspectHighlights,
      pointers: [
        { name: 'i', index: i, color: 'blue' },
        ...(valid && correctIndex !== i
          ? [{ name: 'target', index: correctIndex, color: 'amber' as const }]
          : []),
      ],
    });

    if (needsSwap) {
      const before = [...nums];
      const tmp = nums[i];
      nums[i] = nums[correctIndex];
      nums[correctIndex] = tmp;
      const after = [...nums];

      steps.push({
        stepIndex: steps.length,
        line: 7,
        iteration: iter,
        phaseLabel: `Swap(${i}, ${correctIndex}) — Keep i at ${i}`,
        whatHappens: `Swapped nums[${i}] (${before[i]}) with nums[${correctIndex}] (${before[correctIndex]}). Now nums[${i}] = ${nums[i]} and nums[${correctIndex}] = ${nums[correctIndex]}.`,
        whyHappens:
          'We do NOT increment i after swapping because the newly arrived value at index i may not be in its own correct index yet.',
        nextStateHint: `Re-evaluate index i = ${i} with new value ${nums[i]}.`,
        variables: {
          i,
          swappedValue: before[i],
          arrivedAtI: nums[i],
          correctIndex,
        },
        array: [...nums],
        highlights: { [i]: 'swap', [correctIndex]: 'write' },
        swapSnapshot: { from: i, to: correctIndex, before, after },
        pointers: [
          { name: 'i', index: i, color: 'blue' },
          { name: 'placed', index: correctIndex, color: 'emerald' },
        ],
      });
    } else {
      const prevI = i;
      i++;
      const hl: Record<number, CellHighlightRole> = {
        [prevI]: valid && nums[prevI] === (isZeroBased ? prevI : prevI + 1) ? 'sorted' : 'discard',
      };
      if (i < n) hl[i] = 'compare';
      steps.push({
        stepIndex: steps.length,
        line: 11,
        iteration: iter,
        phaseLabel: valid ? 'Already Placed / Duplicate -> i++' : 'Out of Range -> i++',
        whatHappens: !valid
          ? `nums[${prevI}] = ${val} is outside [0..${n - 1}] / [1..${n}]. Advance i -> ${i}.`
          : prevI === correctIndex
            ? `nums[${prevI}] = ${val} is already at its correct index ${prevI}. Advance i -> ${i}.`
            : `nums[${correctIndex}] already holds ${val} (duplicate detected). Advance i -> ${i} to avoid infinite loop.`,
        whyHappens:
          'Checking nums[i] != nums[correctIndex] guarantees termination when duplicates exist or values are out of range.',
        nextStateHint: i < n ? `Inspect next index i = ${i}.` : 'Placement phase complete; scan for result.',
        variables: { i, prevI, 'nums[prevI]': val },
        array: [...nums],
        highlights: hl,
        pointers: i < n ? [{ name: 'i', index: i, color: 'blue' }] : [],
      });
    }
  }

  // Phase 2: Post-placement scan depending on problem mode
  if (mode === 'std-1-to-n' || mode === 'std-0-to-n-1') {
    const allSorted: Record<number, CellHighlightRole> = {};
    nums.forEach((v, idx) => {
      allSorted[idx] = v === (isZeroBased ? idx : idx + 1) ? 'sorted' : 'pivot';
    });
    steps.push({
      stepIndex: steps.length,
      line: 12,
      iteration: iter + 1,
      phaseLabel: 'Cyclic Sort Complete',
      whatHappens: `In-place placement finished: [${nums.join(', ')}].`,
      whyHappens: 'Every in-range element was swapped into its canonical index in O(n) total swaps.',
      nextStateHint: 'Algorithm complete.',
      variables: { sorted: `[${nums.join(', ')}]` },
      array: [...nums],
      highlights: allSorted,
      pointers: [],
      outputValue: `[${nums.join(', ')}]`,
      isComplete: true,
    });
    return steps;
  }

  if (mode === 'lc-268') {
    for (let j = 0; j < n; j++) {
      iter++;
      const mismatch = nums[j] !== j;
      steps.push({
        stepIndex: steps.length,
        line: mismatch ? 16 : 14,
        iteration: iter,
        phaseLabel: mismatch ? 'Missing Number Found!' : `Scan Index j = ${j}`,
        whatHappens: mismatch
          ? `nums[${j}] (${nums[j]}) != ${j}! Index ${j} has no matching value -> return ${j}.`
          : `nums[${j}] == ${j} (matches index). Continue scanning.`,
        whyHappens: 'After placing 0..n-1 at their matching indices, the first mismatched index equals the missing number.',
        nextStateHint: mismatch ? 'Algorithm complete.' : 'Check next index.',
        variables: { j, 'nums[j]': nums[j], expected: j },
        array: [...nums],
        highlights: { [j]: mismatch ? 'match' : 'sorted' },
        pointers: [{ name: 'j', index: j, color: mismatch ? 'emerald' : 'blue' }],
        ...(mismatch ? { outputValue: String(j), isComplete: true } : {}),
      });
      if (mismatch) return steps;
    }
    steps.push({
      stepIndex: steps.length,
      line: 19,
      iteration: iter + 1,
      phaseLabel: 'Missing Number is n',
      whatHappens: `All indices 0..${n - 1} matched! Return n = ${n}.`,
      whyHappens: 'When 0..n-1 are all present, the only missing number in [0, n] is n.',
      nextStateHint: 'Algorithm complete.',
      variables: { missing: n },
      array: [...nums],
      pointers: [],
      outputValue: String(n),
      isComplete: true,
    });
    return steps;
  }

  if (mode === 'lc-448') {
    const missing: number[] = [];
    for (let j = 0; j < n; j++) {
      iter++;
      const mismatch = nums[j] !== j + 1;
      if (mismatch) missing.push(j + 1);
      steps.push({
        stepIndex: steps.length,
        line: mismatch ? 17 : 15,
        iteration: iter,
        phaseLabel: mismatch ? `Found Disappeared: ${j + 1}` : `Verify Index j = ${j}`,
        whatHappens: mismatch
          ? `nums[${j}] (${nums[j]}) != ${j + 1}. Add missing number ${j + 1}.`
          : `nums[${j}] == ${j + 1} (present).`,
        whyHappens: 'Index j expects value j + 1; any mismatch means j + 1 never existed in nums.',
        nextStateHint: j + 1 < n ? 'Scan next index.' : 'Return collected missing list.',
        variables: { j, 'nums[j]': nums[j], expected: j + 1, missing: JSON.stringify(missing) },
        array: [...nums],
        highlights: { [j]: mismatch ? 'swap' : 'sorted' },
        pointers: [{ name: 'j', index: j, color: mismatch ? 'amber' : 'blue' }],
      });
    }
    steps.push({
      stepIndex: steps.length,
      line: 20,
      iteration: iter + 1,
      phaseLabel: 'All Disappeared Numbers Found',
      whatHappens: `Return missing numbers: [${missing.join(', ')}].`,
      whyHappens: 'Single O(n) scan collected every absent value in [1, n].',
      nextStateHint: 'Algorithm complete.',
      variables: { missing: JSON.stringify(missing) },
      array: [...nums],
      pointers: [],
      outputValue: `[${missing.join(', ')}]`,
      isComplete: true,
    });
    return steps;
  }

  if (mode === 'lc-442') {
    const duplicates: number[] = [];
    for (let j = 0; j < n; j++) {
      iter++;
      const mismatch = nums[j] !== j + 1;
      if (mismatch) duplicates.push(nums[j]);
      steps.push({
        stepIndex: steps.length,
        line: mismatch ? 17 : 15,
        iteration: iter,
        phaseLabel: mismatch ? `Found Duplicate: ${nums[j]}` : `Verify Index j = ${j}`,
        whatHappens: mismatch
          ? `nums[${j}] (${nums[j]}) != ${j + 1}. Value ${nums[j]} is a duplicate!`
          : `nums[${j}] == ${j + 1} (unique home).`,
        whyHappens: 'The first copy of each value sits at index val - 1; extra copies remain at mismatched slots.',
        nextStateHint: j + 1 < n ? 'Scan next index.' : 'Return duplicate list.',
        variables: { j, 'nums[j]': nums[j], expected: j + 1, duplicates: JSON.stringify(duplicates) },
        array: [...nums],
        highlights: { [j]: mismatch ? 'swap' : 'sorted' },
        pointers: [{ name: 'j', index: j, color: mismatch ? 'amber' : 'blue' }],
      });
    }
    steps.push({
      stepIndex: steps.length,
      line: 20,
      iteration: iter + 1,
      phaseLabel: 'All Duplicates Found',
      whatHappens: `Return duplicates: [${duplicates.join(', ')}].`,
      whyHappens: 'Collected every extra duplicate without sorting or HashSet.',
      nextStateHint: 'Algorithm complete.',
      variables: { duplicates: JSON.stringify(duplicates) },
      array: [...nums],
      pointers: [],
      outputValue: `[${duplicates.join(', ')}]`,
      isComplete: true,
    });
    return steps;
  }

  if (mode === 'lc-645') {
    for (let j = 0; j < n; j++) {
      iter++;
      const mismatch = nums[j] !== j + 1;
      steps.push({
        stepIndex: steps.length,
        line: mismatch ? 16 : 14,
        iteration: iter,
        phaseLabel: mismatch ? 'Set Mismatch Found!' : `Verify Index j = ${j}`,
        whatHappens: mismatch
          ? `nums[${j}] (${nums[j]}) != ${j + 1} -> Duplicate = ${nums[j]}, Missing = ${j + 1}.`
          : `nums[${j}] == ${j + 1} (correct).`,
        whyHappens: 'At the mismatched index j, nums[j] is the repeated number and j + 1 is the missing number.',
        nextStateHint: mismatch ? 'Algorithm complete.' : 'Check next index.',
        variables: {
          j,
          'nums[j]': nums[j],
          expected: j + 1,
          ...(mismatch ? { duplicate: nums[j], missing: j + 1 } : {}),
        },
        array: [...nums],
        highlights: { [j]: mismatch ? 'match' : 'sorted' },
        pointers: [{ name: 'j', index: j, color: mismatch ? 'emerald' : 'blue' }],
        ...(mismatch ? { outputValue: `[${nums[j]}, ${j + 1}]`, isComplete: true } : {}),
      });
      if (mismatch) return steps;
    }
    steps.push({
      stepIndex: steps.length,
      line: 19,
      iteration: iter + 1,
      phaseLabel: 'No Mismatch Found',
      whatHappens: 'Return [-1, -1].',
      whyHappens: 'Input contained no duplicate/missing pair.',
      nextStateHint: 'Algorithm complete.',
      variables: {},
      array: [...nums],
      pointers: [],
      outputValue: '[-1, -1]',
      isComplete: true,
    });
    return steps;
  }

  // lc-41: First Missing Positive
  for (let j = 0; j < n; j++) {
    iter++;
    const mismatch = nums[j] !== j + 1;
    steps.push({
      stepIndex: steps.length,
      line: mismatch ? 16 : 14,
      iteration: iter,
      phaseLabel: mismatch ? `First Missing Positive: ${j + 1}` : `Verify Index j = ${j}`,
      whatHappens: mismatch
        ? `nums[${j}] (${nums[j]}) != ${j + 1} -> First missing positive is ${j + 1}!`
        : `nums[${j}] == ${j + 1} (present).`,
      whyHappens: 'After placing every positive number in [1..n] at index val - 1, the first index j with nums[j] != j + 1 gives the smallest missing positive j + 1.',
      nextStateHint: mismatch ? 'Algorithm complete.' : 'Scan next index.',
      variables: { j, 'nums[j]': nums[j], expected: j + 1 },
      array: [...nums],
      highlights: { [j]: mismatch ? 'match' : 'sorted' },
      pointers: [{ name: 'j', index: j, color: mismatch ? 'emerald' : 'blue' }],
      ...(mismatch ? { outputValue: String(j + 1), isComplete: true } : {}),
    });
    if (mismatch) return steps;
  }

  steps.push({
    stepIndex: steps.length,
    line: 19,
    iteration: iter + 1,
    phaseLabel: `First Missing Positive: ${n + 1}`,
    whatHappens: `All numbers 1..${n} are present! Return n + 1 = ${n + 1}.`,
    whyHappens: 'When 1..n fill every slot, the smallest absent positive integer is n + 1.',
    nextStateHint: 'Algorithm complete.',
    variables: { result: n + 1 },
    array: [...nums],
    pointers: [],
    outputValue: String(n + 1),
    isComplete: true,
  });
  return steps;
}

export function traceStandardCyclic1ToN(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'std-1-to-n');
}

export function traceStandardCyclic0ToNMinus1(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'std-0-to-n-1');
}

export function traceLc268(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'lc-268');
}

export function traceLc448(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'lc-448');
}

export function traceLc442(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'lc-442');
}

export function traceLc645(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'lc-645');
}

export function traceLc41(nums: number[]): TraceStep[] {
  return buildCyclicSortSteps(nums, 'lc-41');
}

export function traceLc287(inputNums: number[]): TraceStep[] {
  // Ensure valid index jumps even on custom inputs: clamp to [0..n-1] if needed
  const raw = inputNums.length >= 2 ? [...inputNums] : [1, 3, 4, 2, 2];
  const n = raw.length;
  const nums = raw.map((v) => (v >= 0 && v < n ? v : Math.abs(v) % (n - 1) + 1));
  const steps: TraceStep[] = [];

  let slow = 0;
  let fast = 0;
  let iter = 0;
  const maxGuard = n * 4 + 6;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Phase 1: Initialize Slow & Fast at 0',
    whatHappens: 'Set slow = 0, fast = 0. Treat array values as next pointers: index -> nums[index].',
    whyHappens:
      'LC 287 forbids modifying nums. Viewing index -> nums[index] turns the duplicate number into a cycle entrance reachable from index 0.',
    nextStateHint: 'Enter do-while loop: slow = nums[slow], fast = nums[nums[fast]].',
    variables: { phase: 'Phase 1 (Cycle Meet)', slow, fast, 'nums[slow]': nums[slow], 'nums[fast]': nums[fast] },
    array: [...nums],
    highlights: { 0: 'compare' },
    pointers: [
      { name: 'slow', index: 0, color: 'blue' },
      { name: 'fast', index: 0, color: 'emerald' },
    ],
  });

  // Phase 1: Tortoise & Hare meet inside cycle
  do {
    iter++;
    const prevSlow = slow;
    const prevFast = fast;
    const fastMid = nums[fast];
    slow = nums[slow];
    fast = nums[fastMid];

    const met = slow === fast;
    steps.push({
      stepIndex: steps.length,
      line: met ? 8 : 7,
      iteration: iter,
      phaseLabel: met ? 'Phase 1 Complete: Pointers Met!' : 'Phase 1: Slow (+1) & Fast (+2)',
      whatHappens: `slow: ${prevSlow} -> nums[${prevSlow}] = ${slow} | fast: ${prevFast} -> ${fastMid} -> nums[${fastMid}] = ${fast}.${
        met ? ' Collision inside cycle!' : ''
      }`,
      whyHappens: met
        ? 'Slow and fast met inside the cycle. Note: this meeting point is inside the cycle, NOT necessarily the duplicate yet — Phase 2 finds the cycle entrance.'
        : 'Slow takes 1 hop (nums[slow]) and fast takes 2 hops (nums[nums[fast]]), guaranteeing they collide inside the cycle.',
      nextStateHint: met
        ? 'Phase 2: Reset slow = 0 and keep fast at meeting point.'
        : 'Continue Phase 1 until slow == fast.',
      variables: {
        phase: 'Phase 1',
        slow,
        fast,
        fastMidHop: fastMid,
        met,
      },
      array: [...nums],
      highlights: met ? { [slow]: 'match' } : { [slow]: 'compare', [fast]: 'write' },
      pointers: [
        { name: 'slow', index: slow, color: 'blue' },
        { name: 'fast', index: fast, color: 'emerald' },
      ],
    });
  } while (slow !== fast && iter < maxGuard);

  // Phase 2: Reset slow = 0, keep fast at meeting point
  slow = 0;
  steps.push({
    stepIndex: steps.length,
    line: 10,
    iteration: iter,
    phaseLabel: 'Phase 2: Reset slow = 0',
    whatHappens: `Reset slow = 0 while keeping fast at meeting point ${fast}.`,
    whyHappens:
      'Distance from index 0 to the cycle entrance equals the remaining distance from the Phase 1 meeting point to the cycle entrance (modulo cycle length).',
    nextStateHint: 'Move both slow and fast 1 step at a time until slow == fast.',
    variables: { phase: 'Phase 2 (Find Entrance)', slow, fast },
    array: [...nums],
    highlights: { [slow]: 'compare', [fast]: 'pivot' },
    pointers: [
      { name: 'slow', index: slow, color: 'blue' },
      { name: 'fast', index: fast, color: 'emerald' },
    ],
  });

  while (slow !== fast && iter < maxGuard * 2) {
    iter++;
    const prevSlow = slow;
    const prevFast = fast;
    slow = nums[slow];
    fast = nums[fast];
    const found = slow === fast;

    steps.push({
      stepIndex: steps.length,
      line: found ? 15 : 13,
      iteration: iter,
      phaseLabel: found ? `Phase 2 Complete: Duplicate = ${slow}` : 'Phase 2: Advance Both (+1)',
      whatHappens: `slow: ${prevSlow} -> ${slow} | fast: ${prevFast} -> ${fast}.${
        found ? ` Both arrived at cycle entrance ${slow}!` : ''
      }`,
      whyHappens: found
        ? 'Two distinct pointers reached the same node simultaneously — that node index is the duplicate number!'
        : 'Advancing both by 1 hop brings them to the cycle entrance at the exact same iteration.',
      nextStateHint: found ? 'Algorithm complete.' : 'Continue Phase 2 until slow == fast.',
      variables: { phase: 'Phase 2', slow, fast },
      array: [...nums],
      highlights: found ? { [slow]: 'match' } : { [slow]: 'compare', [fast]: 'write' },
      pointers: [
        { name: 'slow', index: slow, color: 'blue' },
        { name: 'fast', index: fast, color: 'emerald' },
      ],
      ...(found ? { outputValue: String(slow), isComplete: true } : {}),
    });
    if (found) return steps;
  }

  steps.push({
    stepIndex: steps.length,
    line: 15,
    iteration: iter,
    phaseLabel: `Duplicate Found: ${slow}`,
    whatHappens: `Return slow = ${slow}.`,
    whyHappens: 'Cycle entrance corresponds to the repeated value in nums.',
    nextStateHint: 'Algorithm complete.',
    variables: { duplicate: slow },
    array: [...nums],
    highlights: { [slow]: 'match' },
    pointers: [
      { name: 'slow', index: slow, color: 'blue' },
      { name: 'fast', index: fast, color: 'emerald' },
    ],
    outputValue: String(slow),
    isComplete: true,
  });

  return steps;
}
