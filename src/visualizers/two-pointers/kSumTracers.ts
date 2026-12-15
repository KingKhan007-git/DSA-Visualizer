import type { TraceStep } from '../../types/dsa';

export function traceLc15(inputNums: number[]): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const res: number[][] = [];
  const steps: TraceStep[] = [];
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Sort Input Array',
    whatHappens: `Sorted nums = [${nums.join(', ')}].`,
    whyHappens: 'Sorting groups duplicate values together and enables monotonic opposite-direction pointer steering.',
    nextStateHint: 'Fix outer anchor i and sweep left/right.',
    variables: { i: null, left: null, right: null, found: 0 },
    array: [...nums],
    pointers: [],
  });

  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) {
      steps.push({
        stepIndex: steps.length,
        line: 6,
        iteration: iter,
        phaseLabel: 'Early Prune (nums[i] > 0)',
        whatHappens: `nums[${i}] = ${nums[i]} > 0. Break out of loop.`,
        whyHappens: 'Since the array is sorted, all elements from i onward are positive and cannot sum to 0.',
        nextStateHint: 'Return accumulated triplets.',
        variables: { i, 'nums[i]': nums[i], found: res.length },
        array: [...nums],
        highlights: { [i]: 'discard' },
        pointers: [{ name: 'i', index: i, color: 'violet' }],
      });
      break;
    }

    if (i > 0 && nums[i] === nums[i - 1]) {
      steps.push({
        stepIndex: steps.length,
        line: 7,
        iteration: iter,
        phaseLabel: 'Skip Duplicate Anchor i',
        whatHappens: `nums[${i}] (${nums[i]}) == nums[${i - 1}]. Skip i to avoid duplicate triplets.`,
        whyHappens: 'All triplets starting with this value were already explored at index ' + (i - 1) + '.',
        nextStateHint: 'Advance i to next distinct value.',
        variables: { i, 'nums[i]': nums[i], found: res.length },
        array: [...nums],
        highlights: { [i]: 'discard', [i - 1]: 'pivot' },
        pointers: [{ name: 'i', index: i, color: 'violet' }],
      });
      continue;
    }

    let left = i + 1;
    let right = nums.length - 1;

    while (left < right) {
      iter++;
      const sum = nums[i] + nums[left] + nums[right];
      steps.push({
        stepIndex: steps.length,
        line: 11,
        iteration: iter,
        phaseLabel: 'Evaluate Triplet Sum',
        whatHappens: `sum = ${nums[i]} + ${nums[left]} + ${nums[right]} = ${sum}.`,
        whyHappens: 'Test whether anchored nums[i] plus pair (left, right) equals 0.',
        nextStateHint: sum === 0 ? 'Match! Record triplet and skip duplicates.' : sum < 0 ? 'sum < 0: move left++.' : 'sum > 0: move right--.',
        variables: { i, left, right, sum, triplets: JSON.stringify(res) },
        array: [...nums],
        highlights: { [i]: 'pivot', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'i', index: i, color: 'violet' },
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });

      if (sum === 0) {
        res.push([nums[i], nums[left], nums[right]]);
        steps.push({
          stepIndex: steps.length,
          line: 13,
          iteration: iter,
          phaseLabel: 'Triplet Found!',
          whatHappens: `Recorded [${nums[i]}, ${nums[left]}, ${nums[right]}]. Total found: ${res.length}.`,
          whyHappens: 'Triplet sums to 0 with distinct indices.',
          nextStateHint: 'Skip duplicate left/right values and move both inward.',
          variables: { i, left, right, sum, triplets: JSON.stringify(res) },
          array: [...nums],
          highlights: { [i]: 'match', [left]: 'match', [right]: 'match' },
          pointers: [
            { name: 'i', index: i, color: 'violet' },
            { name: 'left', index: left, color: 'blue' },
            { name: 'right', index: right, color: 'emerald' },
          ],
        });

        while (left < right && nums[left] === nums[left + 1]) left++;
        while (left < right && nums[right] === nums[right - 1]) right--;
        left++;
        right--;
      } else if (sum < 0) {
        left++;
        steps.push({
          stepIndex: steps.length,
          line: 19,
          iteration: iter,
          phaseLabel: 'Advance Left',
          whatHappens: `sum < 0 -> increment left to ${left}.`,
          whyHappens: 'Need a larger number to bring sum up toward 0.',
          nextStateHint: left < right ? 'Re-evaluate triplet.' : 'Done with anchor i.',
          variables: { i, left, right, sum },
          array: [...nums],
          highlights: { [i]: 'pivot', [left]: 'compare', [right]: 'compare' },
          pointers: [
            { name: 'i', index: i, color: 'violet' },
            { name: 'left', index: left, color: 'blue' },
            { name: 'right', index: right, color: 'emerald' },
          ],
        });
      } else {
        right--;
        steps.push({
          stepIndex: steps.length,
          line: 21,
          iteration: iter,
          phaseLabel: 'Retreat Right',
          whatHappens: `sum > 0 -> decrement right to ${right}.`,
          whyHappens: 'Need a smaller number to bring sum down toward 0.',
          nextStateHint: left < right ? 'Re-evaluate triplet.' : 'Done with anchor i.',
          variables: { i, left, right, sum },
          array: [...nums],
          highlights: { [i]: 'pivot', [left]: 'compare', [right]: 'compare' },
          pointers: [
            { name: 'i', index: i, color: 'violet' },
            { name: 'left', index: left, color: 'blue' },
            { name: 'right', index: right, color: 'emerald' },
          ],
        });
      }
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 25,
    iteration: iter,
    phaseLabel: 'All Unique Triplets Collected',
    whatHappens: `Return ${res.length} unique triplets: ${JSON.stringify(res)}.`,
    whyHappens: 'All anchors and distinct inner pairs have been checked in O(n²) time.',
    nextStateHint: 'Algorithm complete.',
    variables: { totalTriplets: res.length },
    array: [...nums],
    pointers: [],
    outputValue: JSON.stringify(res),
    isComplete: true,
  });

  return steps;
}

