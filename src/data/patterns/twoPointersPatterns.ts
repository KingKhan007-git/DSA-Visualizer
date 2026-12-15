import type { PatternItem } from '../../types/dsa';

export const DEFAULT_PATTERNS: PatternItem[] = [
  {
    id: 'opposite-direction',
    topicId: 'two-pointers',
    name: 'Opposite Direction Pointers',
    tagline: 'Converge from both ends (left = 0, right = n - 1) toward the center.',
    concept:
      'Initialize one pointer at the start and one at the end of a sorted array or symmetric sequence. At each step, inspect both endpoints and discard one entire side of candidates based on monotonicity or symmetry.',
    howItWorks: [
      'Place left = 0 and right = n - 1.',
      'Evaluate the pair or symmetric property at (left, right).',
      'If the target condition is met, record answer or return.',
      'Otherwise advance left++ when the current metric is too small (or left needs skipping), or decrement right-- when it is too large.',
      'Stop when left >= right (or left > right for palindrome odd-length center).',
    ],
    whenToUse: [
      'Array is sorted and you need a pair summing to a target',
      'Checking or constructing palindromes / reversing in-place',
      'Maximizing area or trapping water between left and right boundaries',
    ],
    identificationKeywords: [
      'sorted array',
      'pair sum',
      'palindrome',
      'reverse in-place',
      'container / water',
      'O(1) space',
    ],
    pointerMovementRules: [
      'In sorted pair sum: if sum < target -> left++ (need larger value); if sum > target -> right-- (need smaller value).',
      'In Container With Most Water: move the shorter wall inward because width strictly shrinks and only a taller bottleneck can improve area.',
      'In Trapping Rain Water: process whichever boundary (height[left] vs height[right]) is smaller, because the opposite side guarantees at least that height.',
    ],
    exampleArray: [2, 7, 11, 15],
    playgroundPreset: 'opposite-direction',
    relatedProblemIds: ['lc-167', 'lc-125', 'lc-344', 'lc-11', 'lc-42'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using left <= right when two distinct indices are required (causes pairing an index with itself).',
      'Moving both pointers when only the bottleneck pointer should advance (e.g., Container With Most Water).',
      'Forgetting to skip non-alphanumeric characters inside inner loops with bounds checks (left < right).',
    ],
    templateJava: `int left = 0, right = nums.length - 1;
while (left < right) {
    int sum = nums[left] + nums[right];
    if (sum == target) {
        return new int[] { left + 1, right + 1 };
    } else if (sum < target) {
        left++;
    } else {
        right--;
    }
}`,
  },
  {
    id: 'same-direction-read-write',
    topicId: 'two-pointers',
    name: 'Same Direction / Read-Write Pointers',
    tagline: 'Slow write pointer builds the valid prefix while fast read pointer scans ahead.',
    concept:
      'Both pointers start near index 0 and move left-to-right. The write pointer marks the boundary of the clean, compacted prefix [0..write-1], while the read pointer inspects every element and copies only valid ones into nums[write].',
    howItWorks: [
      'Initialize write = 0 (or k for allow-k-duplicates) and iterate read from 0 to n - 1.',
      'Check if nums[read] belongs in the compacted prefix.',
      'If yes, copy or swap nums[read] into nums[write] and increment write++.',
      'Return write as the effective length of the modified array.',
    ],
    whenToUse: [
      'Remove duplicates from a sorted array (keep 1 or at most 2 occurrences)',
      'Remove all instances of a target value in-place',
      'Move zeroes to the end while preserving relative order of non-zero elements',
      'Run-length string compression in-place',
    ],
    identificationKeywords: [
      'in-place',
      'remove duplicates',
      'move zeroes',
      'relative order',
      'return new length k',
      'compress',
    ],
    pointerMovementRules: [
      'read advances on every iteration (or every contiguous group in String Compression).',
      'write advances ONLY when an element is accepted into the valid output prefix.',
      'Invariant: all elements in [0, write - 1] are finalized and valid.',
    ],
    exampleArray: [0, 0, 1, 1, 1, 2, 2, 3],
    playgroundPreset: 'same-direction',
    relatedProblemIds: ['lc-26', 'lc-283', 'lc-27', 'lc-80', 'lc-443'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Comparing nums[read] with nums[read - 1] instead of nums[write - k] in Remove Duplicates II (breaks after overwriting!).',
      'Leaving stale elements in Move Zeroes instead of swapping or zero-filling [write..n-1].',
      'Writing multi-digit counts (e.g., 12 -> "1", "2") as a single char in String Compression.',
    ],
    templateJava: `int write = 0;
for (int read = 0; read < nums.length; read++) {
    if (shouldKeep(nums, write, read)) {
        nums[write] = nums[read];
        write++;
    }
}
return write;`,
  },
  {
    id: 'fast-and-slow',
    topicId: 'two-pointers',
    name: 'Fast and Slow Pointers',
    tagline: 'Tortoise (1 step) and Hare (2 steps) detect cycles and midpoints in O(1) space.',
    concept:
      'Two pointers traverse a sequence or linked list at different speeds: slow moves 1 step per iteration while fast moves 2 steps. In a finite list, fast reaches the end when slow reaches the middle; in a cyclic list, fast laps slow and they collide.',
    howItWorks: [
      'Initialize slow = head and fast = head.',
      'Loop while fast != null && fast.next != null.',
      'Advance slow = slow.next and fast = fast.next.next.',
      'For cycle detection: if slow == fast, a cycle exists. For middle node: when loop ends, slow sits at the middle.',
    ],
    whenToUse: [
      'Detect whether a linked list has a cycle without a HashSet',
      'Find the middle node of a linked list in a single pass',
      'Cycle entry detection or Happy Number / duplicate detection via Floyd algorithm',
    ],
    identificationKeywords: ['linked list cycle', 'middle node', 'O(1) memory', 'tortoise and hare', 'loop'],
    pointerMovementRules: [
      'slow moves 1 node per step: slow = slow.next.',
      'fast moves 2 nodes per step: fast = fast.next.next.',
      'Guard condition must always check fast != null && fast.next != null before advancing fast.',
    ],
    exampleArray: [1, 2, 3, 4, 5, 6],
    playgroundPreset: 'fast-slow',
    relatedProblemIds: ['lc-141', 'lc-876'],
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Initializing fast = head.next vs fast = head without realizing it shifts which middle node is returned on even lengths.',
      'Checking slow == fast BEFORE moving in the first iteration when both start at head (always move first or start fast at head.next).',
      'Dereferencing fast.next.next when fast.next is null.',
    ],
    templateJava: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
}
return false;`,
  },
  {
    id: 'fixed-element-two-pointers',
    topicId: 'two-pointers',
    name: 'Fixed Element + Two Pointers',
    tagline: 'Sort first, anchor outer index(es), and collapse the inner pair search to O(n).',
    concept:
      'Reduces k-Sum problems (3Sum, 3Sum Closest, 4Sum) by sorting the array in O(n log n), fixing k - 2 outer elements with nested loops, and solving the remaining 2-Sum subproblem with opposite-direction pointers.',
    howItWorks: [
      'Sort nums ascending so duplicates sit adjacent and sums behave monotonically.',
      'Fix outer element i (and j for 4Sum). Skip duplicate outer values if i > 0 && nums[i] == nums[i - 1].',
      'Run left = i + 1, right = n - 1 to search for target - nums[i].',
      'On a match, record tuple and advance left++ / right-- past any duplicate inner values.',
    ],
    whenToUse: [
      'Find unique triplets or quadruplets summing to target or closest to target',
      'Brute force is O(n³) or O(n⁴) and reducing by one power of n is required',
    ],
    identificationKeywords: ['3Sum', '4Sum', 'triplets', 'closest sum', 'no duplicate triplets'],
    pointerMovementRules: [
      'Outer pointer i advances only after the entire [i+1..n-1] two-pointer sweep finishes.',
      'Skip duplicate anchor values: if (i > start && nums[i] == nums[i - 1]) continue.',
      'After recording a valid pair in 3Sum/4Sum, skip duplicate left and right values while left < right.',
    ],
    exampleArray: [-4, -1, -1, 0, 1, 2],
    relatedProblemIds: ['lc-15', 'lc-16', 'lc-18'],
    timeComplexity: 'O(n²) for 3Sum/3Sum Closest; O(n³) for 4Sum',
    spaceComplexity: 'O(1) or O(log n) auxiliary (excluding output)',
    commonMistakes: [
      'Integer overflow in 4Sum when adding four int values up to 10^9 (must cast to long).',
      'Forgetting to skip duplicates at BOTH the outer loop(s) AND the inner left/right pointers.',
      'Stopping early in 3Sum when nums[i] > 0 is valid, but NOT valid in 3Sum with arbitrary non-zero target if target can be negative!',
    ],
    templateJava: `Arrays.sort(nums);
