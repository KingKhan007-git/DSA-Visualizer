import type { CellHighlightRole, LinkedListNodeVis, TraceStep } from '../../types/dsa';

export function traceLc141(values: number[], cyclePos: number): TraceStep[] {
  const safeVals = values.length > 0 ? values : [3, 2, 0, -4];
  const validCycle = cyclePos >= 0 && cyclePos < safeVals.length ? cyclePos : null;
  const nodes: LinkedListNodeVis[] = safeVals.map((val, idx) => ({
    id: idx,
    val,
    nextIndex: idx < safeVals.length - 1 ? idx + 1 : validCycle,
  }));

  const steps: TraceStep[] = [];
  let slow: number | null = nodes.length > 0 ? 0 : null;
  let fast: number | null = nodes.length > 0 ? 0 : null;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Tortoise & Hare',
    whatHappens: 'Set slow = head (node 0) and fast = head (node 0).',
    whyHappens: 'Floyd Cycle Detection moves slow by 1 step and fast by 2 steps in O(1) space.',
    nextStateHint: 'Check fast != null && fast.next != null and advance pointers.',
    variables: { slowIdx: slow, fastIdx: fast, cycleEntry: validCycle },
    pointers: [],
    linkedList: {
      nodes,
      cycleEntryIndex: validCycle,
      slowIndex: slow,
      fastIndex: fast,
      meetIndex: null,
    },
  });

  const maxGuard = nodes.length * 4 + 4;
  while (fast !== null && nodes[fast].nextIndex !== null && iter < maxGuard) {
    iter++;
    const nextSlow: number | null = slow !== null ? nodes[slow].nextIndex : null;
    const fastStep1 = nodes[fast].nextIndex;
    const nextFast = fastStep1 !== null ? nodes[fastStep1].nextIndex : null;

    slow = nextSlow;
    fast = nextFast;

    steps.push({
      stepIndex: steps.length,
      line: 7,
      iteration: iter,
      phaseLabel: 'Advance Slow (1x) & Fast (2x)',
      whatHappens: `slow -> node ${slow} (val ${slow !== null ? nodes[slow].val : 'null'}), fast -> ${fast !== null ? `node ${fast} (val ${nodes[fast].val})` : 'null'}.`,
      whyHappens: 'Relative speed inside any cycle is 1 node per step, preventing fast from jumping past slow.',
      nextStateHint: slow !== null && slow === fast ? 'slow == fast! Cycle detected.' : 'Compare slow == fast.',
      variables: {
        slowNode: slow !== null ? `${slow} (val=${nodes[slow].val})` : 'null',
        fastNode: fast !== null ? `${fast} (val=${nodes[fast].val})` : 'null',
      },
      pointers: [],
      linkedList: {
        nodes,
        cycleEntryIndex: validCycle,
        slowIndex: slow,
        fastIndex: fast,
        meetIndex: null,
      },
    });

    if (slow !== null && slow === fast) {
      steps.push({
        stepIndex: steps.length,
        line: 9,
        iteration: iter,
        phaseLabel: 'Cycle Detected!',
        whatHappens: `slow == fast at node ${slow} (val ${nodes[slow].val}). Return true.`,
        whyHappens: 'In a finite acyclic list, fast can never meet slow after starting together; collision proves a cycle.',
        nextStateHint: 'Algorithm complete.',
        variables: { slowNode: slow, fastNode: fast, hasCycle: true },
        pointers: [],
        linkedList: {
          nodes,
          cycleEntryIndex: validCycle,
          slowIndex: slow,
          fastIndex: fast,
          meetIndex: slow,
        },
        outputValue: 'true',
        isComplete: true,
      });
      return steps;
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 12,
    iteration: iter,
    phaseLabel: 'Reached Tail (No Cycle)',
    whatHappens: 'fast or fast.next is null. Return false.',
    whyHappens: 'Reaching null means the linked list terminates cleanly without looping.',
    nextStateHint: 'Algorithm complete.',
    variables: { slowNode: slow, fastNode: fast, hasCycle: false },
    pointers: [],
    linkedList: {
      nodes,
      cycleEntryIndex: validCycle,
      slowIndex: slow,
      fastIndex: fast,
      meetIndex: null,
    },
    outputValue: 'false',
    isComplete: true,
  });

  return steps;
}