export function traceLc16(inputNums: number[], target: number): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const steps: TraceStep[] = [];
  if (nums.length < 3) {
    return [
      {
        stepIndex: 0,
        line: 3,
        iteration: 0,
        phaseLabel: 'Need >= 3 Numbers',
        whatHappens: 'Array must have at least 3 integers.',
        whyHappens: '3Sum Closest requires 3 distinct indices.',
        nextStateHint: 'Provide 3+ numbers.',
        variables: { length: nums.length },
        array: [...nums],
        pointers: [],
        outputValue: 'N/A',
        isComplete: true,
      },
    ];
  }

  let closest = nums[0] + nums[1] + nums[2];
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Sort & Seed Closest',
    whatHappens: `Sorted: [${nums.join(', ')}]. Seed closest = ${nums[0]} + ${nums[1]} + ${nums[2]} = ${closest}.`,
    whyHappens: 'Seeding with a real triplet avoids sentinel integer overflow issues.',
    nextStateHint: 'Fix i and sweep left/right toward target.',
    variables: { closest, target, diff: Math.abs(closest - target) },
    array: [...nums],
    pointers: [],
  });

  for (let i = 0; i < nums.length - 2; i++) {
    let left = i + 1;
    let right = nums.length - 1;
    while (left < right) {
      iter++;
      const sum = nums[i] + nums[left] + nums[right];
      const improved = Math.abs(sum - target) < Math.abs(closest - target);
      if (improved) closest = sum;

      steps.push({
        stepIndex: steps.length,
        line: improved ? 11 : 9,
        iteration: iter,
        phaseLabel: improved ? 'New Closest Sum!' : 'Evaluate Triplet Sum',
        whatHappens: `sum = ${nums[i]} + ${nums[left]} + ${nums[right]} = ${sum} (|${sum} - ${target}| = ${Math.abs(sum - target)}). closest = ${closest}.`,
        whyHappens: improved
          ? 'This triplet is strictly closer to target than any previous candidate.'
          : 'Not closer than current best, so keep closest unchanged and steer pointers.',
        nextStateHint: sum === target ? 'Exact target match!' : sum < target ? 'sum < target -> left++.' : 'sum > target -> right--.',
        variables: { i, left, right, sum, target, closest, bestDiff: Math.abs(closest - target) },
        array: [...nums],
        highlights: { [i]: 'pivot', [left]: improved ? 'match' : 'compare', [right]: improved ? 'match' : 'compare' },
        pointers: [
          { name: 'i', index: i, color: 'violet' },
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });

      if (sum === target) {
        steps.push({
          stepIndex: steps.length,
          line: 14,
          iteration: iter,
          phaseLabel: 'Exact Target Hit',
          whatHappens: `sum == target (${target}). Return ${sum} immediately.`,
          whyHappens: 'Distance 0 cannot be improved.',
          nextStateHint: 'Algorithm complete.',
          variables: { closest: sum, target },
          array: [...nums],
          highlights: { [i]: 'match', [left]: 'match', [right]: 'match' },
          pointers: [],
          outputValue: String(sum),
          isComplete: true,
        });
        return steps;
      } else if (sum < target) {
        left++;
      } else {
        right--;
      }
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 22,
    iteration: iter,
    phaseLabel: 'Closest Sum Found',
    whatHappens: `All anchors explored. Return closest = ${closest}.`,
    whyHappens: 'Optimal O(n²) sweep completed.',
    nextStateHint: 'Algorithm complete.',
    variables: { closest, target },
    array: [...nums],
    pointers: [],
    outputValue: String(closest),
    isComplete: true,
  });

  return steps;
}

