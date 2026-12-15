import type { TraceStep } from '../../types/dsa';

export function traceLc167(inputNums: number[], target: number): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const steps: TraceStep[] = [];
  let left = 0;
  let right = nums.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Pointers',
    whatHappens: `Set left = 0 (value ${nums[left] ?? '—'}) and right = ${right} (value ${nums[right] ?? '—'}).`,
    whyHappens: 'In a sorted array, starting at the extremes lets us adjust the pair sum monotonically.',
    nextStateHint: 'Enter while (left < right) and compute numbers[left] + numbers[right].',
    variables: { left, right, target, sum: null },
    array: [...nums],
    highlights: nums.length >= 2 ? { [left]: 'compare', [right]: 'compare' } : {},
    pointers: nums.length >= 2
      ? [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ]
      : [],
  });

  while (left < right) {
    iter++;
    const sum = nums[left] + nums[right];
    steps.push({
      stepIndex: steps.length,
      line: 6,
      iteration: iter,
      phaseLabel: 'Evaluate Pair Sum',
      whatHappens: `Compute sum = nums[${left}] (${nums[left]}) + nums[${right}] (${nums[right]}) = ${sum}.`,
      whyHappens: 'Compare current sum against target to decide if we found the pair or which pointer to discard.',
      nextStateHint: sum === target ? 'Exact match found!' : sum < target ? 'Sum < target, so increment left.' : 'Sum > target, so decrement right.',
      variables: { left, right, target, sum },
      array: [...nums],
      highlights: { [left]: 'compare', [right]: 'compare' },
      pointers: [
        { name: 'left', index: left, color: 'blue' },
        { name: 'right', index: right, color: 'emerald' },
      ],
    });

    if (sum === target) {
      steps.push({
        stepIndex: steps.length,
        line: 8,
        iteration: iter,
        phaseLabel: 'Match Found',
        whatHappens: `sum == ${target}! Return 1-based indices [${left + 1}, ${right + 1}].`,
        whyHappens: 'Problem specifies 1-indexed return positions.',
        nextStateHint: 'Algorithm complete.',
        variables: { left, right, target, sum, result: `[${left + 1}, ${right + 1}]` },
        array: [...nums],
        highlights: { [left]: 'match', [right]: 'match' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
        outputValue: `[${left + 1}, ${right + 1}]`,
        isComplete: true,
      });
      return steps;
    } else if (sum < target) {
      const prevLeft = left;
      left++;
      steps.push({
        stepIndex: steps.length,
        line: 10,
        iteration: iter,
        phaseLabel: 'Advance Left',
        whatHappens: `Since ${sum} < ${target}, increment left from ${prevLeft} to ${left}.`,
        whyHappens: `nums[${prevLeft}] paired with even the largest element nums[${right}] is still too small, so nums[${prevLeft}] can never be part of the answer.`,
        nextStateHint: left < right ? `Next iteration checks (${left}, ${right}).` : 'Pointers met; loop terminates.',
        variables: { left, right, target, sum },
        array: [...nums],
        highlights: { [prevLeft]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    } else {
      const prevRight = right;
      right--;
      steps.push({
        stepIndex: steps.length,
        line: 12,
        iteration: iter,
        phaseLabel: 'Retreat Right',
        whatHappens: `Since ${sum} > ${target}, decrement right from ${prevRight} to ${right}.`,
        whyHappens: `nums[${prevRight}] paired with even the smallest element nums[${left}] exceeds target, so nums[${prevRight}] is eliminated.`,
        nextStateHint: left < right ? `Next iteration checks (${left}, ${right}).` : 'Pointers met; loop terminates.',
        variables: { left, right, target, sum },
        array: [...nums],
        highlights: { [prevRight]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 15,
    iteration: iter,
    phaseLabel: 'No Pair Found',
    whatHappens: 'Loop ended with left >= right. Return empty array [].',
    whyHappens: 'All candidate pairs were safely eliminated without a match.',
    nextStateHint: 'Algorithm complete.',
    variables: { left, right, target, sum: null },
    array: [...nums],
    pointers: [],
    outputValue: '[]',
    isComplete: true,
  });

  return steps;
}

function isAlphaNum(ch: string): boolean {
  return /^[a-z0-9]$/i.test(ch);
}

export function traceLc125(rawText: string): TraceStep[] {
  const chars = rawText.split('');
  const steps: TraceStep[] = [];
  let left = 0;
  let right = chars.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Ends',
    whatHappens: `Set left = 0 ('${chars[0] ?? ''}'), right = ${right} ('${chars[right] ?? ''}').`,
    whyHappens: 'Palindromes mirror symmetrically from outer boundaries inward.',
    nextStateHint: 'Skip any non-alphanumeric characters and compare.',
    variables: { left, right, length: chars.length },
    array: [...chars],
    highlights: chars.length > 0 ? { [left]: 'compare', [right]: 'compare' } : {},
    pointers: chars.length > 0
      ? [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ]
      : [],
  });

  while (left < right) {
    iter++;
    while (left < right && !isAlphaNum(chars[left])) {
      const skipped = left;
      left++;
      steps.push({
        stepIndex: steps.length,
        line: 7,
        iteration: iter,
        phaseLabel: 'Skip Non-Alphanumeric (Left)',
        whatHappens: `chars[${skipped}] = '${chars[skipped]}' is not alphanumeric; advance left to ${left}.`,
        whyHappens: 'Problem states spaces and punctuation are ignored.',
        nextStateHint: 'Continue skipping or check right pointer.',
        variables: { left, right, skippedChar: chars[skipped] },
        array: [...chars],
        highlights: { [skipped]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }

    while (left < right && !isAlphaNum(chars[right])) {
      const skipped = right;
      right--;
      steps.push({
        stepIndex: steps.length,
        line: 10,
        iteration: iter,
        phaseLabel: 'Skip Non-Alphanumeric (Right)',
        whatHappens: `chars[${skipped}] = '${chars[skipped]}' is not alphanumeric; retreat right to ${right}.`,
        whyHappens: 'Ignore punctuation and spaces from the right side too.',
        nextStateHint: 'Compare lowercased alphanumeric characters.',
        variables: { left, right, skippedChar: chars[skipped] },
        array: [...chars],
        highlights: { [skipped]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }

    if (left >= right) break;

    const cL = chars[left].toLowerCase();
    const cR = chars[right].toLowerCase();
    if (cL !== cR) {
      steps.push({
        stepIndex: steps.length,
        line: 13,
        iteration: iter,
        phaseLabel: 'Mismatch Found',
        whatHappens: `'${cL}' (index ${left}) != '${cR}' (index ${right}). Return false.`,
        whyHappens: 'Mirror characters differ after lowercasing, so the phrase cannot be a palindrome.',
        nextStateHint: 'Algorithm complete.',
        variables: { left, right, leftChar: cL, rightChar: cR },
        array: [...chars],
        highlights: { [left]: 'swap', [right]: 'swap' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
        outputValue: 'false',
        isComplete: true,
      });
      return steps;
    }

    steps.push({
      stepIndex: steps.length,
      line: 12,
      iteration: iter,
      phaseLabel: 'Mirror Match',
      whatHappens: `'${cL}' (index ${left}) == '${cR}' (index ${right}). Both match!`,
      whyHappens: 'Symmetric pair is valid; advance left++ and right-- inward.',
      nextStateHint: 'Move pointers inward.',
      variables: { left, right, leftChar: cL, rightChar: cR },
      array: [...chars],
      highlights: { [left]: 'match', [right]: 'match' },
      pointers: [
        { name: 'left', index: left, color: 'blue' },
        { name: 'right', index: right, color: 'emerald' },
      ],
    });

    left++;
    right--;
    if (left < right) {
      steps.push({
        stepIndex: steps.length,
        line: 15,
        iteration: iter,
        phaseLabel: 'Move Inward',
        whatHappens: `Advance left to ${left} and retreat right to ${right}.`,
        whyHappens: 'Check the next inner mirror pair.',
        nextStateHint: 'Next comparison step.',
        variables: { left, right },
        array: [...chars],
        highlights: { [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 18,
    iteration: iter,
    phaseLabel: 'Palindrome Verified',
    whatHappens: 'Pointers met/crossed with all alphanumeric pairs matching. Return true.',
    whyHappens: 'Every mirrored alphanumeric character matched.',
    nextStateHint: 'Algorithm complete.',
    variables: { left, right },
    array: [...chars],
    pointers: [],
    outputValue: 'true',
    isComplete: true,
  });

  return steps;
}

export function traceLc344(inputChars: string[]): TraceStep[] {
  const s = [...inputChars];
  const steps: TraceStep[] = [];
  let left = 0;
  let right = s.length - 1;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Endpoints',
    whatHappens: `Set left = 0 and right = ${right}.`,
    whyHappens: 'Reversing swaps symmetric elements from outer ends toward the center.',
    nextStateHint: 'Enter while (left < right) to swap characters.',
    variables: { left, right, temp: null },
    array: [...s],
    highlights: s.length > 0 ? { [left]: 'compare', [right]: 'compare' } : {},
    pointers: s.length > 0
      ? [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ]
      : [],
  });

  while (left < right) {
    iter++;
    const temp = s[left];
    steps.push({
      stepIndex: steps.length,
      line: 6,
      iteration: iter,
      phaseLabel: 'Save Left Char',
      whatHappens: `Store temp = s[${left}] ('${temp}') before swapping.`,
      whyHappens: 'Preserves s[left] in O(1) memory while s[right] overwrites s[left].',
      nextStateHint: `Swap s[${left}] and s[${right}].`,
      variables: { left, right, temp },
      array: [...s],
      highlights: { [left]: 'compare', [right]: 'compare' },
      pointers: [
        { name: 'left', index: left, color: 'blue' },
        { name: 'right', index: right, color: 'emerald' },
      ],
    });

    s[left] = s[right];
    s[right] = temp;
    steps.push({
      stepIndex: steps.length,
      line: 8,
      iteration: iter,
      phaseLabel: 'Swap Characters',
      whatHappens: `Swapped s[${left}] ('${s[left]}') and s[${right}] ('${s[right]}').`,
      whyHappens: 'Places both characters into their final reversed positions.',
      nextStateHint: 'Increment left and decrement right.',
      variables: { left, right, temp },
      array: [...s],
      highlights: { [left]: 'swap', [right]: 'swap' },
      pointers: [
        { name: 'left', index: left, color: 'blue' },
        { name: 'right', index: right, color: 'emerald' },
      ],
    });

    left++;
    right--;
    steps.push({
      stepIndex: steps.length,
      line: 9,
      iteration: iter,
      phaseLabel: 'Move Inward',
      whatHappens: `Move left -> ${left}, right -> ${right}.`,
      whyHappens: 'Proceed to the next inner pair.',
      nextStateHint: left < right ? 'Repeat swap for inner pair.' : 'left >= right, reversal finished.',
      variables: { left, right, temp },
      array: [...s],
      highlights: left < right ? { [left]: 'compare', [right]: 'compare' } : {},
      pointers: left <= right
        ? [
            { name: 'left', index: left, color: 'blue' },
            { name: 'right', index: right, color: 'emerald' },
          ]
        : [],
    });
  }

  const allSorted: Record<number, 'sorted'> = {};
  s.forEach((_, idx) => (allSorted[idx] = 'sorted'));
  steps.push({
    stepIndex: steps.length,
    line: 11,
    iteration: iter,
    phaseLabel: 'Reversal Complete',
    whatHappens: `Array reversed in-place: [${s.map((c) => `"${c}"`).join(', ')}].`,
    whyHappens: 'All symmetric pairs have been swapped.',
    nextStateHint: 'Algorithm complete.',
    variables: { left, right },
    array: [...s],
    highlights: allSorted,
    pointers: [],
    outputValue: JSON.stringify(s),
    isComplete: true,
  });

  return steps;
}

export function traceLc11(heights: number[]): TraceStep[] {
  const h = [...heights];
  const steps: TraceStep[] = [];
  let left = 0;
  let right = h.length - 1;
  let maxArea = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 5,
    iteration: 0,
    phaseLabel: 'Initialize Container',
    whatHappens: `Set left = 0, right = ${right}, maxArea = 0.`,
    whyHappens: 'Start at maximum possible width so only taller inner walls need to be explored.',
    nextStateHint: 'Compute width * min(height[left], height[right]).',
    variables: { left, right, maxArea, width: null, minHeight: null, area: null },
    array: [...h],
    barMode: true,
    activeWaterBounds: null,
    highlights: h.length >= 2 ? { [left]: 'compare', [right]: 'compare' } : {},
    pointers: h.length >= 2
      ? [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ]
      : [],
  });

  while (left < right) {
    iter++;
    const width = right - left;
    const minHeight = Math.min(h[left], h[right]);
    const area = width * minHeight;
    const prevMax = maxArea;
    maxArea = Math.max(maxArea, area);

    steps.push({
      stepIndex: steps.length,
      line: 9,
      iteration: iter,
      phaseLabel: 'Evaluate Area',
      whatHappens: `width = ${width}, minHeight = min(${h[left]}, ${h[right]}) = ${minHeight} -> area = ${area}. maxArea = ${maxArea}${area > prevMax ? ' (new best!)' : ''}.`,
      whyHappens: 'Water spills over the shorter wall, so container height is bounded by min(height[left], height[right]).',
      nextStateHint: h[left] < h[right] ? 'height[left] < height[right]: move left++.' : 'height[right] <= height[left]: move right--.',
      variables: { left, right, width, minHeight, area, maxArea },
      array: [...h],
      barMode: true,
      activeWaterBounds: { left, right, height: minHeight },
      highlights: { [left]: area > prevMax ? 'match' : 'compare', [right]: area > prevMax ? 'match' : 'compare' },
      pointers: [
        { name: 'left', index: left, color: 'blue' },
        { name: 'right', index: right, color: 'emerald' },
      ],
    });

    if (h[left] < h[right]) {
      const oldLeft = left;
      left++;
      steps.push({
        stepIndex: steps.length,
        line: 11,
        iteration: iter,
        phaseLabel: 'Discard Shorter Left Wall',
        whatHappens: `height[${oldLeft}] (${h[oldLeft]}) < height[${right}] (${h[right]}): advance left to ${left}.`,
        whyHappens: 'Keeping the shorter wall while shrinking width can never produce a larger area.',
        nextStateHint: left < right ? 'Evaluate next container.' : 'Pointers met.',
        variables: { left, right, maxArea },
        array: [...h],
        barMode: true,
        activeWaterBounds: null,
        highlights: { [oldLeft]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    } else {
      const oldRight = right;
      right--;
      steps.push({
        stepIndex: steps.length,
        line: 13,
        iteration: iter,
        phaseLabel: 'Discard Shorter Right Wall',
        whatHappens: `height[${oldRight}] (${h[oldRight]}) <= height[${left}] (${h[left]}): retreat right to ${right}.`,
        whyHappens: 'Only replacing the limiting shorter wall gives a chance to beat maxArea despite smaller width.',
        nextStateHint: left < right ? 'Evaluate next container.' : 'Pointers met.',
        variables: { left, right, maxArea },
        array: [...h],
        barMode: true,
        activeWaterBounds: null,
        highlights: { [oldRight]: 'discard', [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 16,
    iteration: iter,
    phaseLabel: 'Maximum Area Found',
    whatHappens: `Loop finished. Return maxArea = ${maxArea}.`,
    whyHappens: 'All optimal candidate pairs have been evaluated in O(n) single pass.',
    nextStateHint: 'Algorithm complete.',
    variables: { left, right, maxArea },
    array: [...h],
    barMode: true,
    activeWaterBounds: null,
    pointers: [],
    outputValue: String(maxArea),
    isComplete: true,
  });

  return steps;
}

export function traceLc42(heights: number[]): TraceStep[] {
  const h = [...heights];
  const waterArr = new Array(h.length).fill(0);
  const steps: TraceStep[] = [];
  let left = 0;
  let right = h.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 7,
    iteration: 0,
    phaseLabel: 'Initialize Boundaries',
    whatHappens: `Set left = 0, right = ${right}, leftMax = 0, rightMax = 0, water = 0.`,
    whyHappens: 'Trapped water at any bar equals min(maxLeft, maxRight) - height[i]. We track both running maxima inward.',
    nextStateHint: 'Compare height[left] and height[right] to process the smaller boundary.',
    variables: { left, right, leftMax, rightMax, water },
    array: [...h],
    barMode: true,
    waterPerIndex: [...waterArr],
    highlights: h.length > 0 ? { [left]: 'compare', [right]: 'compare' } : {},
    pointers: h.length > 0
      ? [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ]
      : [],
  });

  while (left < right) {
    iter++;
    if (h[left] < h[right]) {
      const idx = left;
      steps.push({
        stepIndex: steps.length,
        line: 9,
        iteration: iter,
        phaseLabel: 'Compare Heights (Left Smaller)',
        whatHappens: `height[${left}] (${h[left]}) < height[${right}] (${h[right]}). Process left side.`,
        whyHappens: 'Because height[right] > height[left] and leftMax only ever came from bars <= height[right], the right side guarantees at least height[right] >= leftMax. So leftMax alone caps water at left!',
        nextStateHint: `Update leftMax = max(${leftMax}, ${h[idx]}) and trap water.`,
        variables: { left, right, leftMax, rightMax, water, 'height[left]': h[left], 'height[right]': h[right] },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [left]: 'compare', [right]: 'pivot' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });

      leftMax = Math.max(leftMax, h[idx]);
      const trapped = leftMax - h[idx];
      waterArr[idx] = trapped;
      water += trapped;

      steps.push({
        stepIndex: steps.length,
        line: 11,
        iteration: iter,
        phaseLabel: 'Trap Water at Left',
        whatHappens: `leftMax = ${leftMax}. Water at index ${idx} = ${leftMax} - ${h[idx]} = ${trapped}. Total water = ${water}.`,
        whyHappens: 'Any positive difference between leftMax and height[left] fills with water above bar left.',
        nextStateHint: `Advance left from ${idx} to ${idx + 1}.`,
        variables: { left: idx, right, leftMax, rightMax, trappedHere: trapped, water },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [idx]: trapped > 0 ? 'water' : 'sorted', [right]: 'pivot' },
        pointers: [
          { name: 'left', index: idx, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });

      left++;
      steps.push({
        stepIndex: steps.length,
        line: 12,
        iteration: iter,
        phaseLabel: 'Advance Left Pointer',
        whatHappens: `Increment left to ${left}.`,
        whyHappens: `Bar ${idx} is finalized; move inward to evaluate next position.`,
        nextStateHint: left < right ? 'Compare next (left, right) pair.' : 'Pointers met; finished.',
        variables: { left, right, leftMax, rightMax, water },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    } else {
      const idx = right;
      steps.push({
        stepIndex: steps.length,
        line: 14,
        iteration: iter,
        phaseLabel: 'Compare Heights (Right Smaller/Equal)',
        whatHappens: `height[${left}] (${h[left]}) >= height[${right}] (${h[right]}). Process right side.`,
        whyHappens: 'Since height[left] >= height[right], the left wall is tall enough to guarantee rightMax is the limiting water height for index right.',
        nextStateHint: `Update rightMax = max(${rightMax}, ${h[idx]}) and trap water.`,
        variables: { left, right, leftMax, rightMax, water, 'height[left]': h[left], 'height[right]': h[right] },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [left]: 'pivot', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });

      rightMax = Math.max(rightMax, h[idx]);
      const trapped = rightMax - h[idx];
      waterArr[idx] = trapped;
      water += trapped;

      steps.push({
        stepIndex: steps.length,
        line: 15,
        iteration: iter,
        phaseLabel: 'Trap Water at Right',
        whatHappens: `rightMax = ${rightMax}. Water at index ${idx} = ${rightMax} - ${h[idx]} = ${trapped}. Total water = ${water}.`,
        whyHappens: 'Water trapped above bar right is bounded by rightMax - height[right].',
        nextStateHint: `Retreat right from ${idx} to ${idx - 1}.`,
        variables: { left, right: idx, leftMax, rightMax, trappedHere: trapped, water },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [left]: 'pivot', [idx]: trapped > 0 ? 'water' : 'sorted' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: idx, color: 'emerald' },
        ],
      });

      right--;
      steps.push({
        stepIndex: steps.length,
        line: 16,
        iteration: iter,
        phaseLabel: 'Retreat Right Pointer',
        whatHappens: `Decrement right to ${right}.`,
        whyHappens: `Bar ${idx} is finalized; continue inward.`,
        nextStateHint: left < right ? 'Compare next (left, right) pair.' : 'Pointers met; finished.',
        variables: { left, right, leftMax, rightMax, water },
        array: [...h],
        barMode: true,
        waterPerIndex: [...waterArr],
        highlights: { [left]: 'compare', [right]: 'compare' },
        pointers: [
          { name: 'left', index: left, color: 'blue' },
          { name: 'right', index: right, color: 'emerald' },
        ],
      });
    }
  }

  steps.push({
    stepIndex: steps.length,
    line: 19,
    iteration: iter,
    phaseLabel: 'Total Water Computed',
    whatHappens: `All bars processed. Total trapped water = ${water}.`,
    whyHappens: 'Two pointers resolved min(leftMax, rightMax) at every bar in O(n) time and O(1) space.',
    nextStateHint: 'Algorithm complete.',
    variables: { left, right, leftMax, rightMax, water },
    array: [...h],
    barMode: true,
    waterPerIndex: [...waterArr],
    pointers: [],
    outputValue: String(water),
    isComplete: true,
  });

  return steps;
}