export function traceLc876(values: number[]): TraceStep[] {
  const safeVals = values.length > 0 ? values : [1, 2, 3, 4, 5, 6];
  const nodes: LinkedListNodeVis[] = safeVals.map((val, idx) => ({
    id: idx,
    val,
    nextIndex: idx < safeVals.length - 1 ? idx + 1 : null,
  }));

  const steps: TraceStep[] = [];
  let slow = 0;
  let fast: number | null = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Pointers',
    whatHappens: `Set slow = head (node 0, val ${nodes[0].val}) and fast = head (node 0, val ${nodes[0].val}).`,
    whyHappens: 'Moving fast twice as fast as slow places slow at the exact middle when fast hits the end.',
    nextStateHint: 'Loop while fast != null && fast.next != null.',
    variables: { slowIdx: slow, fastIdx: fast },
    pointers: [],
    linkedList: {
      nodes,
      cycleEntryIndex: null,
      slowIndex: slow,
      fastIndex: fast,
    },
  });

  while (fast !== null && nodes[fast].nextIndex !== null) {
    iter++;
    slow = nodes[slow].nextIndex!;
    const step1: number = nodes[fast].nextIndex!;
    fast = nodes[step1].nextIndex;

    steps.push({
      stepIndex: steps.length,
      line: 7,
      iteration: iter,
      phaseLabel: 'Advance Slow (+1) & Fast (+2)',
      whatHappens: `slow -> node ${slow} (val ${nodes[slow].val}), fast -> ${fast !== null ? `node ${fast} (val ${nodes[fast].val})` : 'null'}.`,
      whyHappens: 'Each iteration advances slow halfway through fast’s jump.',
      nextStateHint:
        fast !== null && nodes[fast].nextIndex !== null
          ? 'fast can still jump 2 steps; continue.'
          : 'fast reached tail or null; return slow.',
      variables: {
        slowNode: `${slow} (val=${nodes[slow].val})`,
        fastNode: fast !== null ? `${fast} (val=${nodes[fast].val})` : 'null',
      },
      pointers: [],
      linkedList: {
        nodes,
        cycleEntryIndex: null,
        slowIndex: slow,
        fastIndex: fast,
      },
    });
  }

  steps.push({
    stepIndex: steps.length,
    line: 9,
    iteration: iter,
    phaseLabel: 'Middle Node Found',
    whatHappens: `Return slow = node ${slow} (val ${nodes[slow].val}).`,
    whyHappens: 'For odd length, slow sits on the exact center; for even length, starting both at head yields the second middle node.',
    nextStateHint: 'Algorithm complete.',
    variables: { middleIndex: slow, middleVal: nodes[slow].val },
    pointers: [],
    linkedList: {
      nodes,
      cycleEntryIndex: null,
      slowIndex: slow,
      fastIndex: fast,
      meetIndex: slow,
    },
    outputValue: `Node(${nodes[slow].val}) at index ${slow}`,
    isComplete: true,
  });

  return steps;
}