export function traceLc18(inputNums: number[], target: number): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const res: number[][] = [];
  const steps: TraceStep[] = [];
  const n = nums.length;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Sort Input Array',
    whatHappens: `Sorted: [${nums.join(', ')}], target = ${target}.`,
    whyHappens: 'Fix two outer anchors (i, j) and solve inner 2-Sum with opposite pointers.',
    nextStateHint: 'Begin outer loops for i and j.',
    variables: { target, found: 0 },
    array: [...nums],
    pointers: [],
  });

  for (let i = 0; i < n - 3; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      steps.push({
        stepIndex: steps.length,
        line: 7,
        iteration: iter,
        phaseLabel: 'Skip Duplicate i',
        whatHappens: `nums[${i}] == nums[${i - 1}] (${nums[i]}). Skip duplicate i.`,
        whyHappens: 'Prevents emitting duplicate quadruplets.',
        nextStateHint: 'Advance i.',
        variables: { i, target },
        array: [...nums],
        highlights: { [i]: 'discard' },
        pointers: [{ name: 'i', index: i, color: 'violet' }],
      });
      continue;
    }

    for (let j = i + 1; j < n - 2; j++) {
      if (j > i + 1 && nums[j] === nums[j - 1]) {
        steps.push({
          stepIndex: steps.length,
          line: 9,
          iteration: iter,
          phaseLabel: 'Skip Duplicate j',
          whatHappens: `nums[${j}] == nums[${j - 1}] (${nums[j]}). Skip duplicate j.`,
          whyHappens: 'Prevents duplicate quadruplets sharing the same (nums[i], nums[j]).',
          nextStateHint: 'Advance j.',
          variables: { i, j, target },
          array: [...nums],
          highlights: { [i]: 'pivot', [j]: 'discard' },
          pointers: [
            { name: 'i', index: i, color: 'violet' },
            { name: 'j', index: j, color: 'cyan' },
          ],
        });
        continue;
      }

      let left = j + 1;
      let right = n - 1;
      while (left < right) {
        iter++;
        const sum = nums[i] + nums[j] + nums[left] + nums[right];
        steps.push({
          stepIndex: steps.length,
          line: 13,
          iteration: iter,
          phaseLabel: 'Evaluate 4Sum (long)',
          whatHappens: `sum = ${nums[i]} + ${nums[j]} + ${nums[left]} + ${nums[right]} = ${sum} (target = ${target}).`,
          whyHappens: 'Java uses 64-bit long to prevent overflow on large values up to 10^9.',
          nextStateHint: sum === target ? 'Quadruplet matched!' : sum < target ? 'sum < target -> left++.' : 'sum > target -> right--.',
          variables: { i, j, left, right, sum, target, quadruplets: JSON.stringify(res) },
          array: [...nums],
          highlights: { [i]: 'pivot', [j]: 'pivot', [left]: 'compare', [right]: 'compare' },
          pointers: [
            { name: 'i', index: i, color: 'violet' },
            { name: 'j', index: j, color: 'cyan' },
            { name: 'left', index: left, color: 'blue' },
            { name: 'right', index: right, color: 'emerald' },
          ],
        });

        if (sum === target) {
          res.push([nums[i], nums[j], nums[left], nums[right]]);
          steps.push({
            stepIndex: steps.length,
            line: 15,
            iteration: iter,
            phaseLabel: 'Quadruplet Recorded',
            whatHappens: `Added [${nums[i]}, ${nums[j]}, ${nums[left]}, ${nums[right]}].`,
            whyHappens: 'Skip duplicate left/right values before advancing both pointers inward.',
            nextStateHint: 'Continue inner sweep.',
            variables: { i, j, left, right, quadruplets: JSON.stringify(res) },
            array: [...nums],
            highlights: { [i]: 'match', [j]: 'match', [left]: 'match', [right]: 'match' },
            pointers: [
              { name: 'i', index: i, color: 'violet' },
              { name: 'j', index: j, color: 'cyan' },
              { name: 'left', index: left, color: 'blue' },
              { name: 'right', index: right, color: 'emerald' },
            ],
          });

          while (left < right && nums[left] === nums[left + 1]) left++;
          while (left < right && nums[right] === nums[right - 1]) right--;
          left++;
          right--;
        } else if (sum < target) {
          left++;
        } else {
          right--;
        }
      }
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 28,
    iteration: iter,
    phaseLabel: '4Sum Complete',
    whatHappens: `Returned ${res.length} unique quadruplets: ${JSON.stringify(res)}.`,
    whyHappens: 'All distinct 4-tuples checked in O(n³) time.',
    nextStateHint: 'Algorithm complete.',
    variables: { totalQuadruplets: res.length },
    array: [...nums],
    pointers: [],
    outputValue: JSON.stringify(res),
    isComplete: true,
  });

  return steps;
}