for (int i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] == nums[i - 1]) continue;
    int left = i + 1, right = nums.length - 1;
    while (left < right) {
        int sum = nums[i] + nums[left] + nums[right];
        if (sum == 0) {
            res.add(Arrays.asList(nums[i], nums[left], nums[right]));
            while (left < right && nums[left] == nums[left + 1]) left++;
            while (left < right && nums[right] == nums[right - 1]) right--;
            left++; right--;
        } else if (sum < 0) left++;
        else right--;
    }
}`,
  },
  {
    id: 'dutch-national-flag',
    topicId: 'two-pointers',
    name: 'Dutch National Flag / Three-Way Partition',
    tagline: 'Partition into 3 regions [0..low-1], [low..mid-1], [high+1..n-1] in a single pass.',
    concept:
      'Uses three pointers (low, mid, high) to partition an array of 3 distinct categories (such as 0, 1, 2) in one O(n) pass with O(1) space. The uninspected zone is [mid..high].',
    howItWorks: [
      'Initialize low = 0, mid = 0, high = n - 1.',
      'Invariant: [0..low-1] are 0s, [low..mid-1] are 1s, [mid..high] are unknown, [high+1..n-1] are 2s.',
      'If nums[mid] == 0: swap(low, mid), low++, mid++.',
      'If nums[mid] == 1: mid++ (already in middle zone).',
      'If nums[mid] == 2: swap(mid, high), high-- (do NOT increment mid because the swapped element from high is uninspected!).',
    ],
    whenToUse: [
      'Sort/partition an array with exactly 3 categories (0/1/2, < pivot / == pivot / > pivot)',
      'Single-pass O(1)-space partition required without counting-sort second pass',
    ],
    identificationKeywords: ['three colors', '0, 1, 2', 'one-pass', 'constant space', 'three-way partition'],
    pointerMovementRules: [
      'Swap with low -> advance BOTH low and mid (since nums[low] was already known to be 1).',
      'Value is 1 -> advance mid only.',
      'Swap with high -> decrement high ONLY; keep mid stationary to inspect the incoming element.',
    ],
    exampleArray: [2, 0, 2, 1, 1, 0],
    playgroundPreset: 'dutch-national-flag',
    relatedProblemIds: ['lc-75'],
    timeComplexity: 'O(n) single pass',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Incrementing mid after swapping nums[mid] with nums[high] — skips inspecting the swapped value!',
      'Using mid < high instead of mid <= high — misses inspecting the final element when mid == high.',
    ],
    templateJava: `int low = 0, mid = 0, high = nums.length - 1;
