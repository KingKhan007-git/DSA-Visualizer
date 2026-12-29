import type { TopicItem } from '../../types/dsa';

export const DEFAULT_TOPICS: TopicItem[] = [
  {
    id: 'arrays',
    order: 1,
    title: 'Arrays',
    shortDesc: 'Contiguous memory indexing, in-place mutations, traversal invariants, and boundary handling.',
    status: 'in_progress',
    statusNote: 'In progress',
    conceptExplanation:
      'Arrays store homogeneous elements in contiguous memory, enabling O(1) random access by index. Most interview array problems revolve around maintaining an invariant while scanning once or twice without allocating extra O(n) arrays.',
    whenToUse: [
      'Sequential scanning, min/max tracking, or in-place rearrangement',
      'Problems asking for O(1) extra space on a linear collection',
      'Mapping values to indices or tracking frequency buckets',
    ],
    identificationKeywords: ['contiguous', 'in-place', 'subarray', 'index', 'O(1) space', 'sorted'],
    bruteForceApproach:
      'Nested loops comparing every pair (O(n²)) or allocating an auxiliary copy array (O(n) space) before copying back.',
    optimizedApproach:
      'Maintain running state (write pointer, running max, prefix state, or index-value mapping) in a single O(n) linear pass.',
    timeComplexity: 'O(n) optimal linear scan (vs O(n²) brute force)',
    spaceComplexity: 'O(1) for in-place mutations',
    javaCode: `public int removeDuplicates(int[] nums) {
    if (nums.length == 0) return 0;
    int write = 1;
    for (int read = 1; read < nums.length; read++) {
        if (nums[read] != nums[write - 1]) {
            nums[write] = nums[read];
            write++;
        }
    }
    return write;
}`,
    commonMistakes: [
      'Off-by-one errors at index 0 or nums.length - 1',
      'Modifying array length expectations instead of returning effective length',
      'Forgetting empty array or single-element edge cases',
    ],
  },
  {
    id: 'strings',
    order: 2,
    title: 'Strings',
    shortDesc: 'Character manipulation, immutability in Java, StringBuilder, and ASCII frequency arrays.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Java Strings are immutable objects backed by a character/byte array. Efficient algorithms convert to char[] or use StringBuilder to avoid O(n²) string concatenation overhead.',
    whenToUse: [
      'Palindrome checks, reversals, and character compression',
      'Anagram or character frequency comparisons using int[26] / int[128]',
    ],
    identificationKeywords: ['palindrome', 'anagram', 'substring', 'lexicographical', 'ASCII'],
    bruteForceApproach: 'Repeated string concatenation (+) inside loops causing O(n²) allocations.',
    optimizedApproach: 'Operate on char[] in-place or build results with StringBuilder in O(n).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) with fixed alphabet or O(n) for char[]',
    javaCode: `public String reverseWords(char[] s) {
    int left = 0, right = s.length - 1;
    while (left < right) {
        char tmp = s[left];
        s[left++] = s[right];
        s[right--] = tmp;
    }
    return new String(s);
}`,
    commonMistakes: [
      'Using == instead of .equals() for Java String comparisons',
      'Concatenating Strings in a loop instead of StringBuilder',
      'Ignoring non-alphanumeric or uppercase/lowercase normalization rules',
    ],
  },
  {
    id: 'hashing',
    order: 3,
    title: 'Hashing — HashMap and HashSet',
    shortDesc: 'O(1) average lookup for complements, uniqueness checks, and frequency maps.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'HashMap and HashSet trade O(n) space to eliminate inner search loops, turning O(n²) pair/lookup problems into O(n) expected time.',
    whenToUse: [
      'Need fast membership test or complement lookup (e.g., Two Sum on unsorted array)',
      'Counting frequencies or grouping by canonical keys',
    ],
    identificationKeywords: ['unsorted pair', 'duplicate', 'frequency', 'distinct', 'seen before'],
    bruteForceApproach: 'Check all pairs or scan previously seen elements linearly in O(n²).',
    optimizedApproach: 'Store seen values or value-to-index pairs in a HashMap/HashSet during a single pass.',
    timeComplexity: 'O(n) average',
    spaceComplexity: 'O(n)',
    javaCode: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) {
            return new int[] { seen.get(need), i };
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
    commonMistakes: [
      'Inserting into the map before checking for the complement (reusing same index)',
      'Assuming HashMap preserves insertion order (use LinkedHashMap when order matters)',
    ],
  },
  {
    id: 'two-pointers',
    order: 4,
    title: 'Two Pointers',
    shortDesc: 'Coordinated dual-index traversal to reduce O(n²) searches and achieve O(1) space mutations.',
    status: 'completed',
    statusNote: 'Dedicated section completed',
    conceptExplanation:
      'Two Pointers uses two indices moving through a linear structure (or two structures) under monotonic rules. Whenever one pointer moves, the remaining search space shrinks strictly without backtracking, eliminating nested loops.',
    whenToUse: [
      'Sorted arrays where pair/triplet sum can steer left++ or right--',
      'In-place filtering, deduplication, or partitioning using read & write pointers',
      'Cycle detection or midpoint discovery in linked lists with slow/fast pointers',
      'Merging two sorted arrays from the end to avoid overwriting elements',
    ],
    identificationKeywords: [
      'sorted array',
      'in-place',
      'O(1) extra space',
      'pair / triplet / quadruplet',
      'palindrome',
      'cycle / middle node',
      'partition',
    ],
    bruteForceApproach:
      'Use nested loops (O(n²) or O(n³)) or allocate an extra array/HashSet (O(n) space) to collect filtered elements.',
    optimizedApproach:
      'Use two coordinated pointers (opposite ends, read/write, slow/fast, or fixed + 2-pointer) so each element is visited a constant number of times.',
    timeComplexity: 'O(n) for single pass; O(n log n) if sorting first; O(n^(k-1)) for k-Sum',
    spaceComplexity: 'O(1) auxiliary space (excluding output or sort stack)',
    javaCode: `public int[] twoSum(int[] numbers, int target) {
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
    return new int[0];
}`,
    commonMistakes: [
      'Using left <= right when distinct elements are required (should be left < right)',
      'Forgetting to skip duplicate values in 3Sum / 4Sum after sorting',
      'Advancing mid after swapping with high in Dutch National Flag (swapped element is uninspected)',
      'Overwriting unmerged values in Merge Sorted Array by merging forward instead of backward',
    ],
  },
  {
    id: 'sliding-window',
    order: 5,
    title: 'Sliding Window',
    shortDesc: 'Dynamic or fixed contiguous window maintenance over arrays and strings.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Sliding Window maintains a contiguous subarray/substring [left, right]. As right expands, window state updates incrementally; when a constraint breaks (or window size hits k), left shrinks to restore validity.',
    whenToUse: [
      'Longest / shortest / count of contiguous subarrays or substrings',
      'Fixed-size k window aggregates or variable monotonic constraints',
    ],
    identificationKeywords: ['contiguous subarray', 'substring', 'window of size k', 'at most k'],
    bruteForceApproach: 'Enumerate all O(n²) subarrays and recompute window properties from scratch.',
    optimizedApproach: 'Expand right once and advance left monotonically so each index enters and leaves once: O(n).',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) or O(k) for window map',
    javaCode: `public int maxSumSubarray(int[] nums, int k) {
    int windowSum = 0, best = Integer.MIN_VALUE;
    for (int right = 0; right < nums.length; right++) {
        windowSum += nums[right];
        if (right >= k - 1) {
            best = Math.max(best, windowSum);
            windowSum -= nums[right - k + 1];
        }
    }
    return best;
}`,
    commonMistakes: [
      'Applying sliding window when negative numbers break monotonicity of sum',
      'Using if instead of while when shrinking a variable window',
    ],
  },
  {
    id: 'prefix-sum',
    order: 6,
    title: 'Prefix Sum',
    shortDesc: 'Precomputed cumulative sums for O(1) range queries and subarray target counting.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Prefix sums transform range queries sum(L, R) into prefix[R + 1] - prefix[L] in O(1), and combine with HashMaps to count subarrays matching a target sum even with negative numbers.',
    whenToUse: [
      'Multiple range sum queries on an immutable array',
      'Subarray sum equals k when negative numbers prevent Sliding Window',
    ],
    identificationKeywords: ['range sum', 'subarray sum equals k', 'pivot index', 'cumulative'],
    bruteForceApproach: 'Re-sum elements from L to R on every query or subarray check: O(n²) or O(q * n).',
    optimizedApproach: 'Store running prefix sum and lookup (runningSum - k) in a HashMap.',
    timeComplexity: 'O(n) build, O(1) per query',
    spaceComplexity: 'O(n)',
    javaCode: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> freq = new HashMap<>();
    freq.put(0, 1);
    int sum = 0, count = 0;
    for (int num : nums) {
        sum += num;
        count += freq.getOrDefault(sum - k, 0);
        freq.put(sum, freq.getOrDefault(sum, 0) + 1);
    }
    return count;
}`,
    commonMistakes: [
      'Forgetting freq.put(0, 1) to count subarrays starting at index 0',
      'Integer overflow when array values are large (use long when needed)',
    ],
  },
  {
    id: 'binary-search',
    order: 7,
    title: 'Binary Search',
    shortDesc: 'Logarithmic search on sorted arrays and monotonic answer spaces.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Binary Search halves a monotonic search space at each step. Beyond finding exact targets, Binary Search on Answer checks feasibility predicates F(mid) to minimize or maximize thresholds.',
    whenToUse: [
      'Sorted or rotated sorted arrays needing O(log n) lookup',
      'Optimization problems where "can we achieve X?" is monotonic',
    ],
    identificationKeywords: ['O(log n)', 'sorted', 'rotated', 'minimum maximum', 'capacity'],
    bruteForceApproach: 'Linear scan over array or all candidate answers in O(n).',
    optimizedApproach: 'Maintain loop invariant [low, high] and compute mid = low + (high - low) / 2.',
    timeComplexity: 'O(log n) or O(n log R)',
    spaceComplexity: 'O(1)',
    javaCode: `public int binarySearch(int[] nums, int target) {
    int low = 0, high = nums.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    commonMistakes: [
      'Infinite loop when low = mid without ceiling mid calculation',
      'Overflow from (low + high) / 2 instead of low + (high - low) / 2',
    ],
  },
  {
    id: 'sorting-partitioning',
    order: 8,
    title: 'Sorting and Advanced Partitioning',
    shortDesc: 'Custom comparators, QuickSelect, Merge Sort inversion counting, and interval merging.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Sorting establishes global order in O(n log n), unlocking greedy scans, interval merging, and duplicate skipping. Partitioning (Lomuto/Hoare) also solves kth-order statistics in O(n) average.',
    whenToUse: [
      'Overlapping intervals, custom tie-breakers, or k-th largest without full sort',
      'Counting inversions via divide-and-conquer merge step',
    ],
    identificationKeywords: ['intervals', 'kth largest', 'merge', 'custom order', 'inversions'],
    bruteForceApproach: 'All-pairs comparisons or repeated selection in O(n²).',
    optimizedApproach: 'Sort with comparator or apply QuickSelect / Merge Sort partitioning.',
    timeComplexity: 'O(n log n) sort, O(n) avg QuickSelect',
    spaceComplexity: 'O(log n) to O(n)',
    javaCode: `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));`,
    commonMistakes: [
      'Comparator subtraction overflow (a - b instead of Integer.compare(a, b))',
      'Forgetting worst-case O(n²) pivot without randomized partition',
    ],
  },
  {
    id: 'cyclic-sort',
    order: 9,
    title: 'Cyclic Sort & Index Placement',
    shortDesc:
      'Learn how to place elements at their correct indices using in-place swapping, identify missing and duplicate numbers, and understand related cycle detection techniques.',
    status: 'completed',
    statusNote: '6/6 completed (100%)',
    conceptExplanation:
      'When an array contains integers strictly in the range [1, n] or [0, n-1], every value x has a deterministic home index (x - 1 or x). By swapping nums[i] to its home index until nums[i] is already home or matches a duplicate, the entire array sorts in O(n) time and O(1) space.',
    whenToUse: [
      'Array contains numbers in range [1..n] or [0..n]',
      'Find missing number, duplicate number, all missing/duplicates, or first missing positive',
      'Constraint requires O(n) time and O(1) auxiliary space',
    ],
    identificationKeywords: [
      'range 1 to n',
      'range 0 to n',
      'missing number',
      'duplicate number',
      'first missing positive',
      'O(1) space',
    ],
    bruteForceApproach:
      'Sort in O(n log n) or use a boolean/HashSet of size n (O(n) space) to track seen numbers.',
    optimizedApproach:
      'Iterate i from 0 to n - 1: while nums[i] is in valid range and nums[i] != nums[correctIdx], swap them. Only advance i when placement settles.',
    timeComplexity: 'O(n) — each element is swapped to its home at most once',
    spaceComplexity: 'O(1) auxiliary space',
    javaCode: `public void cyclicSort(int[] nums) {
    int i = 0;
    while (i < nums.length) {
        int correctIdx = nums[i] - 1;
        if (nums[i] > 0 && nums[i] <= nums.length && nums[i] != nums[correctIdx]) {
            int tmp = nums[i];
            nums[i] = nums[correctIdx];
            nums[correctIdx] = tmp;
        } else {
            i++;
        }
    }
}`,
    commonMistakes: [
      'Incrementing i unconditionally after a swap instead of re-checking the newly swapped value',
      'Checking i != nums[i] - 1 instead of nums[i] != nums[correctIdx], causing infinite loops on duplicates',
      'Forgetting bounds checks (nums[i] > 0 && nums[i] <= n) on First Missing Positive',
    ],
  },
  {
    id: 'recursion-backtracking',
    order: 10,
    title: 'Recursion and Backtracking',
    shortDesc: 'Decision trees, choose-explore-unchoose templates, subsets, permutations, and pruning.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Backtracking explores all valid configurations by building candidates incrementally and abandoning branches (pruning) as soon as a constraint is violated.',
    whenToUse: [
      'Generate all subsets, permutations, combinations, or board placements',
      'Constraint satisfaction (N-Queens, Sudoku, Word Search)',
    ],
    identificationKeywords: ['all combinations', 'permutations', 'subsets', 'partition', 'restore'],
    bruteForceApproach: 'Generate every state without pruning before checking validity.',
    optimizedApproach: 'Sort inputs to skip duplicate branches and prune invalid prefixes early.',
    timeComplexity: 'O(2^n) or O(n!) depending on branching factor',
    spaceComplexity: 'O(n) recursion depth',
    javaCode: `void backtrack(int start, int[] nums, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        backtrack(i + 1, nums, path, res);
        path.remove(path.size() - 1);
    }
}`,
    commonMistakes: [
      'Adding path reference directly instead of new ArrayList<>(path)',
      'Missing duplicate check (i > start && nums[i] == nums[i - 1])',
    ],
  },
  {
    id: 'linked-list',
    order: 11,
    title: 'Linked List',
    shortDesc: 'Dummy head pattern, pointer reversal, fast/slow cycle detection, and in-place rewiring.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Linked lists trade O(1) random access for O(1) structural rewiring once a node reference is held. Dummy head nodes eliminate edge cases when the head changes.',
    whenToUse: ['Cycle detection, reversal, merging sorted lists, LRU cache'],
    identificationKeywords: ['ListNode', 'in-place reverse', 'cycle', 'middle node', 'dummy'],
    bruteForceApproach: 'Copy node values into an ArrayList, manipulate, and rebuild nodes in O(n) space.',
    optimizedApproach: 'Maintain prev/curr/next or slow/fast pointers to rewire references in O(1) space.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    javaCode: `public ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
    commonMistakes: [
      'Losing reference to curr.next before rewiring curr.next = prev',
      'NullPointerException on fast.next.next without checking fast != null && fast.next != null',
    ],
  },
  {
    id: 'stack-queue',
    order: 12,
    title: 'Stack and Queue',
    shortDesc: 'Monotonic stacks, bracket matching, expression evaluation, and BFS queues.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Monotonic stacks maintain increasing or decreasing elements to answer "next greater/smaller element" queries in amortized O(n).',
    whenToUse: ['Next greater element', 'Histogram / span problems', 'Parentheses validation'],
    identificationKeywords: ['next greater', 'daily temperatures', 'valid parentheses', 'deque'],
    bruteForceApproach: 'Scan right/left for every index to find nearest greater/smaller: O(n²).',
    optimizedApproach: 'Push indices onto a monotonic stack; pop when current element resolves them.',
    timeComplexity: 'O(n) amortized',
    spaceComplexity: 'O(n)',
    javaCode: `Deque<Integer> stack = new ArrayDeque<>();`,
    commonMistakes: [
      'Using legacy java.util.Stack instead of ArrayDeque',
      'Storing values on the stack when indices are needed for distance calculation',
    ],
  },
  {
    id: 'trees-bst',
    order: 13,
    title: 'Trees and BST',
    shortDesc: 'DFS traversals, level-order BFS, LCA, tree DP, and BST inorder properties.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Binary trees decompose naturally into recursive subproblems on left and right subtrees. BSTs add the invariant that inorder traversal yields sorted keys.',
    whenToUse: ['Hierarchical structure, path sums, diameter, validation, serialization'],
    identificationKeywords: ['TreeNode', 'depth', 'LCA', 'inorder', 'level order', 'BST'],
    bruteForceApproach: 'Recompute height/properties at every node top-down in O(n²).',
    optimizedApproach: 'Bottom-up post-order DFS returning combined tuple/state in single O(n) pass.',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h) recursion stack',
    javaCode: `int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    commonMistakes: ['Validating BST only against immediate children instead of (min, max) bounds'],
  },
  {
    id: 'heap-priority-queue',
    order: 14,
    title: 'Heap / Priority Queue',
    shortDesc: 'Top-K elements, k-way merge, two-heap running median, and greedy scheduling.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Heaps provide O(log k) insertion and O(1) access to the min/max element, ideal when only the extreme k elements matter.',
    whenToUse: ['Kth largest/smallest', 'Merge K sorted lists', 'Continuous median stream'],
    identificationKeywords: ['top k', 'kth', 'stream median', 'task scheduler', 'closest'],
    bruteForceApproach: 'Sort all n elements repeatedly on every insertion: O(n² log n).',
    optimizedApproach: 'Maintain a bounded min-heap of size k: O(n log k).',
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    javaCode: `PriorityQueue<Integer> minHeap = new PriorityQueue<>();`,
    commonMistakes: ['Using max-heap of size n instead of min-heap of size k for Kth largest'],
  },
  {
    id: 'greedy',
    order: 15,
    title: 'Greedy',
    shortDesc: 'Exchange arguments, locally optimal choices, interval scheduling, and jump problems.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Greedy algorithms make the locally optimal choice at each step when an exchange argument proves it never blocks the global optimum.',
    whenToUse: ['Activity selection, interval scheduling, gas station, jump game'],
    identificationKeywords: ['minimum intervals', 'farthest reach', 'maximize profit', 'non-overlapping'],
    bruteForceApproach: 'Explore all choices via DP or backtracking.',
    optimizedApproach: 'Sort by end time or track greedy frontier in O(n) / O(n log n).',
    timeComplexity: 'O(n) or O(n log n)',
    spaceComplexity: 'O(1)',
    javaCode: `int farthest = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
}`,
    commonMistakes: ['Assuming greedy works without verifying counterexamples (e.g., 0/1 Knapsack needs DP)'],
  },
  {
    id: 'graphs',
    order: 16,
    title: 'Graphs',
    shortDesc: 'BFS/DFS, topological sort, Union-Find, Dijkstra, and shortest-path modeling.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Graphs generalize connectivity, dependencies, and state transitions via adjacency lists, visited tracking, and priority/queue traversals.',
    whenToUse: ['Connected components, shortest path, cycle detection, prerequisites'],
    identificationKeywords: ['grid islands', 'shortest path', 'prerequisites', 'components', 'network'],
    bruteForceApproach: 'Unbounded DFS without visited set causing exponential/infinite cycles.',
    optimizedApproach: 'BFS for unweighted shortest path, Dijkstra for positive weights, Kahn/DFS for DAGs.',
    timeComplexity: 'O(V + E) or O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    javaCode: `boolean[] visited = new boolean[n];`,
    commonMistakes: ['Marking visited on pop instead of on push in BFS, causing duplicate queue entries'],
  },
  {
    id: 'dynamic-programming',
    order: 17,
    title: 'Dynamic Programming',
    shortDesc: 'Optimal substructure, overlapping subproblems, 1D/2D state transitions, and space optimization.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'DP caches solutions to overlapping subproblems via top-down memoization or bottom-up tabulation with clear state definitions and recurrence relations.',
    whenToUse: ['Count ways, min/max cost over choices where greedy fails'],
    identificationKeywords: ['number of ways', 'minimum cost', 'longest subsequence', 'knapsack'],
    bruteForceApproach: 'Exponential recursion recomputing identical subproblems.',
    optimizedApproach: 'Define dp[state], base cases, transition order, and rolling array optimization.',
    timeComplexity: 'O(states * transition)',
    spaceComplexity: 'O(states) or compressed O(1)/O(n)',
    javaCode: `int[] dp = new int[n + 1];`,
    commonMistakes: ['Wrong iteration order in 0/1 vs unbounded knapsack (backwards vs forwards)'],
  },
  {
    id: 'tries-advanced',
    order: 18,
    title: 'Tries and Advanced Topics',
    shortDesc: 'Prefix trees, bit manipulation, segment/Fenwick trees, and string matching.',
    status: 'upcoming',
    statusNote: 'Upcoming',
    conceptExplanation:
      'Tries store string prefixes in a tree of 26-way (or map) edges for O(L) prefix lookup, autocomplete, and XOR bitwise maximization.',
    whenToUse: ['Prefix search, word dictionary with wildcards, maximum XOR pair'],
    identificationKeywords: ['prefix', 'startsWith', 'dictionary', 'autocomplete', 'XOR'],
    bruteForceApproach: 'Linear scan over all stored words checking startsWith.',
    optimizedApproach: 'Traverse TrieNode[26] character by character in O(word.length()).',
    timeComplexity: 'O(L) per insert/search',
    spaceComplexity: 'O(total characters)',
    javaCode: `class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean isWord;
}`,
    commonMistakes: ['Checking isWord inside startsWith instead of returning true on prefix completion'],
  },
];
