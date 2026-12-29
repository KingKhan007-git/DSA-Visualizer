import type { PatternItem } from '../../types/dsa';

export const CYCLIC_SORT_PATTERNS: PatternItem[] = [
  {
    id: 'cyclic-sort-index-placement',
    topicId: 'cyclic-sort',
    name: 'Cyclic Sort / Index Placement',
    tagline: 'Swap each in-range value to its canonical home index in O(n) time and O(1) space.',
    concept:
      'When values span [1..n] or [0..n-1], each number belongs at a deterministic index (val - 1 for 1..n, or val for 0..n-1). Repeatedly swap nums[i] with nums[correctIndex] while valid and unplaced; only advance i when nums[i] is out of range, already at home, or matches a duplicate.',
    howItWorks: [
      'Initialize i = 0.',
      'Compute correctIndex = nums[i] - 1 (for 1..n) or nums[i] (for 0..n-1).',
      'If value is in valid range and nums[i] != nums[correctIndex], swap nums[i] and nums[correctIndex].',
      'Otherwise increment i++.',
      'After placement completes, scan index j from 0 to n - 1 to detect any mismatch.',
    ],
    whenToUse: [
      'Array contains numbers in range [1..n] or [0..n]',
      'Find missing number, all missing numbers, all duplicates, set mismatch, or first missing positive',
      'Problem requires O(n) time and O(1) auxiliary space',
    ],
    identificationKeywords: [
      'range 1 to n',
      'range 0 to n',
      'missing number',
      'duplicate numbers',
      'first missing positive',
      'O(1) space',
    ],
    pointerMovementRules: [
      'Do NOT increment i immediately after a swap — the newly swapped-in value at index i still needs placement.',
      'Check nums[i] != nums[correctIndex] (not i != correctIndex) to prevent infinite loops on duplicates.',
      'Ignore out-of-range values (<= 0 or > n, or == n in 0..n) by advancing i++.',
    ],
    exampleArray: [3, 1, 5, 4, 2],
    relatedProblemIds: ['lc-268', 'lc-448', 'lc-442', 'lc-645', 'lc-41'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Incrementing i right after swapping instead of re-checking nums[i].',
      'Checking i != correctIndex instead of nums[i] != nums[correctIndex] when duplicates exist.',
      'Forgetting bounds check (nums[i] >= 1 && nums[i] <= n) in First Missing Positive.',
    ],
    templateJava: `int i = 0;
while (i < nums.length) {
    int correctIndex = nums[i] - 1;
    if (nums[i] > 0 && nums[i] <= nums.length && nums[i] != nums[correctIndex]) {
        int temp = nums[i];
        nums[i] = nums[correctIndex];
        nums[correctIndex] = temp;
    } else {
        i++;
    }
}`,
  },
  {
    id: 'floyd-cycle-detection-array',
    topicId: 'cyclic-sort',
    name: "Floyd's Cycle Detection / Fast & Slow Pointers",
    tagline: 'Treat array values as next pointers (i -> nums[i]) to find duplicates without mutating the array.',
    concept:
      'When an array of length n + 1 holds values in [1..n] and must not be modified, view each index i as a node whose next pointer is nums[i]. Because a value repeats, two indices point to the same target, creating a cycle whose entry is the duplicate number.',
    howItWorks: [
      'Phase 1: Initialize slow = 0, fast = 0. Move slow = nums[slow] and fast = nums[nums[fast]] until slow == fast.',
      'Phase 2: Reset slow = 0 while keeping fast at the meeting point.',
      'Move both one step at a time: slow = nums[slow], fast = nums[fast].',
      'The node where slow == fast again is the cycle entrance (the duplicate number).',
    ],
    whenToUse: [
      'Find the duplicate number in a read-only array of n + 1 integers in [1..n]',
      'Constraint forbids modifying the input array and demands O(1) extra space',
    ],
    identificationKeywords: ['do not modify array', 'constant extra space', 'n + 1 integers in [1, n]', 'duplicate'],
    pointerMovementRules: [
      'Phase 1: slow advances 1 hop (nums[slow]), fast advances 2 hops (nums[nums[fast]]).',
      'Phase 2: reset slow = 0 only; both slow and fast advance 1 hop until slow == fast.',
    ],
    exampleArray: [1, 3, 4, 2, 2],
    relatedProblemIds: ['lc-287'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Applying standard Cyclic Sort when the problem forbids modifying the input array.',
      'Checking slow == fast BEFORE taking the first step when both start at index 0 (use do-while).',
      'Forgetting Phase 2 (the Phase 1 meeting point is inside the cycle, not necessarily the duplicate entry!).',
    ],
    templateJava: `int slow = 0, fast = 0;
do {
    slow = nums[slow];
    fast = nums[nums[fast]];
} while (slow != fast);

slow = 0;
while (slow != fast) {
    slow = nums[slow];
    fast = nums[fast];
}
return slow;`,
  },
];