while (mid <= high) {
    if (nums[mid] == 0) {
        swap(nums, low++, mid++);
    } else if (nums[mid] == 1) {
        mid++;
    } else {
        swap(nums, mid, high--);
    }
}`,
  },
  {
    id: 'merge-from-ends',
    topicId: 'two-pointers',
    name: 'Merge from Ends',
    tagline: 'Merge sorted arrays backward from index m + n - 1 to avoid overwriting unread elements.',
    concept:
      'When merging sorted array B into sorted array A that has spare buffer space at its tail, merging forward would clobber A’s unmerged elements. Merging from the largest elements backward fills empty slots safely.',
    howItWorks: [
      'Set i = m - 1 (last valid element in nums1), j = n - 1 (last element in nums2), and k = m + n - 1 (write slot).',
      'While j >= 0: pick the larger of nums1[i] (if i >= 0) and nums2[j], write to nums1[k], and decrement.',
      'Once j < 0, any remaining nums1[0..i] elements are already in their sorted positions.',
    ],
    whenToUse: [
      'In-place merge into an array whose trailing buffer holds empty slots',
      'Any problem where front-to-back writes would overwrite unread input data',
    ],
    identificationKeywords: ['merge sorted', 'in-place', 'buffer at the end', 'length m + n'],
    pointerMovementRules: [
      'k always decrements by 1 after every write.',
      'Only the source pointer (i or j) whose element was larger decrements.',
      'Loop continues while j >= 0 (if i runs out first, copy remaining nums2 elements; if j runs out first, done).',
    ],
    exampleArray: [1, 2, 3, 0, 0, 0],
    playgroundPreset: 'merge-from-ends',
    relatedProblemIds: ['lc-88'],
    timeComplexity: 'O(m + n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Merging forward from index 0 and overwriting nums1 elements before reading them.',
      'Forgetting to copy remaining elements when i reaches -1 while j >= 0.',
    ],
    templateJava: `int i = m - 1, j = n - 1, k = m + n - 1;
