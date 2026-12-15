import type { ProblemItem } from '../../types/dsa';

export const TWO_POINTERS_EASY: ProblemItem[] = [
  {
    id: 'lc-167',
    lcNumber: 167,
    title: 'Two Sum II - Input Array Is Sorted',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'opposite-direction',
    tags: ['Array', 'Two Pointers', 'Binary Search'],
    statement:
      'Given a 1-indexed array of integers numbers that is already sorted in non-decreasing order, find two numbers such that they add up to a specific target number. Let these two numbers be numbers[index1] and numbers[index2] where 1 <= index1 < index2 <= numbers.length. Return the indices of the two numbers, index1 and index2, added by one as an integer array [index1, index2] of length 2. You may not use the same element twice. Your solution must use only constant extra space.',
    constraints: [
      '2 <= numbers.length <= 3 * 10^4',
      '-1000 <= numbers[i] <= 1000',
      'numbers is sorted in non-decreasing order',
      'Exactly one valid solution exists',
    ],
    examples: [
      { input: 'numbers = [2, 7, 11, 15], target = 9', output: '[1, 2]', explanation: '2 + 7 = 9, so 1-indexed [1, 2].' },
      { input: 'numbers = [2, 3, 4], target = 6', output: '[1, 3]' },
      { input: 'numbers = [-1, 0], target = -1', output: '[1, 2]' },
    ],
    identificationKeywords: ['sorted in non-decreasing order', 'two numbers add up to target', 'constant extra space'],
    whyPatternFits:
      'Sorting gives monotonicity: increasing left strictly increases the sum, and decreasing right strictly decreases the sum, letting us eliminate one endpoint per step in O(n) time and O(1) space.',
    bruteForceApproach: 'Test every pair (i, j) with nested loops in O(n²) time, or binary search target - numbers[i] in O(n log n).',
    optimizedApproach: 'Place left at 0 and right at n - 1. Compute sum = numbers[left] + numbers[right]. Move left++ if sum < target, right-- if sum > target, and return 1-based indices when sum == target.',
    stepByStepAlgorithm: [
      'Initialize left = 0 and right = numbers.length - 1.',
      'While left < right, compute sum = numbers[left] + numbers[right].',
      'If sum == target, return [left + 1, right + 1].',
      'If sum < target, increment left to raise the sum.',
      'Else decrement right to lower the sum.',
    ],
    javaCode: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        int left = 0;
        int right = numbers.length - 1;
        while (left < right) {
            int sum = numbers[left] + numbers[right];
            if (sum == target) {
                return new int[] { left + 1, right + 1 };
            } else if (sum < target) {
                left++;
            } else {
                right--;
            }
        }
        return new int[] {};
    }
}`,
    lineExplanations: {
      3: 'Start left pointer at the smallest element (index 0).',
      4: 'Start right pointer at the largest element (last index).',
      5: 'Continue while pointers point to two distinct elements.',
      6: 'Calculate current candidate pair sum.',
      7: 'Target found — return 1-based indices as required by problem statement.',
      9: 'Sum is too small; moving left rightwards increases the sum.',
      11: 'Sum is too large; moving right leftwards decreases the sum.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Returning 0-based indices [left, right] instead of 1-based [left + 1, right + 1].',
      'Using a HashMap which violates the O(1) extra space requirement.',
    ],
    dryRun: [
      'numbers = [2, 7, 11, 15], target = 9',
      'left=0 (2), right=3 (15) -> sum = 17 > 9 -> right=2',
      'left=0 (2), right=2 (11) -> sum = 13 > 9 -> right=1',
      'left=0 (2), right=1 (7) -> sum = 9 == 9 -> return [1, 2]',
    ],
    hints: [
      'Take advantage of the array already being sorted in non-decreasing order.',
      'Start pointers at the smallest and largest values. What does sum < target tell you about the smallest element?',
      'Return 1-indexed positions: { left + 1, right + 1 }.',
    ],
    visualizerId: 'lc-167',
    defaultInputLabel: 'numbers = [2, 7, 11, 15], target = 9',
    defaultInput: { nums: [2, 7, 11, 15], target: 9 },
  },
  {
    id: 'lc-125',
    lcNumber: 125,
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'opposite-direction',
    tags: ['String', 'Two Pointers'],
    statement:
      'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers. Given a string s, return true if it is a palindrome, or false otherwise.',
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists only of printable ASCII characters'],
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: 'true', explanation: '"amanaplanacanalpanama" is a palindrome.' },
      { input: 's = "race a car"', output: 'false', explanation: '"raceacar" is not a palindrome.' },
      { input: 's = " "', output: 'true' },
    ],
    identificationKeywords: ['palindrome', 'reads the same forward and backward', 'ignore non-alphanumeric'],
    whyPatternFits:
      'Palindromes are symmetric around the center. Checking characters from opposite ends inward avoids building a filtered copy string, achieving O(1) space.',
    bruteForceApproach: 'Filter alphanumeric characters into a StringBuilder, reverse it, and compare in O(n) extra space.',
    optimizedApproach: 'Use left and right pointers from both ends, skip non-alphanumeric chars via Character.isLetterOrDigit, and compare lowercased characters.',
    stepByStepAlgorithm: [
      'Initialize left = 0, right = s.length() - 1.',
      'Skip non-alphanumeric characters on left while left < right.',
      'Skip non-alphanumeric characters on right while left < right.',
      'Compare Character.toLowerCase(s.charAt(left)) and Character.toLowerCase(s.charAt(right)).',
      'If unequal, return false. Otherwise move left++, right--.',
    ],
    javaCode: `class Solution {
    public boolean isPalindrome(String s) {
        int left = 0;
        int right = s.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(s.charAt(left))) {
                left++;
            }
            while (left < right && !Character.isLetterOrDigit(s.charAt(right))) {
                right--;
            }
            if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }
}`,
    lineExplanations: {
      3: 'Left pointer starts at index 0.',
      4: 'Right pointer starts at the last character.',
      6: 'Advance left past spaces and punctuation while staying left < right.',
      9: 'Move right backward past spaces and punctuation.',
      12: 'Compare normalized lowercase alphanumeric characters; mismatch immediately returns false.',
      15: 'Advance both pointers inward for the next mirror pair.',
      18: 'All mirrored alphanumeric pairs matched.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using Character.isLetter instead of Character.isLetterOrDigit (digits like "0P" must be compared!).',
      'Omitting left < right inside the inner skipping while loops, causing index out of bounds on punctuation-only strings.',
    ],
    dryRun: [
      's = "A man, a plan, a canal: Panama"',
      'left=0 (A), right=29 (a) -> a == a -> move inward',
      'left=1 (space) skipped -> left=2 (m), right=28 (m) -> match',
      'Continues until left >= right -> returns true',
    ],
    hints: [
      'Can you verify symmetry without allocating a cleaned copy of the string?',
      'Use Character.isLetterOrDigit() to skip punctuation and spaces in inner while loops.',
      'Remember to include left < right inside the skipping loops as well.',
    ],
    visualizerId: 'lc-125',
    defaultInputLabel: 's = "A man, a plan, a canal: Panama"',
    defaultInput: { text: 'A man, a plan, a canal: Panama' },
  },
  {
    id: 'lc-344',
    lcNumber: 344,
    title: 'Reverse String',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'opposite-direction',
    tags: ['String', 'Two Pointers'],
    statement:
      'Write a function that reverses a string. The input string is given as an array of characters s. You must do this by modifying the input array in-place with O(1) extra memory.',
    constraints: ['1 <= s.length <= 10^5', 's[i] is a printable ascii character'],
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    identificationKeywords: ['reverse', 'in-place', 'O(1) extra memory'],
    whyPatternFits:
      'Reversing swaps each element at index left with its mirror index right = n - 1 - left simultaneously from both ends toward the center.',
    bruteForceApproach: 'Allocate a new char[s.length], copy backward, and overwrite s in O(n) space.',
    optimizedApproach: 'Swap s[left] and s[right] with a temporary char while left < right, then move left++ and right--.',
    stepByStepAlgorithm: [
      'Initialize left = 0 and right = s.length - 1.',
      'While left < right, swap s[left] and s[right].',
      'Increment left and decrement right.',
    ],
    javaCode: `class Solution {
    public void reverseString(char[] s) {
        int left = 0;
        int right = s.length - 1;
        while (left < right) {
            char temp = s[left];
            s[left] = s[right];
            s[right] = temp;
            left++;
            right--;
        }
    }
}`,
    lineExplanations: {
      3: 'Initialize left pointer at start of char array.',
      4: 'Initialize right pointer at end of char array.',
      5: 'Stop when pointers meet or cross (center char in odd length stays put).',
      6: 'Save s[left] in temp before overwriting.',
      7: 'Copy s[right] into s[left].',
      8: 'Place saved character into s[right].',
      9: 'Move left forward and right backward.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using recursion which consumes O(n) call-stack space and violates O(1) extra memory.',
      'Forgetting temp variable and overwriting s[left] before saving it.',
    ],
    dryRun: [
      's = [h, e, l, l, o]',
      'left=0, right=4: swap h & o -> [o, e, l, l, h]',
      'left=1, right=3: swap e & l -> [o, l, l, e, h]',
      'left=2, right=2: loop ends.',
    ],
    hints: [
      'Swap symmetric elements from the outer edges moving inward.',
      'Only a single char temp variable is needed.',
    ],
    visualizerId: 'lc-344',
    defaultInputLabel: 's = ["h", "e", "l", "l", "o"]',
    defaultInput: { chars: ['h', 'e', 'l', 'l', 'o'] },
  },
  {
    id: 'lc-26',
    lcNumber: 26,
    title: 'Remove Duplicates from Sorted Array',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'same-direction-read-write',
    tags: ['Array', 'Two Pointers'],
    statement:
      'Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once. The relative order of the elements should be kept the same. Return the number of unique elements k in nums, with the first k elements containing the unique numbers in order.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-100 <= nums[i] <= 100', 'nums is sorted in non-decreasing order'],
    examples: [
      { input: 'nums = [1, 1, 2]', output: '2, nums = [1, 2, _]' },
      { input: 'nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]', output: '5, nums = [0, 1, 2, 3, 4, _, _, _, _, _]' },
    ],
    identificationKeywords: ['sorted', 'in-place', 'unique elements', 'relative order', 'return k'],
    whyPatternFits:
      'Because duplicates are adjacent in a sorted array, a write pointer maintains the end of the unique prefix while a read pointer scans ahead for each new distinct value.',
    bruteForceApproach: 'Insert elements into a LinkedHashSet and copy back into nums in O(n) extra space.',
    optimizedApproach: 'Start write = 1. For read from 1 to n - 1, if nums[read] != nums[write - 1], copy nums[read] to nums[write] and increment write.',
    stepByStepAlgorithm: [
      'If nums is empty, return 0. Otherwise index 0 is always unique, so start write = 1.',
      'Loop read from 1 to nums.length - 1.',
      'Compare nums[read] with the last accepted unique element nums[write - 1].',
      'When different, write nums[write] = nums[read] and increment write.',
      'Return write.',
    ],
    javaCode: `class Solution {
    public int removeDuplicates(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++) {
            if (nums[read] != nums[write - 1]) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`,
    lineExplanations: {
      3: 'Guard empty array edge case.',
      4: 'nums[0] is already unique; write points to the next slot for a new unique element.',
      5: 'read scans every candidate element from index 1 onward.',
      6: 'Check if nums[read] differs from the last written unique value.',
      7: 'Place new unique element at write position.',
      8: 'Expand the unique prefix boundary.',
      11: 'write equals the count of unique elements.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Returning write - 1 instead of write.',
      'Starting write at 0 instead of 1 and comparing out of bounds at write - 1.',
    ],
    dryRun: [
      'nums = [0, 0, 1, 1, 2]',
      'write=1, read=1: nums[1]==nums[0] (0==0) -> skip',
      'read=2: nums[2]!=nums[0] (1!=0) -> nums[1]=1, write=2',
      'read=3: nums[3]==nums[1] (1==1) -> skip',
      'read=4: nums[4]!=nums[1] (2!=1) -> nums[2]=2, write=3 -> return 3',
    ],
    hints: [
      'The first element nums[0] is always part of the unique prefix.',
      'Use one pointer for the next write slot and one pointer to scan forward.',
      'Compare nums[read] against nums[write - 1].',
    ],
    visualizerId: 'lc-26',
    defaultInputLabel: 'nums = [0, 0, 1, 1, 1, 2, 2, 3]',
    defaultInput: { nums: [0, 0, 1, 1, 1, 2, 2, 3] },
  },
  {
    id: 'lc-283',
    lcNumber: 283,
    title: 'Move Zeroes',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'same-direction-read-write',
    tags: ['Array', 'Two Pointers'],
    statement:
      'Given an integer array nums, move all 0s to the end of it while maintaining the relative order of the non-zero elements. Note that you must do this in-place without making a copy of the array.',
    constraints: ['1 <= nums.length <= 10^4', '-2^31 <= nums[i] <= 2^31 - 1'],
    examples: [
      { input: 'nums = [0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]' },
      { input: 'nums = [0]', output: '[0]' },
    ],
    identificationKeywords: ['move zeroes to end', 'relative order', 'in-place'],
    whyPatternFits:
      'A write pointer tracks where the next non-zero belongs; swapping nums[write] and nums[read] moves non-zeroes forward in order and pushes zeroes naturally to the back in a single pass.',
    bruteForceApproach: 'Collect non-zeroes in an auxiliary list, copy back, and fill trailing zeroes in O(n) space.',
    optimizedApproach: 'Maintain write = 0. When nums[read] != 0, swap nums[write] with nums[read] and increment write.',
    stepByStepAlgorithm: [
      'Initialize write = 0.',
      'Scan read from 0 to nums.length - 1.',
      'If nums[read] != 0, swap nums[write] and nums[read], then increment write.',
    ],
    javaCode: `class Solution {
    public void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int temp = nums[write];
                nums[write] = nums[read];
                nums[read] = temp;
                write++;
            }
        }
    }
}`,
    lineExplanations: {
      3: 'write points to the next index where a non-zero element should sit.',
      4: 'read scans the array from left to right.',
      5: 'Only act when a non-zero value is encountered.',
      6: 'Swap nums[write] (always 0 or same element when write == read) with nums[read].',
      9: 'Advance write boundary.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Using opposite-direction pointers (breaks the relative order of non-zero elements!).',
      'Copying non-zeroes forward without zeroing out the remaining tail.',
    ],
    dryRun: [
      'nums = [0, 1, 0, 3, 12]',
      'read=0 (0): skip, write=0',
      'read=1 (1): swap(0,1) -> [1, 0, 0, 3, 12], write=1',
      'read=2 (0): skip',
      'read=3 (3): swap(1,3) -> [1, 3, 0, 0, 12], write=2',
      'read=4 (12): swap(2,4) -> [1, 3, 12, 0, 0], write=3',
    ],
    hints: [
      'Why would opposite-end pointers fail here? Because relative order of non-zero elements must stay intact.',
      'Whenever read sees a non-zero, swap it with the write slot.',
    ],
    visualizerId: 'lc-283',
    defaultInputLabel: 'nums = [0, 1, 0, 3, 12]',
    defaultInput: { nums: [0, 1, 0, 3, 12] },
  },
  {
    id: 'lc-27',
    lcNumber: 27,
    title: 'Remove Element',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'same-direction-read-write',
    tags: ['Array', 'Two Pointers'],
    statement:
      'Given an integer array nums and an integer val, remove all occurrences of val in nums in-place. The order of the elements may be changed. Then return the number of elements in nums which are not equal to val.',
    constraints: ['0 <= nums.length <= 100', '0 <= nums[i] <= 50', '0 <= val <= 100'],
    examples: [
      { input: 'nums = [3, 2, 2, 3], val = 3', output: '2, nums = [2, 2, _, _]' },
      { input: 'nums = [0, 1, 2, 2, 3, 0, 4, 2], val = 2', output: '5, nums = [0, 1, 4, 0, 3, _, _, _]' },
    ],
    identificationKeywords: ['remove all occurrences', 'in-place', 'return count k'],
    whyPatternFits:
      'Read/write pointers overwrite unwanted val entries cleanly in one pass without needing extra array memory.',
    bruteForceApproach: 'Shift all subsequent elements left each time val is found, taking O(n²) time.',
    optimizedApproach: 'Use write = 0; for each read, if nums[read] != val, assign nums[write++] = nums[read].',
    stepByStepAlgorithm: [
      'Initialize write = 0.',
      'Iterate read from 0 to nums.length - 1.',
      'If nums[read] != val, write nums[write] = nums[read] and increment write.',
      'Return write.',
    ],
    javaCode: `class Solution {
    public int removeElement(int[] nums, int val) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != val) {
                nums[write] = nums[read];
                write++;
            }
        }
        return write;
    }
}`,
    lineExplanations: {
      3: 'write tracks the length of the valid filtered prefix.',
      4: 'read scans every index once.',
      5: 'Keep only elements that do not equal val.',
      6: 'Compact valid element into position write.',
      7: 'Increment write for the next valid element.',
      10: 'Return total kept elements.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Returning nums.length instead of write.',
      'Forgetting empty array input (returns 0 cleanly here).',
    ],
    dryRun: [
      'nums = [3, 2, 2, 3], val = 3',
      'read=0 (3==3): skip',
      'read=1 (2!=3): nums[0]=2, write=1',
      'read=2 (2!=3): nums[1]=2, write=2',
      'read=3 (3==3): skip -> return 2',
    ],
    hints: [
      'Think of copying only elements where nums[read] != val into the front of the array.',
      'Return the write pointer directly.',
    ],
    visualizerId: 'lc-27',
    defaultInputLabel: 'nums = [0, 1, 2, 2, 3, 0, 4, 2], val = 2',
    defaultInput: { nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 },
  },
  {
    id: 'lc-141',
    lcNumber: 141,
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'fast-and-slow',
    tags: ['Linked List', 'Two Pointers', 'Floyd Cycle Detection'],
    statement:
      'Given head, the head of a linked list, determine if the linked list has a cycle in it. There is a cycle in a linked list if there is some node in the list that can be reached again by continuously following the next pointer. Return true if there is a cycle in the linked list. Otherwise, return false.',
    constraints: ['Number of nodes is in [0, 10^4]', '-10^5 <= Node.val <= 10^5'],
    examples: [
      { input: 'head = [3, 2, 0, -4], pos = 1', output: 'true', explanation: 'Tail connects to node index 1.' },
      { input: 'head = [1, 2], pos = 0', output: 'true' },
      { input: 'head = [1], pos = -1', output: 'false' },
    ],
    identificationKeywords: ['linked list', 'cycle', 'O(1) memory'],
    whyPatternFits:
      'Floyd’s Tortoise and Hare moves slow by 1 and fast by 2. If there is a cycle, their relative speed is 1 node/step inside the cycle, guaranteeing collision in O(n) time and O(1) space.',
    bruteForceApproach: 'Store visited ListNode references in a HashSet, taking O(n) space.',
    optimizedApproach: 'Move slow = slow.next and fast = fast.next.next while fast != null && fast.next != null. Return true if slow == fast.',
    stepByStepAlgorithm: [
      'Initialize slow = head and fast = head.',
      'Loop while fast != null && fast.next != null.',
      'Advance slow by 1 step and fast by 2 steps.',
      'If slow == fast, return true.',
      'If loop terminates (fast reached null), return false.',
    ],
    javaCode: `public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                return true;
            }
        }
        return false;
    }
}`,
    lineExplanations: {
      3: 'Tortoise pointer starts at head.',
      4: 'Hare pointer starts at head.',
      5: 'Ensure fast can safely take two steps without NullPointerException.',
      6: 'slow advances 1 node.',
      7: 'fast advances 2 nodes.',
      8: 'If fast catches slow, a cycle is guaranteed.',
      12: 'fast reached the end (null), so the list is acyclic.',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Comparing slow.val == fast.val instead of node references slow == fast (different nodes can share values!).',
      'Checking slow == fast before advancing pointers when both start at head.',
    ],
    dryRun: [
      'Nodes: 3 -> 2 -> 0 -> -4 -> (back to 2)',
      'Step 1: slow=2, fast=0',
      'Step 2: slow=0, fast=2',
      'Step 3: slow=-4, fast=-4 -> slow == fast -> true',
    ],
    hints: [
      'Two runners moving at 1x and 2x speed on a circular track must eventually meet.',
      'Always check fast != null && fast.next != null before fast.next.next.',
    ],
    visualizerId: 'lc-141',
    defaultInputLabel: 'head = [3, 2, 0, -4], cycle pos = 1',
    defaultInput: { nums: [3, 2, 0, -4], cyclePos: 1 },
  },
  {
    id: 'lc-876',
    lcNumber: 876,
    title: 'Middle of the Linked List',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'fast-and-slow',
    tags: ['Linked List', 'Two Pointers'],
    statement:
      'Given the head of a singly linked list, return the middle node of the linked list. If there are two middle nodes, return the second middle node.',
    constraints: ['Number of nodes is in [1, 100]', '1 <= Node.val <= 100'],
    examples: [
      { input: 'head = [1, 2, 3, 4, 5]', output: '[3, 4, 5]', explanation: 'Middle node is 3.' },
      { input: 'head = [1, 2, 3, 4, 5, 6]', output: '[4, 5, 6]', explanation: 'Two middle nodes 3 and 4; return second (4).' },
    ],
    identificationKeywords: ['middle node', 'singly linked list', 'second middle'],
    whyPatternFits:
      'Since fast moves at double the speed of slow, when fast hits the end of the list, slow has covered half the distance — landing directly on the middle node in a single pass.',
    bruteForceApproach: 'Count total nodes n in pass 1, then walk n/2 steps in pass 2 (2 passes), or store nodes in an array (O(n) space).',
    optimizedApproach: 'Move slow by 1 and fast by 2 while fast != null && fast.next != null. Return slow.',
    stepByStepAlgorithm: [
      'Initialize slow = head and fast = head.',
      'While fast != null && fast.next != null, advance slow = slow.next and fast = fast.next.next.',
      'Return slow.',
    ],
    javaCode: `class Solution {
    public ListNode middleNode(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }
        return slow;
    }
}`,
    lineExplanations: {
      3: 'slow moves 1 node per iteration.',
      4: 'fast moves 2 nodes per iteration.',
      5: 'Stop when fast reaches the tail (odd length) or passes past tail to null (even length).',
      6: 'Advance slow by 1.',
      7: 'Advance fast by 2.',
      9: 'slow points to the middle (second middle for even length).',
    },
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Returning the first middle instead of second middle on even-length lists by starting fast = head.next.',
    ],
    dryRun: [
      'head = [1, 2, 3, 4, 5, 6]',
      'Start: slow=1, fast=1',
      'Iter 1: slow=2, fast=3',
      'Iter 2: slow=3, fast=5',
      'Iter 3: slow=4, fast=null -> loop terminates -> return node 4',
    ],
    hints: [
      'When fast traverses 2x steps per iteration, where is slow when fast finishes?',
      'Starting both at head naturally lands slow on the second middle for even lengths.',
    ],
    visualizerId: 'lc-876',
    defaultInputLabel: 'head = [1, 2, 3, 4, 5, 6]',
    defaultInput: { nums: [1, 2, 3, 4, 5, 6] },
  },
  {
    id: 'lc-88',
    lcNumber: 88,
    title: 'Merge Sorted Array',
    difficulty: 'Easy',
    topicId: 'two-pointers',
    patternId: 'merge-from-ends',
    tags: ['Array', 'Two Pointers', 'Sorting'],
    statement:
      'You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively. Merge nums1 and nums2 into a single array sorted in non-decreasing order inside nums1 (length m + n, where the last n slots are 0s).',
    constraints: ['nums1.length == m + n', 'nums2.length == n', '0 <= m, n <= 200'],
    examples: [
      { input: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3', output: '[1,2,2,3,5,6]' },
      { input: 'nums1 = [1], m = 1, nums2 = [], n = 0', output: '[1]' },
      { input: 'nums1 = [0], m = 0, nums2 = [1], n = 1', output: '[1]' },
    ],
    identificationKeywords: ['merge sorted', 'in-place', 'm + n', 'trailing zeros'],
    whyPatternFits:
      'The empty buffer sits at the back of nums1. Merging largest-to-smallest from index m + n - 1 guarantees we never overwrite unconsumed elements in nums1[0..m-1].',
    bruteForceApproach: 'Copy nums2 into nums1[m..] and call Arrays.sort(nums1), taking O((m + n) log(m + n)).',
    optimizedApproach: 'Use i = m - 1, j = n - 1, k = m + n - 1. While j >= 0, place max(nums1[i], nums2[j]) at nums1[k--].',
    stepByStepAlgorithm: [
      'Set i = m - 1, j = n - 1, k = m + n - 1.',
      'While j >= 0 (nums2 still has unmerged values):',
      'If i >= 0 and nums1[i] > nums2[j], write nums1[k--] = nums1[i--].',
      'Else write nums1[k--] = nums2[j--].',
    ],
    javaCode: `class Solution {
    public void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1;
        int j = n - 1;
        int k = m + n - 1;
        while (j >= 0) {
            if (i >= 0 && nums1[i] > nums2[j]) {
                nums1[k--] = nums1[i--];
            } else {
                nums1[k--] = nums2[j--];
            }
        }
    }
}`,
    lineExplanations: {
      3: 'i points to the last initialized element of nums1.',
      4: 'j points to the last element of nums2.',
      5: 'k points to the last write slot at the back of nums1.',
      6: 'Once all nums2 elements (j < 0) are placed, any remaining nums1 elements are already in order.',
      7: 'Pick the larger element when nums1 still has elements (i >= 0).',
      8: 'Write nums1[i] into nums1[k] and decrement both i and k.',
      10: 'Otherwise write nums2[j] into nums1[k] and decrement both j and k.',
    },
    timeComplexity: 'O(m + n)',
    spaceComplexity: 'O(1)',
    commonMistakes: [
      'Merging from index 0 forward and clobbering nums1 elements.',
      'Not checking i >= 0 when m == 0 or nums1 exhausts before nums2.',
    ],
    dryRun: [
      'nums1=[1,2,3,0,0,0], m=3; nums2=[2,5,6], n=3',
      'i=2(3), j=2(6), k=5 -> write 6 -> k=4, j=1',
      'i=2(3), j=1(5), k=4 -> write 5 -> k=3, j=0',
      'i=2(3), j=0(2), k=3 -> write 3 -> k=2, i=1',
      'i=1(2), j=0(2), k=2 -> write nums2[0]=2 -> k=1, j=-1 -> done: [1,2,2,3,5,6]',
    ],
    hints: [
      'Merging from the front would overwrite nums1. Where is the empty space?',
      'Place the largest remaining value at index m + n - 1 and work backward.',
    ],
    visualizerId: 'lc-88',
    defaultInputLabel: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3',
    defaultInput: { nums1: [1, 2, 3], nums2: [2, 5, 6] },
  },
];
