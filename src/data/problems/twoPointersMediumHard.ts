import type { ProblemItem } from '../../types/dsa';

export const TWO_POINTERS_MEDIUM_HARD: ProblemItem[] = [
  {
    id: 'lc-11',
    lcNumber: 11,
    title: 'Container With Most Water',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'opposite-direction',
    tags: ['Array', 'Two Pointers', 'Greedy'],
    statement:
      'You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]). Find two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.',
    constraints: ['n == height.length', '2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Lines at index 1 (8) and 8 (7): width 7 * min(8,7) = 49.' },
      { input: 'height = [1,1]', output: '1' },
    ],
    identificationKeywords: ['most water', 'two lines', 'area = width * min(height)'],
    whyPatternFits:
      'Starting at the widest span (left=0, right=n-1), moving inward strictly decreases width. The only way to potentially increase area is to replace the shorter limiting wall.',
    bruteForceApproach: 'Evaluate area = (j - i) * Math.min(height[i], height[j]) for all O(n²) pairs.',
    optimizedApproach: 'Start left = 0, right = n - 1. Compute area, update maxArea, and advance whichever pointer has the smaller height.',
    stepByStepAlgorithm: [
      'Initialize left = 0, right = height.length - 1, maxArea = 0.',
      'While left < right:',
      'Compute area = (right - left) * Math.min(height[left], height[right]).',
      'Update maxArea = Math.max(maxArea, area).',
      'If height[left] < height[right], increment left++; else decrement right--.',
    ],
    javaCode: `class Solution {
    public int maxArea(int[] height) {
        int left = 0;
        int right = height.length - 1;
        int maxArea = 0;
        while (left < right) {
            int width = right - left;
            int minHeight = Math.min(height[left], height[right]);
            maxArea = Math.max(maxArea, width * minHeight);
            if (height[left] < height[right]) {
                left++;
            } else {
                right--;
            }
        }
        return maxArea;
    }
}`,
    lineExplanations: {
      3: 'Start at leftmost wall.',
      4: 'Start at rightmost wall for maximum initial width.',
      5: 'Track best area seen so far.',
      7: 'Current horizontal distance between walls.',
      8: 'Water level is bounded by the shorter wall.',
      9: 'Update global maximum area.',
      10: 'Left wall is shorter — keeping it can never beat current area with narrower width, so move left++.',
      12: 'Right wall is shorter or equal — move right-- to search for a taller wall.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Moving the taller pointer instead of the shorter pointer.',
      'Confusing Container With Most Water (2 walls, no bars inside) with Trapping Rain Water (cumulative sum over bars).',
    ],
    dryRun: [
      'height = [1,8,6,2,5,4,8,3,7]',
      'l=0(1), r=8(7): w=8, h=1 -> area=8; l=1',
      'l=1(8), r=8(7): w=7, h=7 -> area=49; r=7',
      'No narrower container exceeds 49 -> return 49',
    ],
    hints: [
      'Area = (right - left) * min(height[left], height[right]).',
      'When width decreases by 1, moving the taller wall inward can NEVER raise min(height[left], height[right]).',
    ],
    visualizerId: 'lc-11',
    defaultInputLabel: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]',
    defaultInput: { nums: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  },
  {
    id: 'lc-15',
    lcNumber: 15,
    title: '3Sum',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'fixed-element-two-pointers',
    tags: ['Array', 'Two Pointers', 'Sorting'],
    statement:
      'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0. Notice that the solution set must not contain duplicate triplets.',
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    examples: [
      { input: 'nums = [-1, 0, 1, 2, -1, -4]', output: '[[-1, -1, 2], [-1, 0, 1]]' },
      { input: 'nums = [0, 1, 1]', output: '[]' },
      { input: 'nums = [0, 0, 0]', output: '[[0, 0, 0]]' },
    ],
    identificationKeywords: ['triplets', 'sum == 0', 'no duplicate triplets'],
    whyPatternFits:
      'Sorting puts duplicates side-by-side and lets us fix nums[i], then reduce the remaining pair search to an O(n) opposite-direction two-pointer scan.',
    bruteForceApproach: 'Check all O(n³) triplets and deduplicate via a HashSet of sorted lists.',
    optimizedApproach: 'Sort nums. Fix i (skipping duplicates and stopping if nums[i] > 0). Sweep left = i + 1, right = n - 1, skipping duplicate inner values upon match.',
    stepByStepAlgorithm: [
      'Sort nums ascending.',
      'For i from 0 to n - 3: if nums[i] > 0 break; if i > 0 && nums[i] == nums[i - 1] continue.',
      'Set left = i + 1, right = n - 1.',
      'While left < right, compute sum = nums[i] + nums[left] + nums[right].',
      'If sum == 0, record triplet, skip duplicate left and right values, then left++, right--.',
      'Else if sum < 0, left++; else right--.',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        Arrays.sort(nums);
        for (int i = 0; i < nums.length - 2; i++) {
            if (nums[i] > 0) break;
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int left = i + 1;
            int right = nums.length - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (sum == 0) {
                    res.add(Arrays.asList(nums[i], nums[left], nums[right]));
                    while (left < right && nums[left] == nums[left + 1]) left++;
                    while (left < right && nums[right] == nums[right - 1]) right--;
                    left++;
                    right--;
                } else if (sum < 0) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        return res;
    }
}`,
    lineExplanations: {
      4: 'Sorting brings duplicates together and enables two-pointer monotonicity.',
      6: 'Pruning: if smallest value nums[i] > 0, no triplet can sum to 0.',
      7: 'Skip duplicate anchor values to prevent duplicate triplets.',
      8: 'Initialize two pointers over remaining suffix.',
      11: 'Evaluate triplet sum.',
      13: 'Record valid unique triplet.',
      14: 'Skip duplicate left values.',
      15: 'Skip duplicate right values.',
      16: 'Move both pointers to search for next distinct pair.',
      18: 'Sum too small; advance left.',
      20: 'Sum too large; retreat right.',
    },
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(log n) sorting overhead (excluding output)',
    commonMistakes: [
      'Skipping duplicate check at i or at left/right, returning duplicate triplets.',
      'Breaking early on nums[i] > 0 in variants where target != 0 (only valid when target == 0).',
    ],
    dryRun: [
      'nums = [-1, 0, 1, 2, -1, -4] -> sorted: [-4, -1, -1, 0, 1, 2]',
      'i=0 (-4): no pair sums to 4',
      'i=1 (-1): l=2(-1), r=5(2) -> sum=0 -> [-1,-1,2]; l=3(0), r=4(1) -> sum=0 -> [-1,0,1]',
      'i=2 (-1): skipped (duplicate of i=1)',
    ],
    hints: [
      'Sort the array first so duplicates are adjacent.',
      'Fix one number nums[i] and solve Two Sum II on [i + 1 .. n - 1] for -nums[i].',
      'Deduplicate both the outer index i and inner left/right indices.',
    ],
    visualizerId: 'lc-15',
    defaultInputLabel: 'nums = [-1, 0, 1, 2, -1, -4]',
    defaultInput: { nums: [-1, 0, 1, 2, -1, -4] },
  },
  {
    id: 'lc-16',
    lcNumber: 16,
    title: '3Sum Closest',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'fixed-element-two-pointers',
    tags: ['Array', 'Two Pointers', 'Sorting'],
    statement:
      'Given an integer array nums of length n and an integer target, find three integers in nums such that the sum is closest to target. Return the sum of the three integers. You may assume that each input would have exactly one solution.',
    constraints: ['3 <= nums.length <= 500', '-1000 <= nums[i] <= 1000', '-10^4 <= target <= 10^4'],
    examples: [
      { input: 'nums = [-1, 2, 1, -4], target = 1', output: '2', explanation: '-1 + 2 + 1 = 2 is closest to 1.' },
      { input: 'nums = [0, 0, 0], target = 1', output: '0' },
    ],
    identificationKeywords: ['three integers', 'closest to target', 'return sum'],
    whyPatternFits:
      'Sorting lets us fix i and steer left/right monotonically toward target while tracking the minimum |sum - target| seen.',
    bruteForceApproach: 'Evaluate all O(n³) triplets and track minimum absolute difference.',
    optimizedApproach: 'Sort nums. Initialize closest = nums[0] + nums[1] + nums[2]. For each i, move left/right based on sum < target or sum > target, updating closest.',
    stepByStepAlgorithm: [
      'Sort nums ascending and initialize closest = nums[0] + nums[1] + nums[2].',
      'For i from 0 to n - 3:',
      'Set left = i + 1, right = n - 1.',
      'While left < right, compute sum = nums[i] + nums[left] + nums[right].',
      'If |sum - target| < |closest - target|, set closest = sum.',
      'If sum == target return sum; if sum < target left++; else right--.',
    ],
    javaCode: `class Solution {
    public int threeSumClosest(int[] nums, int target) {
        Arrays.sort(nums);
        int closest = nums[0] + nums[1] + nums[2];
        for (int i = 0; i < nums.length - 2; i++) {
            int left = i + 1;
            int right = nums.length - 1;
            while (left < right) {
                int sum = nums[i] + nums[left] + nums[right];
                if (Math.abs(sum - target) < Math.abs(closest - target)) {
                    closest = sum;
                }
                if (sum == target) {
                    return sum;
                } else if (sum < target) {
                    left++;
                } else {
                    right--;
                }
            }
        }
        return closest;
    }
}`,
    lineExplanations: {
      3: 'Sort array to steer pair sums monotonically.',
      4: 'Seed closest with a valid initial triplet sum (avoids sentinel overflow issues).',
      5: 'Fix the first element of the triplet.',
      9: 'Evaluate current triplet sum.',
      10: 'Update closest whenever current distance to target is smaller.',
      13: 'Exact match has distance 0 — cannot be beaten.',
      15: 'Sum is below target — move left++ to increase sum.',
      17: 'Sum is above target — move right-- to decrease sum.',
    },
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(log n) sorting overhead',
    commonMistakes: [
      'Initializing closest = Integer.MAX_VALUE and subtracting negative target, causing integer overflow.',
      'Returning Math.abs(closest - target) instead of closest sum itself.',
    ],
    dryRun: [
      'nums = [-1, 2, 1, -4], target = 1 -> sorted: [-4, -1, 1, 2]',
      'closest = -4 + -1 + 1 = -4',
      'i=0 (-4), l=1 (-1), r=3 (2) -> sum=-3 (closer than -4) -> l=2(1), r=3(2) -> sum=-1',
      'i=1 (-1), l=2 (1), r=3 (2) -> sum=2 (|2-1|=1) -> return 2',
    ],
    hints: [
      'Initialize closest using the first three elements after sorting.',
      'Steer left/right toward target just like Two Sum II, updating closest on each step.',
    ],
    visualizerId: 'lc-16',
    defaultInputLabel: 'nums = [-1, 2, 1, -4], target = 1',
    defaultInput: { nums: [-1, 2, 1, -4], target: 1 },
  },
  {
    id: 'lc-18',
    lcNumber: 18,
    title: '4Sum',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'fixed-element-two-pointers',
    tags: ['Array', 'Two Pointers', 'Sorting'],
    statement:
      'Given an array nums of n integers, return an array of all the unique quadruplets [nums[a], nums[b], nums[c], nums[d]] such that 0 <= a, b, c, d < n, all four indices are distinct, and nums[a] + nums[b] + nums[c] + nums[d] == target.',
    constraints: ['1 <= nums.length <= 200', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9'],
    examples: [
      { input: 'nums = [1, 0, -1, 0, -2, 2], target = 0', output: '[[-2,-1,1,2], [-2,0,0,2], [-1,0,0,1]]' },
      { input: 'nums = [2, 2, 2, 2, 2], target = 8', output: '[[2, 2, 2, 2]]' },
    ],
    identificationKeywords: ['unique quadruplets', 'sum == target', 'values up to 10^9'],
    whyPatternFits:
      'Extends 3Sum by sorting and fixing two outer elements (i and j), then solving the inner 2-Sum with opposite-direction pointers in O(n³) overall.',
    bruteForceApproach: 'Four nested loops in O(n⁴) plus HashSet deduplication.',
    optimizedApproach: 'Sort nums. Fix i and j (skipping duplicates at each level). Use left = j + 1, right = n - 1 with 64-bit long sum to prevent int overflow.',
    stepByStepAlgorithm: [
      'Sort nums ascending.',
      'Loop i from 0 to n - 4, skipping duplicates (i > 0 && nums[i] == nums[i - 1]).',
      'Loop j from i + 1 to n - 3, skipping duplicates (j > i + 1 && nums[j] == nums[j - 1]).',
      'Sweep left = j + 1 and right = n - 1 using long sum = (long) nums[i] + nums[j] + nums[left] + nums[right].',
      'Record matches and skip duplicate left/right values.',
    ],
    javaCode: `class Solution {
    public List<List<Integer>> fourSum(int[] nums, int target) {
        List<List<Integer>> res = new ArrayList<>();
        Arrays.sort(nums);
        int n = nums.length;
        for (int i = 0; i < n - 3; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            for (int j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && nums[j] == nums[j - 1]) continue;
                int left = j + 1;
                int right = n - 1;
                while (left < right) {
                    long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];
                    if (sum == target) {
                        res.add(Arrays.asList(nums[i], nums[j], nums[left], nums[right]));
                        while (left < right && nums[left] == nums[left + 1]) left++;
                        while (left < right && nums[right] == nums[right - 1]) right--;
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
        return res;
    }
}`,
    lineExplanations: {
      4: 'Sort array to allow duplicate skipping and monotonic two-pointer movement.',
      6: 'First fixed pointer i.',
      7: 'Deduplicate outer i.',
      8: 'Second fixed pointer j.',
      9: 'Deduplicate inner j (note j > i + 1, not j > 0).',
      13: 'Cast to long to avoid 32-bit int overflow when values are near 10^9.',
      15: 'Append valid quadruplet.',
      16: 'Skip duplicate left and right entries before moving both inward.',
    },
    timeComplexity: 'O(n³)',
    spaceComplexity: 'O(log n) sorting overhead',
    commonMistakes: [
      '32-bit int overflow on [1000000000, 1000000000, 1000000000, 1000000000].',
      'Writing j > 0 instead of j > i + 1 for the j duplicate guard.',
    ],
    dryRun: [
      'nums = [1, 0, -1, 0, -2, 2], target = 0 -> sorted: [-2, -1, 0, 0, 1, 2]',
      'i=0(-2), j=1(-1): l=2(0), r=5(2) sum=-1 -> l=3(0) sum=-1 -> l=4(1) sum=0 -> [-2,-1,1,2]',
      'i=0(-2), j=2(0): l=3(0), r=5(2) sum=0 -> [-2,0,0,2]',
      'i=1(-1), j=2(0): l=3(0), r=4(1) sum=0 -> [-1,0,0,1]',
    ],
    hints: [
      'Fix two indices i and j, then run Two Sum II on the remaining suffix.',
      'Check constraints: -10^9 <= nums[i] <= 10^9 means 4 * nums[i] overflows int! Use long.',
      'Be careful with the j duplicate check: j > i + 1.',
    ],
    visualizerId: 'lc-18',
    defaultInputLabel: 'nums = [1, 0, -1, 0, -2, 2], target = 0',
    defaultInput: { nums: [1, 0, -1, 0, -2, 2], target: 0 },
  },
  {
    id: 'lc-75',
    lcNumber: 75,
    title: 'Sort Colors',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'dutch-national-flag',
    tags: ['Array', 'Two Pointers', 'Sorting', 'Dutch National Flag'],
    statement:
      'Given an array nums with n objects colored red, white, or blue, sort them in-place so that objects of the same color are adjacent, with the colors in the order red, white, and blue. We will use the integers 0, 1, and 2 to represent red, white, and blue respectively. You must solve this problem without using the library sort function, ideally in a single pass with constant space.',
    constraints: ['n == nums.length', '1 <= n <= 300', 'nums[i] is 0, 1, or 2'],
    examples: [
      { input: 'nums = [2, 0, 2, 1, 1, 0]', output: '[0, 0, 1, 1, 2, 2]' },
      { input: 'nums = [2, 0, 1]', output: '[0, 1, 2]' },
    ],
    identificationKeywords: ['0, 1, and 2', 'in-place', 'one-pass', 'constant space'],
    whyPatternFits:
      'Dutch National Flag partitions 3 distinct values in a single O(n) pass using low, mid, and high boundaries.',
    bruteForceApproach: 'Two-pass counting sort: count 0s, 1s, 2s in pass 1 and overwrite array in pass 2.',
    optimizedApproach: 'Maintain [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..n-1]=2. Process nums[mid] until mid > high.',
    stepByStepAlgorithm: [
      'Initialize low = 0, mid = 0, high = nums.length - 1.',
      'While mid <= high:',
      'If nums[mid] == 0: swap(low, mid), low++, mid++.',
      'Else if nums[mid] == 1: mid++.',
      'Else (nums[mid] == 2): swap(mid, high), high-- (keep mid unchanged to inspect swapped element).',
    ],
    javaCode: `class Solution {
    public void sortColors(int[] nums) {
        int low = 0;
        int mid = 0;
        int high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                int tmp = nums[low];
                nums[low] = nums[mid];
                nums[mid] = tmp;
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                int tmp = nums[mid];
                nums[mid] = nums[high];
                nums[high] = tmp;
                high--;
            }
        }
    }
}`,
    lineExplanations: {
      3: 'low marks the end of the 0s zone.',
      4: 'mid scans the unknown region.',
      5: 'high marks the start of the 2s zone.',
      6: 'Continue while unknown zone [mid..high] is non-empty.',
      7: 'Found 0: swap into low boundary; both low and mid advance because nums[low] was already inspected (1 or self).',
      13: 'Found 1: already belongs in middle zone, advance mid.',
      15: 'Found 2: swap into high boundary and shrink high--, but do NOT increment mid because incoming nums[high] is uninspected.',
    },
    timeComplexity: 'O(n) single pass',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Advancing mid after swapping with high — leaves an uninspected 0 or 2 stranded in the middle!',
      'Using mid < high instead of mid <= high.',
    ],
    dryRun: [
      'nums = [2, 0, 2, 1, 1, 0]',
      'low=0, mid=0, high=5: nums[0]=2 -> swap(0,5) -> [0,0,2,1,1,2], high=4 (mid stays 0)',
      'mid=0: nums[0]=0 -> swap(0,0), low=1, mid=1',
      'mid=1: nums[1]=0 -> swap(1,1), low=2, mid=2',
      'mid=2: nums[2]=2 -> swap(2,4) -> [0,0,1,1,2,2], high=3 (mid stays 2)',
      'mid=2: nums[2]=1 -> mid=3; mid=3: nums[3]=1 -> mid=4 > high(3) -> done!',
    ],
    hints: [
      'Divide the array into 4 zones using low, mid, and high.',
      'Why does mid advance when swapping with low, but NOT when swapping with high?',
    ],
    visualizerId: 'lc-75',
    defaultInputLabel: 'nums = [2, 0, 2, 1, 1, 0]',
    defaultInput: { nums: [2, 0, 2, 1, 1, 0] },
  },
  {
    id: 'lc-80',
    lcNumber: 80,
    title: 'Remove Duplicates from Sorted Array II',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'same-direction-read-write',
    tags: ['Array', 'Two Pointers'],
    statement:
      'Given an integer array nums sorted in non-decreasing order, remove some duplicates in-place such that each unique element appears at most twice. The relative order of the elements should be kept the same. Return k after placing the final result in the first k slots of nums.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-10^4 <= nums[i] <= 10^4', 'nums is sorted in non-decreasing order'],
    examples: [
      { input: 'nums = [1, 1, 1, 2, 2, 3]', output: '5, nums = [1, 1, 2, 2, 3, _]' },
      { input: 'nums = [0, 0, 1, 1, 1, 1, 2, 3, 3]', output: '7, nums = [0, 0, 1, 1, 2, 3, 3, _, _]' },
    ],
    identificationKeywords: ['sorted', 'at most twice', 'in-place', 'return k'],
    whyPatternFits:
      'Generalizes LC 26 (at most 1 -> compare with write - 1) to at most 2: since the compacted prefix is sorted, nums[read] can be kept iff write < 2 or nums[read] != nums[write - 2].',
    bruteForceApproach: 'Use a frequency HashMap or count variable alongside an auxiliary list in O(n) space.',
    optimizedApproach: 'Maintain write = 0. For each read, keep nums[read] if write < 2 || nums[read] != nums[write - 2].',
    stepByStepAlgorithm: [
      'Initialize write = 0.',
      'Loop read from 0 to nums.length - 1.',
      'If write < 2 or nums[read] != nums[write - 2], assign nums[write++] = nums[read].',
      'Return write.',
    ],
    javaCode: `class Solution {
    public int removeDuplicates(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (write < 2 || nums[read] != nums[write - 2]) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`,
    lineExplanations: {
      3: 'write marks the end of the compacted prefix allowing up to 2 duplicates.',
      4: 'read scans every element in order.',
      5: 'First 2 elements always fit; thereafter, nums[read] is valid iff it differs from the element two positions back in the clean prefix.',
      6: 'Write accepted value into nums[write].',
      7: 'Advance write boundary.',
      10: 'Return valid prefix length.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Comparing nums[read] != nums[read - 2] — fails once earlier elements are overwritten!',
    ],
    dryRun: [
      'nums = [1, 1, 1, 2, 2, 3]',
      'read=0(1): write<2 -> nums[0]=1, write=1',
      'read=1(1): write<2 -> nums[1]=1, write=2',
      'read=2(1): nums[2]==nums[0] (1==1) -> skip',
      'read=3(2): nums[3]!=nums[0] (2!=1) -> nums[2]=2, write=3',
      'read=4(2): nums[4]!=nums[1] (2!=1) -> nums[3]=2, write=4',
      'read=5(3): nums[5]!=nums[2] (3!=2) -> nums[4]=3, write=5 -> return 5',
    ],
    hints: [
      'Think about the generalized rule for at most K duplicates.',
      'Compare the incoming element against nums[write - 2], NOT nums[read - 2].',
    ],
    visualizerId: 'lc-80',
    defaultInputLabel: 'nums = [1, 1, 1, 2, 2, 3]',
    defaultInput: { nums: [1, 1, 1, 2, 2, 3] },
  },
  {
    id: 'lc-443',
    lcNumber: 443,
    title: 'String Compression',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'same-direction-read-write',
    tags: ['String', 'Two Pointers'],
    statement:
      'Given an array of characters chars, compress it using the following algorithm: Begin with an empty string s. For each group of consecutive repeating characters in chars, if the group length is 1, append the character to s; otherwise, append the character followed by the group length. The compressed string s should not be returned separately, but instead be stored in the input character array chars in-place (with group lengths >= 10 split into multiple characters). Return the new length of the array.',
    constraints: ['1 <= chars.length <= 2000', 'chars[i] is lowercase/uppercase English letter, digit, or symbol'],
    examples: [
      { input: 'chars = ["a","a","b","b","c","c","c"]', output: '6, chars = ["a","2","b","2","c","3",_]' },
      { input: 'chars = ["a"]', output: '1, chars = ["a"]' },
      { input: 'chars = ["a","b","b","b","b","b","b","b","b","b","b","b","b"]', output: '4, chars = ["a","b","1","2",...]' },
    ],
    identificationKeywords: ['consecutive repeating', 'compress in-place', 'constant extra space', 'return new length'],
    whyPatternFits:
      'Compressed output is always shorter or equal to input length, so a read pointer scanning full character runs never gets overwritten by the slower write pointer.',
    bruteForceApproach: 'Build a StringBuilder in O(n) space and copy characters back into chars.',
    optimizedApproach: 'read scans each consecutive group to count its run length; write writes the char and, if count > 1, writes each digit of Integer.toString(count).',
    stepByStepAlgorithm: [
      'Initialize write = 0, read = 0.',
      'While read < chars.length:',
      'Capture current = chars[read] and count = 0.',
      'Advance read while read < chars.length && chars[read] == current, incrementing count.',
      'Write chars[write++] = current.',
      'If count > 1, convert count to characters and write each digit to chars[write++].',
      'Return write.',
    ],
    javaCode: `class Solution {
    public int compress(char[] chars) {
        int write = 0;
        int read = 0;
        while (read < chars.length) {
            char current = chars[read];
            int count = 0;
            while (read < chars.length && chars[read] == current) {
                read++;
                count++;
            }
            chars[write++] = current;
            if (count > 1) {
                for (char digit : Integer.toString(count).toCharArray()) {
                    chars[write++] = digit;
                }
            }
        }
        return write;
    }
}`,
    lineExplanations: {
      3: 'write tracks position in compressed output.',
      4: 'read scans full groups of identical characters.',
      6: 'Remember the character for this run.',
      8: 'Count consecutive occurrences of current.',
      12: 'Always write the character itself.',
      13: 'Only write count digits when run length > 1.',
      14: 'Split multi-digit counts like 12 into separate characters "1", "2".',
      19: 'Return compressed length.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) (at most 4 digits for length <= 2000)',
    commonMistakes: [
      'Writing "1" when count == 1 (problem specifies omitting count for single occurrences).',
      'Failing to split multi-digit counts (e.g., 12 must occupy two char slots: "1" and "2").',
    ],
    dryRun: [
      'chars = ["a","a","b","b","c","c","c"]',
      'Run a: count=2 -> write a, 2 -> write=2',
      'Run b: count=2 -> write b, 2 -> write=4',
      'Run c: count=3 -> write c, 3 -> write=6 -> return 6',
    ],
    hints: [
      'Advance read across a whole group of identical characters before writing.',
      'Remember to handle counts >= 10 digit by digit.',
    ],
    visualizerId: 'lc-443',
    defaultInputLabel: 'chars = ["a","a","b","b","c","c","c"]',
    defaultInput: { chars: ['a', 'a', 'b', 'b', 'c', 'c', 'c'] },
  },
  {
    id: 'lc-881',
    lcNumber: 881,
    title: 'Boats to Save People',
    difficulty: 'Medium',
    topicId: 'two-pointers',
    patternId: 'greedy-pairing-sorting',
    tags: ['Array', 'Two Pointers', 'Greedy', 'Sorting'],
    statement:
      'You are given an array people where people[i] is the weight of the ith person, and an infinite number of boats where each boat can carry a maximum weight of limit. Each boat carries at most two people at the same time, provided the sum of the weight of those people is at most limit. Return the minimum number of boats to carry every given person.',
    constraints: ['1 <= people.length <= 5 * 10^4', '1 <= people[i] <= limit <= 3 * 10^4'],
    examples: [
      { input: 'people = [1, 2], limit = 3', output: '1' },
      { input: 'people = [3, 2, 2, 1], limit = 3', output: '3', explanation: 'Boats: (1,2), (2), (3).' },
      { input: 'people = [3, 5, 3, 4], limit = 5', output: '4', explanation: 'Boats: (3), (3), (4), (5).' },
    ],
    identificationKeywords: ['at most two people', 'maximum weight limit', 'minimum number of boats'],
    whyPatternFits:
      'Sorting allows greedily pairing the heaviest person with the lightest person: if the lightest cannot share a boat with the heaviest, nobody else can either, so the heaviest rides solo.',
    bruteForceApproach: 'Try pairing combinations recursively or scanning linearly for best partner in O(n²).',
    optimizedApproach: 'Sort people. Set light = 0, heavy = n - 1. While light <= heavy, if people[light] + people[heavy] <= limit, light++. Always heavy-- and boats++.',
    stepByStepAlgorithm: [
      'Sort people ascending.',
      'Initialize light = 0, heavy = people.length - 1, boats = 0.',
      'While light <= heavy:',
      'If people[light] + people[heavy] <= limit, pair lightest with heaviest (light++).',
      'Board heaviest (heavy--) and count one boat (boats++).',
      'Return boats.',
    ],
    javaCode: `class Solution {
    public int numRescueBoats(int[] people, int limit) {
        Arrays.sort(people);
        int light = 0;
        int heavy = people.length - 1;
        int boats = 0;
        while (light <= heavy) {
            if (people[light] + people[heavy] <= limit) {
                light++;
            }
            heavy--;
            boats++;
        }
        return boats;
    }
}`,
    lineExplanations: {
      3: 'Sort weights so lightest is at index 0 and heaviest is at index n - 1.',
      4: 'light tracks lightest unassigned person.',
      5: 'heavy tracks heaviest unassigned person.',
      7: 'Use <= so a single remaining middle person gets counted.',
      8: 'If lightest fits alongside heaviest, board both.',
      11: 'Heaviest always boards this boat.',
      12: 'Increment total boats used.',
    },
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(log n) sorting overhead',
    commonMistakes: [
      'Using light < heavy instead of light <= heavy (drops the last person when light == heavy).',
      'Pairing adjacent weights instead of heaviest + lightest.',
    ],
    dryRun: [
      'people = [3, 2, 2, 1], limit = 3 -> sorted: [1, 2, 2, 3]',
      'light=0(1), heavy=3(3): 1+3=4 > 3 -> heavy=2, boats=1',
      'light=0(1), heavy=2(2): 1+2=3 <= 3 -> light=1, heavy=1, boats=2',
      'light=1(2), heavy=1(2): 2+2=4 > 3 -> heavy=0, boats=3 -> loop ends -> return 3',
    ],
    hints: [
      'Each boat holds AT MOST 2 people.',
      'Pair the heaviest remaining person with the lightest remaining person whenever possible.',
      'Make sure the loop condition handles light == heavy.',
    ],
    visualizerId: 'lc-881',
    defaultInputLabel: 'people = [3, 2, 2, 1], limit = 3',
    defaultInput: { nums: [3, 2, 2, 1], target: 3 },
  },
  {
    id: 'lc-42',
    lcNumber: 42,
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    topicId: 'two-pointers',
    patternId: 'opposite-direction',
    tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Monotonic Stack'],
    statement:
      'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    constraints: ['n == height.length', '1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    examples: [
      { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: 'height = [4,2,0,3,2,5]', output: '9' },
    ],
    identificationKeywords: ['elevation map', 'trap water', 'O(1) space', 'leftMax and rightMax'],
    whyPatternFits:
      'Water at index i equals min(maxLeft, maxRight) - height[i]. When height[left] < height[right], we know the right side has at least height[right] > leftMax (or leftMax <= height[left] < height[right]), so leftMax alone determines the water trapped at left without needing the exact global rightMax!',
    bruteForceApproach: 'Precompute prefixMax[] and suffixMax[] arrays in O(n) time and O(n) extra space.',
    optimizedApproach: 'Maintain left = 0, right = n - 1, leftMax = 0, rightMax = 0. Process whichever side has smaller height[left] vs height[right], updating its running max and adding trapped water.',
    stepByStepAlgorithm: [
      'Initialize left = 0, right = n - 1, leftMax = 0, rightMax = 0, water = 0.',
      'While left < right:',
      'If height[left] < height[right]: update leftMax = Math.max(leftMax, height[left]), add leftMax - height[left] to water, left++.',
      'Else: update rightMax = Math.max(rightMax, height[right]), add rightMax - height[right] to water, right--.',
      'Return water.',
    ],
    javaCode: `class Solution {
    public int trap(int[] height) {
        int left = 0;
        int right = height.length - 1;
        int leftMax = 0;
        int rightMax = 0;
        int water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                leftMax = Math.max(leftMax, height[left]);
                water += leftMax - height[left];
                left++;
            } else {
                rightMax = Math.max(rightMax, height[right]);
                water += rightMax - height[right];
                right--;
            }
        }
        return water;
    }
}`,
    lineExplanations: {
      3: 'Left boundary pointer.',
      4: 'Right boundary pointer.',
      5: 'Highest wall encountered from the left up to left.',
      6: 'Highest wall encountered from the right down to right.',
      7: 'Accumulated trapped water.',
      9: 'Process the smaller boundary because the opposite side guarantees at least that water level.',
      10: 'Update leftMax if current bar is a new peak.',
      11: 'Add trapped water above height[left] bounded by leftMax.',
      12: 'Advance left inward.',
      14: 'Update rightMax if current bar is a new peak.',
      15: 'Add trapped water above height[right] bounded by rightMax.',
      16: 'Move right inward.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Processing the taller pointer instead of the shorter pointer (loses the guarantee on min(leftMax, rightMax)).',
      'Forgetting to update leftMax before subtracting height[left], producing negative water.',
    ],
    dryRun: [
      'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
      'l=0(0) < r=11(1): leftMax=0, water+=0, l=1',
      'l=1(1) == r=11(1): rightMax=1, water+=0, r=10',
      'l=1(1) < r=10(2): leftMax=1, water+=0, l=2',
      'l=2(0) < r=10(2): leftMax=1, water+=1 (total 1), l=3 ... finishes at total 6',
    ],
    hints: [
      'At any index, trapped water depends on min(maxLeft, maxRight) - height[i].',
      'If height[left] < height[right], which side is guaranteed to be the bottleneck for index left?',
      'Always process the pointer pointing to the smaller bar.',
    ],
    visualizerId: 'lc-42',
    defaultInputLabel: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
    defaultInput: { nums: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
  },
];