while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) {
        nums1[k--] = nums1[i--];
    } else {
        nums1[k--] = nums2[j--];
    }
}`,
  },
  {
    id: 'greedy-pairing-sorting',
    topicId: 'two-pointers',
    name: 'Greedy Pairing after Sorting',
    tagline: 'Sort weights/values and pair extreme smallest + largest elements greedily.',
    concept:
      'After sorting items by size/weight, pairing the heaviest remaining item with the lightest remaining item maximizes capacity usage. If the lightest cannot fit with the heaviest, the heaviest must go alone.',
    howItWorks: [
      'Sort the array in ascending order.',
      'Set light = 0, heavy = n - 1.',
      'While light <= heavy: if people[light] + people[heavy] <= limit, pair both (light++). Always consume heavy-- and increment boats++.',
    ],
    whenToUse: [
      'Minimum bins/boats when each bin holds at most 2 items under a weight limit',
      'Maximizing valid pairs after sorting (assign cookies, pairs under threshold)',
    ],
    identificationKeywords: ['at most 2 people', 'limit', 'minimum boats', 'pair heaviest with lightest'],
    pointerMovementRules: [
      'heavy always decrements every iteration (even if paired alone).',
      'light increments only when people[light] + people[heavy] <= limit.',
      'Use light <= heavy so a single remaining middle person gets their own boat.',
    ],
    exampleArray: [3, 2, 2, 1],
    relatedProblemIds: ['lc-881'],
    timeComplexity: 'O(n log n) due to sorting',
    spaceComplexity: 'O(1) extra space',
    commonMistakes: [
      'Using light < heavy instead of light <= heavy, missing the last person when pointers meet.',
      'Trying to pair two lightest people first instead of heaviest + lightest (suboptimal when heavy needs a partner).',
    ],
    templateJava: `Arrays.sort(people);
int light = 0, heavy = people.length - 1, boats = 0;
while (light <= heavy) {
    if (people[light] + people[heavy] <= limit) {
        light++;
    }
    heavy--;
    boats++;
}`,
  },
];

export interface PatternComparisonPair {
  id: string;
  title: string;
  leftPatternId: string;
  rightPatternId: string;
  keyDifference: string;
  comparisonRows: {
    dimension: string;
    leftValue: string;
    rightValue: string;
  }[];
}

export const PATTERN_COMPARISONS: PatternComparisonPair[] = [
  {
    id: 'opposite-vs-same',
    title: 'Opposite Direction vs Same Direction (Read/Write)',
    leftPatternId: 'opposite-direction',
    rightPatternId: 'same-direction-read-write',
    keyDifference:
      'Opposite direction narrows a search window from both ends; Read/Write compacts or filters elements left-to-right while preserving order.',
    comparisonRows: [
      { dimension: 'Starting Positions', leftValue: 'left = 0, right = n - 1', rightValue: 'write = 0, read = 0 (or 1)' },
      { dimension: 'Order Preservation', leftValue: 'Swapping reverses or ignores order', rightValue: 'Preserves relative element order' },
      { dimension: 'Primary Goal', leftValue: 'Find pairs, check symmetry, optimize bounds', rightValue: 'Filter, deduplicate, compress in-place' },
      { dimension: 'Typical Return', leftValue: 'Indices, boolean, or max/total metric', rightValue: 'New effective array length write' },
    ],
  },
  {
    id: 'dnf-vs-read-write',
    title: 'Dutch National Flag vs Read/Write Partition',
    leftPatternId: 'dutch-national-flag',
    rightPatternId: 'same-direction-read-write',
    keyDifference:
      'Read/Write partitions into 2 groups (keep vs discard) in order; Dutch National Flag partitions into 3 groups in one pass without preserving order.',
    comparisonRows: [
      { dimension: 'Number of Regions', leftValue: '3 regions (0s, 1s, 2s)', rightValue: '2 regions (kept prefix, discarded/zeroes)' },
      { dimension: 'Pointer Count', leftValue: '3 pointers: low, mid, high', rightValue: '2 pointers: write, read' },
      { dimension: 'Advance Rule', leftValue: 'Do NOT advance mid when swapping with high', rightValue: 'read always advances; write advances on keep' },
    ],
  },
  {
    id: 'fixed-vs-greedy',
    title: 'Fixed Element + 2P vs Greedy Pairing after Sorting',
    leftPatternId: 'fixed-element-two-pointers',
    rightPatternId: 'greedy-pairing-sorting',
    keyDifference:
      'Fixed Element + 2P enumerates all valid k-tuples around a target sum; Greedy Pairing makes one irreversible optimal pairing per heavy element.',
    comparisonRows: [
      { dimension: 'Sorting Needed', leftValue: 'Yes — enables sum steering & dedup', rightValue: 'Yes — aligns lightest with heaviest' },
      { dimension: 'Loop Termination', leftValue: 'left < right (distinct pair)', rightValue: 'light <= heavy (last solo item counts)' },
      { dimension: 'Duplicate Handling', leftValue: 'Must explicitly skip duplicate values', rightValue: 'Every element is consumed once; no dedup' },
    ],
  },
];
