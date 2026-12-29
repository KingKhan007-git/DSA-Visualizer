import type { ProblemItem } from '../../types/dsa';

export const CYCLIC_SORT_PROBLEMS: ProblemItem[] = [
  {
    id: 'lc-268',
    lcNumber: 268,
    title: 'Missing Number',
    difficulty: 'Easy',
    topicId: 'cyclic-sort',
    patternId: 'cyclic-sort-index-placement',
    tags: ['Array', 'Cyclic Sort', 'Index Placement'],
    statement:
      'Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.',
    constraints: ['n == nums.length', '1 <= n <= 10^4', '0 <= nums[i] <= n', 'All the numbers of nums are unique'],
    examples: [
      { input: 'nums = [3, 0, 1]', output: '2', explanation: 'n = 3, numbers in [0, 3]. 2 is missing.' },
      { input: 'nums = [0, 1]', output: '2' },
      { input: 'nums = [9,6,4,2,3,5,7,0,1]', output: '8' },
    ],
    identificationKeywords: ['range [0, n]', 'distinct numbers', 'missing number', 'O(1) space'],
    whyPatternFits:
      'Values are in [0, n] with length n, so every value < n has exact home index correctIndex = nums[i]. Placing each value at its index leaves the missing index holding n (or missing n at the end).',
    bruteForceApproach: 'Sort in O(n log n) or insert into a HashSet of size n in O(n) space.',
    optimizedApproach:
      'Cyclic sort values < n using correctIndex = nums[i]. Then scan j from 0 to n - 1: the first index where nums[j] != j is the missing number; otherwise return n.',
    stepByStepAlgorithm: [
      'For values from 0 to n, correctIndex = nums[i].',
      'Swap when nums[i] < nums.length and nums[i] != nums[correctIndex].',
      'Otherwise increment i.',
      'Scan the array for nums[j] != j to return j; if all match, return n.',
    ],
    javaCode: `class Solution {
    public int missingNumber(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i];
            if (nums[i] < nums.length && nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] != j) {
                return j;
            }
        }
        return nums.length;
    }
}`,
    lineExplanations: {
      3: 'Start placement scan at index 0.',
      4: 'Continue until every index has settled.',
      5: 'For [0..n], value x belongs at index x.',
      6: 'Swap only if value is within valid index bounds (< n) and not already at correctIndex.',
      7: 'Swap nums[i] into its home index correctIndex.',
      11: 'Skip n or already-placed element by advancing i.',
      14: 'Scan sorted indices to locate the mismatch.',
      16: 'First index j where nums[j] != j is the missing number.',
      19: 'All indices 0..n-1 matched, so n itself is missing.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using correctIndex = nums[i] - 1 (wrong because values start at 0, not 1).',
      'Attempting to swap value n into index n (ArrayIndexOutOfBoundsException).',
      'Forgetting to return nums.length when 0..n-1 are all present.',
    ],
    dryRun: [
      'nums = [3, 0, 1]',
      'i=0: val=3 == n -> skip -> i=1',
      'i=1: val=0 -> swap(1, 0) -> [0, 3, 1]',
      'i=1: val=3 == n -> skip -> i=2',
      'i=2: val=1 -> swap(2, 1) -> [0, 1, 3]',
      'Scan: j=0 (0==0), j=1 (1==1), j=2 (3!=2) -> return 2',
    ],
    hints: [
      'Values start at 0, so what is the home index of value x?',
      'Value n cannot fit inside an array of length n — skip it when placing.',
    ],
    visualizerId: 'lc-268',
    defaultInputLabel: 'nums = [3, 0, 1]',
    defaultInput: { nums: [3, 0, 1] },
  },
  {
    id: 'lc-448',
    lcNumber: 448,
    title: 'Find All Numbers Disappeared in an Array',
    difficulty: 'Easy',
    topicId: 'cyclic-sort',
    patternId: 'cyclic-sort-index-placement',
    tags: ['Array', 'Cyclic Sort', 'Index Placement'],
    statement:
      'Given an array nums of n integers where nums[i] is in the range [1, n], return an array of all the integers in the range [1, n] that do not appear in nums.',
    constraints: ['n == nums.length', '1 <= n <= 10^5', '1 <= nums[i] <= n'],
    examples: [
      { input: 'nums = [4, 3, 2, 7, 8, 2, 3, 1]', output: '[5, 6]' },
      { input: 'nums = [1, 1]', output: '[2]' },
    ],
    identificationKeywords: ['range [1, n]', 'disappeared', 'all missing numbers', 'no extra space'],
    whyPatternFits:
      'All values belong to [1, n], so each distinct number x lands at index x - 1. Duplicate numbers settle into leftover slots, and any index j with nums[j] != j + 1 reveals that j + 1 is missing.',
    bruteForceApproach: 'Track seen numbers in a boolean[n + 1] or HashSet in O(n) extra space.',
    optimizedApproach:
      'Place values with correctIndex = nums[i] - 1 while nums[i] != nums[correctIndex]. Scan indices j: wherever nums[j] != j + 1, add j + 1 to the output list.',
    stepByStepAlgorithm: [
      'Calculate correctIndex = nums[i] - 1.',
      'Swap when nums[i] != nums[correctIndex] so duplicates do not loop.',
      'Otherwise increment i.',
      'Scan the array: if nums[j] != j + 1, add j + 1 to the result.',
    ],
    javaCode: `class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i] - 1;
            if (nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
        List<Integer> missing = new ArrayList<>();
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] != j + 1) {
                missing.add(j + 1);
            }
        }
        return missing;
    }
}`,
    lineExplanations: {
      3: 'Initialize placement pointer i = 0.',
      5: 'For 1-based values [1..n], home index is nums[i] - 1.',
      6: 'Swap only if target slot does not already hold the same value (stops duplicate loops).',
      7: 'Swap nums[i] and nums[correctIndex].',
      11: 'Advance i when nums[i] is settled or is a duplicate of nums[correctIndex].',
      15: 'Scan all indices after placement.',
      16: 'Index j expects value j + 1; mismatch means j + 1 never appeared.',
      17: 'Record missing value j + 1.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) auxiliary, excluding output',
    commonMistakes: [
      'Adding nums[j] instead of j + 1 when scanning for disappeared numbers.',
      'Checking i != correctIndex instead of nums[i] != nums[correctIndex], causing infinite swaps on duplicates.',
    ],
    dryRun: [
      'nums = [4, 3, 2, 7, 8, 2, 3, 1]',
      'After cyclic sort -> [1, 2, 3, 4, 3, 2, 7, 8]',
      'j=4: nums[4]=3 != 5 -> add 5',
      'j=5: nums[5]=2 != 6 -> add 6 -> return [5, 6]',
    ],
    hints: [
      'Home index for value x in [1..n] is x - 1.',
      'After placing every distinct value at its home index, which indices hold the wrong value?',
    ],
    visualizerId: 'lc-448',
    defaultInputLabel: 'nums = [4, 3, 2, 7, 8, 2, 3, 1]',
    defaultInput: { nums: [4, 3, 2, 7, 8, 2, 3, 1] },
  },
  {
    id: 'lc-442',
    lcNumber: 442,
    title: 'Find All Duplicates in an Array',
    difficulty: 'Medium',
    topicId: 'cyclic-sort',
    patternId: 'cyclic-sort-index-placement',
    tags: ['Array', 'Cyclic Sort', 'Index Placement'],
    statement:
      'Given an integer array nums of length n where all the integers of nums are in the range [1, n] and each integer appears at most twice, return an array of all the integers that appear twice in O(n) time and constant auxiliary space.',
    constraints: ['n == nums.length', '1 <= n <= 10^5', '1 <= nums[i] <= n', 'Each element appears once or twice'],
    examples: [
      { input: 'nums = [4, 3, 2, 7, 8, 2, 3, 1]', output: '[2, 3]' },
      { input: 'nums = [1, 1, 2]', output: '[1]' },
      { input: 'nums = [1]', output: '[]' },
    ],
    identificationKeywords: ['range [1, n]', 'appears twice', 'all duplicates', 'O(n) time O(1) space'],
    whyPatternFits:
      'Placing one copy of each number at index x - 1 forces every second copy to remain stranded at a mismatched index j where nums[j] != j + 1.',
    bruteForceApproach: 'Use a HashSet to track seen integers in O(n) extra space.',
    optimizedApproach:
      'Run Cyclic Sort with correctIndex = nums[i] - 1. Then scan j: wherever nums[j] != j + 1, nums[j] is a duplicate value.',
    stepByStepAlgorithm: [
      'Calculate correctIndex = nums[i] - 1.',
      'Swap when nums[i] != nums[correctIndex].',
      'Otherwise increment i.',
      'Scan the array: if nums[j] != j + 1, add nums[j] to the result.',
    ],
    javaCode: `class Solution {
    public List<Integer> findDuplicates(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i] - 1;
            if (nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
        List<Integer> duplicates = new ArrayList<>();
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] != j + 1) {
                duplicates.add(nums[j]);
            }
        }
        return duplicates;
    }
}`,
    lineExplanations: {
      5: 'Compute target index nums[i] - 1.',
      6: 'Swap if target index does not already hold nums[i].',
      7: 'Execute in-place swap.',
      11: 'Advance i when settled or duplicate already sits at correctIndex.',
      15: 'Scan placed array.',
      16: 'Any element not matching its index (nums[j] != j + 1) is an extra duplicate copy.',
      17: 'Collect the duplicate value nums[j] (not j + 1).',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) auxiliary, excluding output',
    commonMistakes: [
      'Adding j + 1 (the missing number) instead of nums[j] (the duplicate number).',
    ],
    dryRun: [
      'nums = [4, 3, 2, 7, 8, 2, 3, 1]',
      'Sorted placement -> [1, 2, 3, 4, 3, 2, 7, 8]',
      'j=4: nums[4]=3 != 5 -> duplicate 3',
      'j=5: nums[5]=2 != 6 -> duplicate 2 -> return [3, 2]',
    ],
    hints: [
      'Contrast with LC 448: at a mismatched index j, j + 1 is missing and nums[j] is the duplicate.',
    ],
    visualizerId: 'lc-442',
    defaultInputLabel: 'nums = [4, 3, 2, 7, 8, 2, 3, 1]',
    defaultInput: { nums: [4, 3, 2, 7, 8, 2, 3, 1] },
  },
  {
    id: 'lc-287',
    lcNumber: 287,
    title: 'Find the Duplicate Number',
    difficulty: 'Medium',
    topicId: 'cyclic-sort',
    patternId: 'floyd-cycle-detection-array',
    tags: ['Array', 'Two Pointers', "Floyd's Cycle Detection", 'Fast & Slow'],
    statement:
      'Given an array of integers nums containing n + 1 integers where each integer is in the range [1, n] inclusive, there is only one repeated number in nums. Return this repeated number without modifying the array nums and using only constant extra space.',
    constraints: [
      '1 <= n <= 10^5',
      'nums.length == n + 1',
      '1 <= nums[i] <= n',
      'Must NOT modify nums and must use O(1) extra space',
    ],
    examples: [
      { input: 'nums = [1, 3, 4, 2, 2]', output: '2' },
      { input: 'nums = [3, 1, 3, 4, 2]', output: '3' },
      { input: 'nums = [3, 3, 3, 3, 3]', output: '3' },
    ],
    identificationKeywords: ['do not modify array', 'constant extra space', 'n + 1 integers', 'repeated number'],
    whyPatternFits:
      'Because modifying the array is forbidden, standard Cyclic Sort cannot be used. Treating index -> nums[index] as a linked list turns the duplicate value into a cycle entry node, solved in O(n) time and O(1) space by Floyd’s two-phase Tortoise & Hare.',
    bruteForceApproach: 'Sort a copy or track seen elements in a HashSet (O(n log n) or O(n) space, or mutates input).',
    optimizedApproach:
      'Phase 1: Advance slow = nums[slow] and fast = nums[nums[fast]] from 0 until slow == fast. Phase 2: Reset slow = 0 and advance both by 1 step until slow == fast again; return slow.',
    stepByStepAlgorithm: [
      'Phase 1: Initialize slow = 0 and fast = 0.',
      'Move slow = nums[slow] (1 step) and fast = nums[nums[fast]] (2 steps) until they meet.',
      'Phase 2: Reset slow = 0 and keep fast at the meeting point.',
      'Move both 1 step at a time (slow = nums[slow], fast = nums[fast]).',
      'Return their next meeting point — the duplicate number.',
    ],
    javaCode: `class Solution {
    public int findDuplicate(int[] nums) {
        int slow = 0;
        int fast = 0;
        do {
            slow = nums[slow];
            fast = nums[nums[fast]];
        } while (slow != fast);

        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
}`,
    lineExplanations: {
      3: 'Phase 1: Tortoise starts at index 0 (unreachable by 1..n values, guaranteed outside cycle).',
      4: 'Hare starts at index 0.',
      6: 'Slow takes 1 hop along index -> nums[index].',
      7: 'Fast takes 2 hops along index -> nums[nums[index]].',
      8: 'Loop until slow and fast collide inside the cycle.',
      10: 'Phase 2: Reset slow back to 0 while keeping fast at collision point.',
      12: 'Move slow 1 hop.',
      13: 'Move fast 1 hop.',
      15: 'Meeting point is the cycle entrance, which is the duplicate value.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using Cyclic Sort swaps when the problem explicitly forbids modifying nums.',
      'Returning the Phase 1 collision index directly without running Phase 2.',
      'Using while (slow != fast) instead of do-while when initializing both slow = 0 and fast = 0.',
    ],
    dryRun: [
      'nums = [1, 3, 4, 2, 2] (0 -> 1 -> 3 -> 2 -> 4 -> 2 ...)',
      'Phase 1: (0,0) -> (1,3) -> (3,4) -> (2,4) -> (4,4) meet at 4',
      'Phase 2: slow=0, fast=4 -> (1,2) -> (3,4) -> (2,2) meet at 2',
      'Return duplicate = 2',
    ],
    hints: [
      'Standard Cyclic Sort mutates the array, which violates the problem rule.',
      'Model index -> nums[index] as linked list edges; a duplicate value creates a cycle.',
      'Phase 1 finds a point inside the cycle; Phase 2 resets slow = 0 to locate the cycle entrance.',
    ],
    visualizerId: 'lc-287',
    defaultInputLabel: 'nums = [1, 3, 4, 2, 2]',
    defaultInput: { nums: [1, 3, 4, 2, 2] },
  },
  {
    id: 'lc-645',
    lcNumber: 645,
    title: 'Set Mismatch',
    difficulty: 'Easy',
    topicId: 'cyclic-sort',
    patternId: 'cyclic-sort-index-placement',
    tags: ['Array', 'Cyclic Sort', 'Index Placement'],
    statement:
      'You have a set of integers s, which originally contains all the numbers from 1 to n. Unfortunately, due to some error, one of the numbers in s got duplicated to another number in the set, which results in repetition of one number and loss of another number. Return the number that occurs twice and the number that is missing as [duplicate, missing].',
    constraints: ['2 <= nums.length <= 10^4', '1 <= nums[i] <= 10^4'],
    examples: [
      { input: 'nums = [1, 2, 2, 4]', output: '[2, 3]' },
      { input: 'nums = [1, 1]', output: '[1, 2]' },
    ],
    identificationKeywords: ['1 to n', 'one duplicated', 'one missing', 'return [duplicate, missing]'],
    whyPatternFits:
      'Cyclic sort places 1..n at index x - 1. The single mismatched slot j simultaneously exposes both the duplicate (nums[j]) and the missing number (j + 1).',
    bruteForceApproach: 'Count occurrences using a HashMap or frequency array of size n + 1 in O(n) space.',
    optimizedApproach:
      'Cyclic sort with correctIndex = nums[i] - 1. Scan j: when nums[j] != j + 1, return { nums[j], j + 1 }.',
    stepByStepAlgorithm: [
      'Calculate correctIndex = nums[i] - 1.',
      'Swap when nums[i] != nums[correctIndex].',
      'Otherwise increment i.',
      'Scan j: when nums[j] != j + 1, duplicate = nums[j] and missing = j + 1.',
    ],
    javaCode: `class Solution {
    public int[] findErrorNums(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i] - 1;
            if (nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] != j + 1) {
                return new int[] { nums[j], j + 1 };
            }
        }
        return new int[] { -1, -1 };
    }
}`,
    lineExplanations: {
      5: 'Compute canonical index nums[i] - 1.',
      6: 'Swap if target index does not yet hold nums[i].',
      7: 'Swap nums[i] into correctIndex.',
      11: 'Advance i when element is placed or duplicate.',
      14: 'Scan for the single mismatched index.',
      16: 'Return [duplicate = nums[j], missing = j + 1].',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Returning [j + 1, nums[j]] — order must be [duplicate, missing].',
    ],
    dryRun: [
      'nums = [1, 2, 2, 4]',
      'Already placed: 1@0, 2@1, 2!=3 -> skip, 4@3',
      'j=2: nums[2]=2 != 3 -> duplicate=2, missing=3 -> return [2, 3]',
    ],
    hints: [
      'At the mismatched index j, what is stored there (duplicate) and what should have been there (missing)?',
    ],
    visualizerId: 'lc-645',
    defaultInputLabel: 'nums = [1, 2, 2, 4]',
    defaultInput: { nums: [1, 2, 2, 4] },
  },
  {
    id: 'lc-41',
    lcNumber: 41,
    title: 'First Missing Positive',
    difficulty: 'Hard',
    topicId: 'cyclic-sort',
    patternId: 'cyclic-sort-index-placement',
    tags: ['Array', 'Cyclic Sort', 'Index Placement'],
    statement:
      'Given an unsorted integer array nums, return the smallest positive integer that is not present in nums. You must implement an algorithm that runs in O(n) time and uses O(1) auxiliary space.',
    constraints: ['1 <= nums.length <= 10^5', '-2^31 <= nums[i] <= 2^31 - 1'],
    examples: [
      { input: 'nums = [1, 2, 0]', output: '3' },
      { input: 'nums = [3, 4, -1, 1]', output: '2' },
      { input: 'nums = [7, 8, 9, 11, 12]', output: '1' },
    ],
    identificationKeywords: ['smallest positive integer', 'unsorted', 'O(n) time', 'O(1) auxiliary space'],
    whyPatternFits:
      'For an array of length n, the smallest missing positive integer must lie in [1, n + 1]. Ignoring values <= 0 or > n, Cyclic Sort places every positive value in [1, n] at index x - 1 in O(n) time and O(1) space.',
    bruteForceApproach: 'Put positive numbers in a HashSet (O(n) space) or sort the array (O(n log n) time).',
    optimizedApproach:
      'Only swap values in [1, n] to correctIndex = nums[i] - 1 while nums[i] != nums[correctIndex]. Then scan j: return first j + 1 where nums[j] != j + 1, or n + 1 if all match.',
    stepByStepAlgorithm: [
      'Calculate correctIndex = nums[i] - 1.',
      'Only process numbers in range 1 to n (ignore <= 0 and > n).',
      'Swap when nums[i] != nums[correctIndex].',
      'Otherwise increment i.',
      'Scan j: if nums[j] != j + 1 return j + 1; if all match, return n + 1.',
    ],
    javaCode: `class Solution {
    public int firstMissingPositive(int[] nums) {
        int i = 0;
        while (i < nums.length) {
            int correctIndex = nums[i] - 1;
            if (nums[i] > 0 && nums[i] <= nums.length && nums[i] != nums[correctIndex]) {
                int temp = nums[i];
                nums[i] = nums[correctIndex];
                nums[correctIndex] = temp;
            } else {
                i++;
            }
        }
        for (int j = 0; j < nums.length; j++) {
            if (nums[j] != j + 1) {
                return j + 1;
            }
        }
        return nums.length + 1;
    }
}`,
    lineExplanations: {
      5: 'Compute target index nums[i] - 1 (valid only when 1 <= nums[i] <= n).',
      6: 'Guard bounds: ignore <= 0 and > n, and avoid infinite loop on duplicates.',
      7: 'Swap valid positive number into its canonical index.',
      11: 'Skip out-of-range, settled, or duplicate elements.',
      14: 'Scan from index 0 to find the smallest missing positive.',
      16: 'First index j with nums[j] != j + 1 means j + 1 is missing.',
      19: 'All 1..n are present, so n + 1 is the first missing positive.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Computing nums[nums[i] - 1] before checking nums[i] > 0 && nums[i] <= nums.length (ArrayIndexOutOfBoundsException!).',
      'Returning nums.length instead of nums.length + 1 when [1..n] are all present.',
    ],
    dryRun: [
      'nums = [3, 4, -1, 1]',
      'i=0 (3): swap(0, 2) -> [-1, 4, 3, 1]',
      'i=0 (-1): out of range -> i=1',
      'i=1 (4): swap(1, 3) -> [-1, 1, 3, 4]',
      'i=1 (1): swap(1, 0) -> [1, -1, 3, 4]',
      'Scan: j=0(1==1), j=1(-1!=2) -> return 2',
    ],
    hints: [
      'With n slots, the answer can never exceed n + 1.',
      'Ignore negatives, zeroes, and values > n; only place values in [1..n].',
    ],
    visualizerId: 'lc-41',
    defaultInputLabel: 'nums = [3, 4, -1, 1]',
    defaultInput: { nums: [3, 4, -1, 1] },
  },
];