export function traceLc88(rawNums1Core: number[], rawNums2: number[]): TraceStep[] {
  const nums1Core = [...rawNums1Core].sort((a, b) => a - b);
  const nums2 = [...rawNums2].sort((a, b) => a - b);
  const m = nums1Core.length;
  const n = nums2.length;
  const dest = [...nums1Core, ...new Array(n).fill(0)];

  const steps: TraceStep[] = [];
  let i = m - 1;
  let j = n - 1;
  let k = m + n - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 5,
    iteration: 0,
    phaseLabel: 'Initialize Backward Merge Pointers',
    whatHappens: `Set i = ${i} (end of nums1 data), j = ${j} (end of nums2), k = ${k} (end of nums1 buffer).`,
    whyHappens: 'Merging backward into the zero-padded buffer avoids overwriting unread elements in nums1[0..m-1].',
    nextStateHint: 'While j >= 0, place max(nums1[i], nums2[j]) at dest[k].',
    variables: { m, n, i, j, k },
    array: [...dest],
    secondaryArray: [...nums2],
    resultArray: [...nums1Core],
    primaryLabel: 'nums1 (Destination Buffer, length m + n)',
    secondaryLabel: 'nums2 (Source B, length n)',
    resultLabel: 'nums1 Initial Data (length m)',
    pointers: [
      ...(i >= 0 ? [{ name: 'i', index: i, color: 'blue' as const, arrayTarget: 'primary' as const }] : []),
      ...(k >= 0 ? [{ name: 'k', index: k, color: 'amber' as const, arrayTarget: 'primary' as const }] : []),
      ...(j >= 0 ? [{ name: 'j', index: j, color: 'emerald' as const, arrayTarget: 'secondary' as const }] : []),
    ],
  });

  while (j >= 0) {
    iter++;
    const pickFrom1 = i >= 0 && dest[i] > nums2[j];
    steps.push({
      stepIndex: steps.length,
      line: 7,
      iteration: iter,
      phaseLabel: 'Compare Largest Remaining Elements',
      whatHappens:
        i >= 0
          ? `Compare nums1[i=${i}] (${dest[i]}) vs nums2[j=${j}] (${nums2[j]}). ${pickFrom1 ? 'nums1[i] is larger.' : 'nums2[j] is larger or equal.'}`
          : `i = -1 (nums1 exhausted). Take remaining nums2[j=${j}] (${nums2[j]}).`,
      whyHappens: 'Placing the largest remaining element at k preserves ascending sorted order from right to left.',
      nextStateHint: pickFrom1 ? `Write nums1[${i}] into nums1[${k}].` : `Write nums2[${j}] into nums1[${k}].`,
      variables: {
        i,
        j,
        k,
        'nums1[i]': i >= 0 ? dest[i] : null,
        'nums2[j]': nums2[j],
      },
      array: [...dest],
      secondaryArray: [...nums2],
      resultArray: [...nums1Core],
      primaryLabel: 'nums1 (Destination Buffer, length m + n)',
      secondaryLabel: 'nums2 (Source B, length n)',
      resultLabel: 'nums1 Initial Data (length m)',
      highlights: { ...(i >= 0 ? { [i]: 'compare' } : {}), [k]: 'pivot' },
      secondaryHighlights: { [j]: 'compare' },
      pointers: [
        ...(i >= 0 ? [{ name: 'i', index: i, color: 'blue' as const, arrayTarget: 'primary' as const }] : []),
        { name: 'k', index: k, color: 'amber' as const, arrayTarget: 'primary' as const },
        { name: 'j', index: j, color: 'emerald' as const, arrayTarget: 'secondary' as const },
      ],
    });

    if (pickFrom1) {
      dest[k] = dest[i];
      const writtenK = k;
      const usedI = i;
      k--;
      i--;
      steps.push({
        stepIndex: steps.length,
        line: 8,
        iteration: iter,
        phaseLabel: 'Write From nums1[i]',
        whatHappens: `Wrote ${dest[writtenK]} from nums1[${usedI}] -> nums1[${writtenK}]. Now i = ${i}, k = ${k}.`,
        whyHappens: 'Consumed largest remaining value from nums1 and shifted write slot left.',
        nextStateHint: j >= 0 ? 'Continue merging while j >= 0.' : 'j < 0, merge complete!',
        variables: { i, j, k },
        array: [...dest],
        secondaryArray: [...nums2],
        resultArray: [...nums1Core],
        primaryLabel: 'nums1 (Destination Buffer, length m + n)',
        secondaryLabel: 'nums2 (Source B, length n)',
        resultLabel: 'nums1 Initial Data (length m)',
        highlights: { [writtenK]: 'write' },
        pointers: [
          ...(i >= 0 ? [{ name: 'i', index: i, color: 'blue' as const, arrayTarget: 'primary' as const }] : []),
          ...(k >= 0 ? [{ name: 'k', index: k, color: 'amber' as const, arrayTarget: 'primary' as const }] : []),
          { name: 'j', index: j, color: 'emerald' as const, arrayTarget: 'secondary' as const },
        ],
      });
    } else {
      dest[k] = nums2[j];
      const writtenK = k;
      const usedJ = j;
      k--;
      j--;
      steps.push({
        stepIndex: steps.length,
        line: 10,
        iteration: iter,
        phaseLabel: 'Write From nums2[j]',
        whatHappens: `Wrote ${dest[writtenK]} from nums2[${usedJ}] -> nums1[${writtenK}]. Now j = ${j}, k = ${k}.`,
        whyHappens: 'Consumed largest remaining value from nums2 and shifted write slot left.',
        nextStateHint: j >= 0 ? 'Continue merging while j >= 0.' : 'j < 0, merge complete!',
        variables: { i, j, k },
        array: [...dest],
        secondaryArray: [...nums2],
        resultArray: [...nums1Core],
        primaryLabel: 'nums1 (Destination Buffer, length m + n)',
        secondaryLabel: 'nums2 (Source B, length n)',
        resultLabel: 'nums1 Initial Data (length m)',
        highlights: { [writtenK]: 'write' },
        secondaryHighlights: { [usedJ]: 'discard' },
        pointers: [
          ...(i >= 0 ? [{ name: 'i', index: i, color: 'blue' as const, arrayTarget: 'primary' as const }] : []),
          ...(k >= 0 ? [{ name: 'k', index: k, color: 'amber' as const, arrayTarget: 'primary' as const }] : []),
          ...(j >= 0 ? [{ name: 'j', index: j, color: 'emerald' as const, arrayTarget: 'secondary' as const }] : []),
        ],
      });
    }
  }

  const allSorted: Record<number, CellHighlightRole> = {};
  dest.forEach((_, idx) => (allSorted[idx] = 'sorted'));
  steps.push({
    stepIndex: steps.length,
    line: 12,
    iteration: iter,
    phaseLabel: 'Merge Complete',
    whatHappens: `All nums2 elements merged. nums1 = [${dest.join(', ')}].`,
    whyHappens: 'Any elements left in nums1[0..i] are already smaller and in sorted order.',
    nextStateHint: 'Algorithm complete.',
    variables: { i, j, k },
    array: [...dest],
    secondaryArray: [...nums2],
    resultArray: [...nums1Core],
    primaryLabel: 'nums1 (Merged Result)',
    secondaryLabel: 'nums2 (Consumed)',
    resultLabel: 'nums1 Initial Data',
    highlights: allSorted,
    pointers: [],
    outputValue: `[${dest.join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc75(inputNums: number[]): TraceStep[] {
  const nums = inputNums.map((v) => (v === 0 || v === 1 || v === 2 ? v : Math.abs(v) % 3));
  const steps: TraceStep[] = [];
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 5,
    iteration: 0,
    phaseLabel: 'Initialize 3-Way Partition',
    whatHappens: `low = 0, mid = 0, high = ${high}. Unknown region is [0..${high}].`,
    whyHappens: 'Invariant: [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..n-1]=2.',
    nextStateHint: 'Inspect nums[mid] while mid <= high.',
    variables: { low, mid, high },
    array: [...nums],
    dnfRegions: { low, mid, high },
    pointers: nums.length > 0
      ? [
          { name: 'low', index: low, color: 'blue' },
          { name: 'mid', index: mid, color: 'amber' },
          { name: 'high', index: high, color: 'rose' },
        ]
      : [],
  });

  while (mid <= high) {
    iter++;
    const val = nums[mid];
    if (val === 0) {
      const oldLow = low;
      const oldMid = mid;
      const tmp = nums[low];
      nums[low] = nums[mid];
      nums[mid] = tmp;
      low++;
      mid++;
      steps.push({
        stepIndex: steps.length,
        line: 8,
        iteration: iter,
        phaseLabel: 'Value 0 -> Swap(low, mid)',
        whatHappens: `nums[${oldMid}] == 0. Swapped index ${oldLow} and ${oldMid}, advanced low -> ${low}, mid -> ${mid}.`,
        whyHappens: 'Moves 0 into the 0s zone [0..low-1]. Both low and mid advance because nums[oldLow] was already inspected (guaranteed 1 or oldLow == oldMid).',
        nextStateHint: mid <= high ? `Next inspect nums[${mid}].` : 'mid > high, done.',
        variables: { low, mid, high, inspectedVal: 0 },
        array: [...nums],
        dnfRegions: { low, mid, high },
        highlights: { [oldLow]: 'swap', [oldMid]: 'swap' },
        pointers: [
          { name: 'low', index: Math.min(low, nums.length - 1), color: 'blue' },
          { name: 'mid', index: Math.min(mid, nums.length - 1), color: 'amber' },
          { name: 'high', index: Math.max(0, high), color: 'rose' },
        ],
      });
    } else if (val === 1) {
      const oldMid = mid;
      mid++;
      steps.push({
        stepIndex: steps.length,
        line: 14,
        iteration: iter,
        phaseLabel: 'Value 1 -> Advance mid',
        whatHappens: `nums[${oldMid}] == 1. Keep in middle zone and advance mid -> ${mid}.`,
        whyHappens: '1s belong between low and mid; no swap is needed.',
        nextStateHint: mid <= high ? `Next inspect nums[${mid}].` : 'mid > high, done.',
        variables: { low, mid, high, inspectedVal: 1 },
        array: [...nums],
        dnfRegions: { low, mid, high },
        highlights: { [oldMid]: 'sorted' },
        pointers: [
          { name: 'low', index: Math.min(low, nums.length - 1), color: 'blue' },
          { name: 'mid', index: Math.min(mid, nums.length - 1), color: 'amber' },
          { name: 'high', index: Math.max(0, high), color: 'rose' },
        ],
      });
    } else {
      const oldMid = mid;
      const oldHigh = high;
      const tmp = nums[mid];
      nums[mid] = nums[high];
      nums[high] = tmp;
      high--;
      steps.push({
        stepIndex: steps.length,
        line: 16,
        iteration: iter,
        phaseLabel: 'Value 2 -> Swap(mid, high) [mid Stays!]',
        whatHappens: `nums[${oldMid}] == 2. Swapped index ${oldMid} and ${oldHigh}, shrunk high -> ${high}. mid stays at ${mid}!`,
        whyHappens: 'CRITICAL: The value brought from nums[high] was in the uninspected zone (it could be 0, 1, or 2), so mid MUST NOT advance until we inspect it next!',
        nextStateHint: mid <= high ? `Re-inspect nums[${mid}] (newly swapped value ${nums[mid]}).` : 'mid > high, done.',
        variables: { low, mid, high, inspectedVal: 2, swappedIn: nums[oldMid] },
        array: [...nums],
        dnfRegions: { low, mid, high },
        highlights: { [oldMid]: 'swap', [oldHigh]: 'swap' },
        pointers: [
          { name: 'low', index: Math.min(low, nums.length - 1), color: 'blue' },
          { name: 'mid', index: Math.min(mid, nums.length - 1), color: 'amber' },
          { name: 'high', index: Math.max(0, high), color: 'rose' },
        ],
      });
    }
  }

  const allSorted: Record<number, CellHighlightRole> = {};
  nums.forEach((_, idx) => (allSorted[idx] = 'sorted'));
  steps.push({
    stepIndex: steps.length,
    line: 21,
    iteration: iter,
    phaseLabel: 'Three-Way Partition Complete',
    whatHappens: `mid (${mid}) > high (${high}). Sorted colors: [${nums.join(', ')}].`,
    whyHappens: 'Unknown zone [mid..high] is empty, meaning all 0s, 1s, and 2s are partitioned in one O(n) pass.',
    nextStateHint: 'Algorithm complete.',
    variables: { low, mid, high },
    array: [...nums],
    dnfRegions: { low, mid, high },
    highlights: allSorted,
    pointers: [],
    outputValue: `[${nums.join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc881(inputPeople: number[], limit: number): TraceStep[] {
  const people = [...inputPeople].sort((a, b) => a - b);
  const steps: TraceStep[] = [];
  let light = 0;
  let heavy = people.length - 1;
  let boats = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 3,
    iteration: 0,
    phaseLabel: 'Sort People Ascending',
    whatHappens: `Sorted weights: [${people.join(', ')}], limit = ${limit}. Set light = 0, heavy = ${heavy}, boats = 0.`,
    whyHappens: 'Sorting aligns the lightest and heaviest remaining people for greedy pairing.',
    nextStateHint: 'Check if people[light] + people[heavy] <= limit.',
    variables: { light, heavy, limit, boats },
    array: [...people],
    highlights: people.length > 0 ? { [light]: 'compare', [heavy]: 'compare' } : {},
    pointers: people.length > 0
      ? [
          { name: 'light', index: light, color: 'blue' },
          { name: 'heavy', index: heavy, color: 'emerald' },
        ]
      : [],
  });

  while (light <= heavy) {
    iter++;
    const pairWeight = people[light] + people[heavy];
    const canPair = light !== heavy && pairWeight <= limit;
    const single = light === heavy;

    steps.push({
      stepIndex: steps.length,
      line: 8,
      iteration: iter,
      phaseLabel: single ? 'Last Person Boards Solo' : canPair ? 'Pair Light + Heavy' : 'Heavy Rides Solo',
      whatHappens: single
        ? `light == heavy == ${light} (weight ${people[heavy]}). Fits in 1 boat.`
        : canPair
          ? `people[${light}] (${people[light]}) + people[${heavy}] (${people[heavy]}) = ${pairWeight} <= ${limit}. Pair both!`
          : `people[${light}] (${people[light]}) + people[${heavy}] (${people[heavy]}) = ${pairWeight} > ${limit}. Heavy person (${people[heavy]}) rides alone.`,
      whyHappens: canPair
        ? 'Pairing the heaviest person with the lightest uses leftover boat capacity optimally.'
        : 'If the lightest person cannot share a boat with the heaviest, nobody can — so the heaviest must ride alone.',
      nextStateHint: 'Increment boats, decrement heavy (and increment light if paired).',
      variables: { light, heavy, limit, pairWeight, boats },
      array: [...people],
      highlights: {
        [light]: canPair ? 'match' : 'compare',
        [heavy]: single || !canPair ? 'write' : 'match',
      },
      pointers: [
        { name: 'light', index: light, color: 'blue' },
        { name: 'heavy', index: heavy, color: 'emerald' },
      ],
    });

    if (people[light] + people[heavy] <= limit) {
      light++;
    }
    heavy--;
    boats++;

    steps.push({
      stepIndex: steps.length,
      line: 12,
      iteration: iter,
      phaseLabel: 'Launch Boat',
      whatHappens: `Boat #${boats} launched. Updated: light = ${light}, heavy = ${heavy}.`,
      whyHappens: 'Assigned people are removed from the remaining pool.',
      nextStateHint: light <= heavy ? 'Evaluate next heaviest person.' : 'All people rescued!',
      variables: { light, heavy, boats, limit },
      array: [...people],
      pointers: light <= heavy
        ? [
            { name: 'light', index: light, color: 'blue' },
            { name: 'heavy', index: heavy, color: 'emerald' },
          ]
        : [],
    });
  }

  steps.push({
    stepIndex: steps.length,
    line: 14,
    iteration: iter,
    phaseLabel: 'Minimum Boats Found',
    whatHappens: `All people assigned. Minimum boats required = ${boats}.`,
    whyHappens: 'Greedy pairing guarantees fewest boats in O(n log n) time.',
    nextStateHint: 'Algorithm complete.',
    variables: { boats, limit },
    array: [...people],
    pointers: [],
    outputValue: String(boats),
    isComplete: true,
  });

  return steps;
}
