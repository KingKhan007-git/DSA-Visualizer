import type { CellHighlightRole, TraceStep } from '../../types/dsa';

export function traceLc26(inputNums: number[]): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const steps: TraceStep[] = [];

  if (nums.length === 0) {
    steps.push({
      stepIndex: 0,
      line: 3,
      iteration: 0,
      phaseLabel: 'Empty Array Guard',
      whatHappens: 'nums.length == 0, return 0.',
      whyHappens: 'An empty array has 0 unique elements.',
      nextStateHint: 'Algorithm complete.',
      variables: { length: 0 },
      array: [],
      pointers: [],
      outputValue: '0',
      isComplete: true,
    });
    return steps;
  }

  let write = 1;
  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Write Pointer',
    whatHappens: `nums[0] (${nums[0]}) is always unique. Set write = 1.`,
    whyHappens: 'write marks the boundary where the next distinct element will be written.',
    nextStateHint: 'Scan read from index 1 onward.',
    variables: { write, read: null },
    array: [...nums],
    highlights: { 0: 'sorted' },
    pointers: [{ name: 'write', index: write < nums.length ? write : nums.length - 1, color: 'emerald' }],
  });

  for (let read = 1; read < nums.length; read++) {
    const isNew = nums[read] !== nums[write - 1];
    steps.push({
      stepIndex: steps.length,
      line: 6,
      iteration: read,
      phaseLabel: 'Compare With Last Unique',
      whatHappens: `Compare nums[read=${read}] (${nums[read]}) with nums[write-1=${write - 1}] (${nums[write - 1]}).`,
      whyHappens: 'Since the array is sorted, any new value differs from the last written unique element.',
      nextStateHint: isNew ? `Different value found — copy to nums[${write}].` : 'Duplicate — skip and advance read.',
      variables: { write, read, 'nums[read]': nums[read], 'nums[write-1]': nums[write - 1] },
      array: [...nums],
      highlights: { [write - 1]: 'sorted', [read]: isNew ? 'match' : 'discard' },
      pointers: [
        { name: 'write', index: Math.min(write, nums.length - 1), color: 'emerald' },
        { name: 'read', index: read, color: 'blue' },
      ],
    });

    if (isNew) {
      nums[write] = nums[read];
      const writtenAt = write;
      write++;
      const hl: Record<number, CellHighlightRole> = {};
      for (let k = 0; k < write; k++) hl[k] = 'sorted';
      hl[writtenAt] = 'write';
      steps.push({
        stepIndex: steps.length,
        line: 7,
        iteration: read,
        phaseLabel: 'Write Unique Element',
        whatHappens: `Copy nums[${read}] (${nums[writtenAt]}) -> nums[${writtenAt}], advance write to ${write}.`,
        whyHappens: 'Extends the unique sorted prefix [0..write-1].',
        nextStateHint: read + 1 < nums.length ? `Advance read to ${read + 1}.` : 'All elements scanned.',
        variables: { write, read },
        array: [...nums],
        highlights: hl,
        pointers: [
          { name: 'write', index: Math.min(write, nums.length - 1), color: 'emerald' },
          { name: 'read', index: read, color: 'blue' },
        ],
      });
    }
  }

  const finalHl: Record<number, CellHighlightRole> = {};
  for (let k = 0; k < write; k++) finalHl[k] = 'sorted';
  for (let k = write; k < nums.length; k++) finalHl[k] = 'discard';

  steps.push({
    stepIndex: steps.length,
    line: 11,
    iteration: nums.length,
    phaseLabel: 'Return Unique Count',
    whatHappens: `Return k = ${write}. First ${write} elements: [${nums.slice(0, write).join(', ')}].`,
    whyHappens: 'write equals the exact number of unique elements compacted in-place.',
    nextStateHint: 'Algorithm complete.',
    variables: { write, k: write },
    array: [...nums],
    highlights: finalHl,
    pointers: [],
    outputValue: `${write} -> [${nums.slice(0, write).join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc283(inputNums: number[]): TraceStep[] {
  const nums = [...inputNums];
  const steps: TraceStep[] = [];
  let write = 0;

  steps.push({
    stepIndex: 0,
    line: 3,
    iteration: 0,
    phaseLabel: 'Initialize Write Pointer',
    whatHappens: 'Set write = 0.',
    whyHappens: 'write tracks the front slot for the next non-zero element, keeping relative order intact.',
    nextStateHint: 'Scan read from 0 to n - 1.',
    variables: { write, read: null },
    array: [...nums],
    pointers: nums.length > 0 ? [{ name: 'write', index: 0, color: 'emerald' }] : [],
  });

  for (let read = 0; read < nums.length; read++) {
    const nonZero = nums[read] !== 0;
    steps.push({
      stepIndex: steps.length,
      line: 5,
      iteration: read + 1,
      phaseLabel: nonZero ? 'Non-Zero Found' : 'Zero Skipped',
      whatHappens: nonZero
        ? `nums[${read}] = ${nums[read]} != 0. Need to place at write = ${write}.`
        : `nums[${read}] = 0. Leave it behind write (${write}) and advance read.`,
      whyHappens: nonZero
        ? 'Swapping non-zero elements into [write] shifts zeroes backward without losing non-zero order.'
        : 'Zeroes naturally collect between write and read.',
      nextStateHint: nonZero ? `Swap index ${write} and ${read}.` : 'Next read index.',
      variables: { write, read, 'nums[read]': nums[read] },
      array: [...nums],
      highlights: { [read]: nonZero ? 'match' : 'discard', [write]: 'compare' },
      pointers: [
        { name: 'write', index: write, color: 'emerald' },
        { name: 'read', index: read, color: 'blue' },
      ],
    });

    if (nonZero) {
      const tmp = nums[write];
      nums[write] = nums[read];
      nums[read] = tmp;
      const swappedAt = write;
      write++;
      steps.push({
        stepIndex: steps.length,
        line: 8,
        iteration: read + 1,
        phaseLabel: 'Swap & Advance Write',
        whatHappens: `Swapped nums[${swappedAt}] and nums[${read}] -> [${nums.join(', ')}], write -> ${write}.`,
        whyHappens: 'Non-zero moves into compacted prefix; any zero at write moves to read.',
        nextStateHint: read + 1 < nums.length ? 'Continue scanning.' : 'Finished scanning.',
        variables: { write, read },
        array: [...nums],
        highlights: { [swappedAt]: 'swap', [read]: 'swap' },
        pointers: [
          { name: 'write', index: Math.min(write, nums.length - 1), color: 'emerald' },
          { name: 'read', index: read, color: 'blue' },
        ],
      });
    }
  }

  const finalHl: Record<number, CellHighlightRole> = {};
  nums.forEach((v, idx) => (finalHl[idx] = v !== 0 ? 'sorted' : 'discard'));
  steps.push({
    stepIndex: steps.length,
    line: 12,
    iteration: nums.length,
    phaseLabel: 'Zeroes Moved to End',
    whatHappens: `Final array: [${nums.join(', ')}].`,
    whyHappens: 'All non-zeroes sit in [0..write-1] in original order and zeroes fill [write..n-1].',
    nextStateHint: 'Algorithm complete.',
    variables: { write },
    array: [...nums],
    highlights: finalHl,
    pointers: [],
    outputValue: `[${nums.join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc27(inputNums: number[], val: number): TraceStep[] {
  const nums = [...inputNums];
  const steps: TraceStep[] = [];
  let write = 0;

  steps.push({
    stepIndex: 0,
    line: 3,
    iteration: 0,
    phaseLabel: 'Initialize Write Pointer',
    whatHappens: `Set write = 0, target val = ${val}.`,
    whyHappens: 'write marks the end of the kept elements (!= val).',
    nextStateHint: 'Scan read across all elements.',
    variables: { write, val, read: null },
    array: [...nums],
    pointers: nums.length > 0 ? [{ name: 'write', index: 0, color: 'emerald' }] : [],
  });

  for (let read = 0; read < nums.length; read++) {
    const keep = nums[read] !== val;
    steps.push({
      stepIndex: steps.length,
      line: 5,
      iteration: read + 1,
      phaseLabel: keep ? 'Keep Element' : 'Filter Out Value',
      whatHappens: keep
        ? `nums[${read}] (${nums[read]}) != ${val}. Copy to nums[${write}].`
        : `nums[${read}] (${nums[read]}) == ${val}. Skip.`,
      whyHappens: 'Only elements not equal to val belong in the compacted prefix [0..write-1].',
      nextStateHint: keep ? `Write to index ${write} and increment write.` : 'Advance read.',
      variables: { write, read, val, 'nums[read]': nums[read] },
      array: [...nums],
      highlights: { [read]: keep ? 'match' : 'discard' },
      pointers: [
        { name: 'write', index: Math.min(write, Math.max(0, nums.length - 1)), color: 'emerald' },
        { name: 'read', index: read, color: 'blue' },
      ],
    });

    if (keep) {
      nums[write] = nums[read];
      const wIdx = write;
      write++;
      const hl: Record<number, CellHighlightRole> = {};
      for (let i = 0; i < write; i++) hl[i] = 'sorted';
      hl[wIdx] = 'write';
      steps.push({
        stepIndex: steps.length,
        line: 6,
        iteration: read + 1,
        phaseLabel: 'Compact Into Write Slot',
        whatHappens: `nums[${wIdx}] = ${nums[wIdx]}, write -> ${write}.`,
        whyHappens: 'Overwrites any previously skipped val slot safely.',
        nextStateHint: read + 1 < nums.length ? 'Inspect next element.' : 'Done scanning.',
        variables: { write, read, val },
        array: [...nums],
        highlights: hl,
        pointers: [
          { name: 'write', index: Math.min(write, Math.max(0, nums.length - 1)), color: 'emerald' },
          { name: 'read', index: read, color: 'blue' },
        ],
      });
    }
  }

  const finalHl: Record<number, CellHighlightRole> = {};
  for (let i = 0; i < write; i++) finalHl[i] = 'sorted';
  for (let i = write; i < nums.length; i++) finalHl[i] = 'discard';

  steps.push({
    stepIndex: steps.length,
    line: 10,
    iteration: nums.length,
    phaseLabel: 'Return New Length',
    whatHappens: `Return k = ${write}. Valid prefix: [${nums.slice(0, write).join(', ')}].`,
    whyHappens: 'First write positions hold all remaining elements.',
    nextStateHint: 'Algorithm complete.',
    variables: { write, k: write },
    array: [...nums],
    highlights: finalHl,
    pointers: [],
    outputValue: `${write} -> [${nums.slice(0, write).join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc80(inputNums: number[]): TraceStep[] {
  const nums = [...inputNums].sort((a, b) => a - b);
  const steps: TraceStep[] = [];
  let write = 0;

  steps.push({
    stepIndex: 0,
    line: 3,
    iteration: 0,
    phaseLabel: 'Initialize Write Pointer',
    whatHappens: 'Set write = 0. Allow at most 2 copies of each sorted value.',
    whyHappens: 'Because the compacted prefix [0..write-1] is sorted, nums[read] occurs < 2 times iff write < 2 or nums[read] != nums[write - 2].',
    nextStateHint: 'Loop read from 0 to n - 1.',
    variables: { write, read: null },
    array: [...nums],
    pointers: nums.length > 0 ? [{ name: 'write', index: 0, color: 'emerald' }] : [],
  });

  for (let read = 0; read < nums.length; read++) {
    const keep = write < 2 || nums[read] !== nums[write - 2];
    steps.push({
      stepIndex: steps.length,
      line: 5,
      iteration: read + 1,
      phaseLabel: keep ? 'Accept (<= 2 Copies)' : 'Reject (3rd+ Duplicate)',
      whatHappens:
        write < 2
          ? `write (${write}) < 2 -> always keep nums[${read}] (${nums[read]}).`
          : `Compare nums[read=${read}] (${nums[read]}) vs nums[write-2=${write - 2}] (${nums[write - 2]}): ${keep ? 'different -> keep' : 'equal -> 3rd duplicate, skip'}.`,
      whyHappens: 'Comparing against nums[write - 2] checks the compacted result rather than stale input positions.',
      nextStateHint: keep ? `Write to nums[${write}] and increment write.` : 'Skip and increment read.',
      variables: {
        write,
        read,
        'nums[read]': nums[read],
        'nums[write-2]': write >= 2 ? nums[write - 2] : null,
      },
      array: [...nums],
      highlights: {
        ...(write >= 2 ? { [write - 2]: 'pivot' } : {}),
        [read]: keep ? 'match' : 'discard',
      },
      pointers: [
        { name: 'write', index: Math.min(write, nums.length - 1), color: 'emerald' },
        { name: 'read', index: read, color: 'blue' },
      ],
    });

    if (keep) {
      nums[write] = nums[read];
      const wIdx = write;
      write++;
      const hl: Record<number, CellHighlightRole> = {};
      for (let i = 0; i < write; i++) hl[i] = 'sorted';
      hl[wIdx] = 'write';
      steps.push({
        stepIndex: steps.length,
        line: 6,
        iteration: read + 1,
        phaseLabel: 'Write Element',
        whatHappens: `nums[${wIdx}] = ${nums[wIdx]}, write -> ${write}.`,
        whyHappens: 'Appends element while preserving at-most-2 invariant.',
        nextStateHint: read + 1 < nums.length ? 'Inspect next index.' : 'Scan finished.',
        variables: { write, read },
        array: [...nums],
        highlights: hl,
        pointers: [
          { name: 'write', index: Math.min(write, nums.length - 1), color: 'emerald' },
          { name: 'read', index: read, color: 'blue' },
        ],
      });
    }
  }

  const finalHl: Record<number, CellHighlightRole> = {};
  for (let i = 0; i < write; i++) finalHl[i] = 'sorted';
  for (let i = write; i < nums.length; i++) finalHl[i] = 'discard';

  steps.push({
    stepIndex: steps.length,
    line: 10,
    iteration: nums.length,
    phaseLabel: 'Return Compacted Length',
    whatHappens: `Return k = ${write}. Result: [${nums.slice(0, write).join(', ')}].`,
    whyHappens: 'Every unique value appears at most twice in [0..write-1].',
    nextStateHint: 'Algorithm complete.',
    variables: { write, k: write },
    array: [...nums],
    highlights: finalHl,
    pointers: [],
    outputValue: `${write} -> [${nums.slice(0, write).join(', ')}]`,
    isComplete: true,
  });

  return steps;
}

export function traceLc443(inputChars: string[]): TraceStep[] {
  const chars = [...inputChars];
  const steps: TraceStep[] = [];
  let write = 0;
  let read = 0;
  let iter = 0;

  steps.push({
    stepIndex: 0,
    line: 4,
    iteration: 0,
    phaseLabel: 'Initialize Pointers',
    whatHappens: 'Set write = 0, read = 0.',
    whyHappens: 'read scans full runs of consecutive identical characters; write writes compressed tokens.',
    nextStateHint: 'Measure the first consecutive character group.',
    variables: { write, read, current: null, count: 0 },
    array: [...chars],
    pointers: chars.length > 0
      ? [
          { name: 'write', index: 0, color: 'emerald' },
          { name: 'read', index: 0, color: 'blue' },
        ]
      : [],
  });

  while (read < chars.length) {
    iter++;
    const current = chars[read];
    let count = 0;
    const runStart = read;

    while (read < chars.length && chars[read] === current) {
      read++;
      count++;
    }

    const runHighlights: Record<number, CellHighlightRole> = {};
    for (let i = runStart; i < read; i++) runHighlights[i] = 'compare';
    steps.push({
      stepIndex: steps.length,
      line: 8,
      iteration: iter,
      phaseLabel: 'Count Consecutive Run',
      whatHappens: `Counted run of '${current}' from index ${runStart} to ${read - 1}: count = ${count}.`,
      whyHappens: 'Grouping identical consecutive characters determines whether a length suffix is needed.',
      nextStateHint: `Write '${current}' at chars[${write}].`,
      variables: { write, read, current, count },
      array: [...chars],
      highlights: runHighlights,
      pointers: [
        { name: 'write', index: Math.min(write, chars.length - 1), color: 'emerald' },
        { name: 'read', index: Math.min(read, chars.length - 1), color: 'blue' },
      ],
    });

    chars[write] = current;
    const charSlot = write;
    write++;
    steps.push({
      stepIndex: steps.length,
      line: 12,
      iteration: iter,
      phaseLabel: 'Write Character',
      whatHappens: `Write chars[${charSlot}] = '${current}', advance write -> ${write}.`,
      whyHappens: 'Every run always outputs its base character first.',
      nextStateHint: count > 1 ? `count = ${count} > 1, write count digits.` : 'count == 1, omit count.',
      variables: { write, read, current, count },
      array: [...chars],
      highlights: { [charSlot]: 'write' },
      pointers: [
        { name: 'write', index: Math.min(write, chars.length - 1), color: 'emerald' },
        { name: 'read', index: Math.min(read, chars.length - 1), color: 'blue' },
      ],
    });

    if (count > 1) {
      const digits = String(count).split('');
      for (const digit of digits) {
        chars[write] = digit;
        const dSlot = write;
        write++;
        steps.push({
          stepIndex: steps.length,
          line: 15,
          iteration: iter,
          phaseLabel: 'Write Count Digit',
          whatHappens: `Write digit '${digit}' into chars[${dSlot}], advance write -> ${write}.`,
          whyHappens: 'Counts >= 10 must occupy multiple char cells in order.',
          nextStateHint: 'Continue to next digit or next character group.',
          variables: { write, read, current, count, digit },
          array: [...chars],
          highlights: { [dSlot]: 'write' },
          pointers: [
            { name: 'write', index: Math.min(write, chars.length - 1), color: 'emerald' },
            { name: 'read', index: Math.min(read, chars.length - 1), color: 'blue' },
          ],
        });
      }
    }
  }

  const finalHl: Record<number, CellHighlightRole> = {};
  for (let i = 0; i < write; i++) finalHl[i] = 'sorted';
  for (let i = write; i < chars.length; i++) finalHl[i] = 'discard';

  steps.push({
    stepIndex: steps.length,
    line: 19,
    iteration: iter,
    phaseLabel: 'Compression Complete',
    whatHappens: `Return new length = ${write}. Compressed: [${chars.slice(0, write).map((c) => `"${c}"`).join(', ')}].`,
    whyHappens: 'write marks the end of the compressed output.',
    nextStateHint: 'Algorithm complete.',
    variables: { write, compressedLength: write },
    array: [...chars],
    highlights: finalHl,
    pointers: [],
    outputValue: `${write} -> [${chars.slice(0, write).join(', ')}]`,
    isComplete: true,
  });

  return steps;
}
