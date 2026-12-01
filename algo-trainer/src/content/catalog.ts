import type { Difficulty, Pattern, PatternId } from '../logic/types';

export const PATTERNS: readonly Pattern[] = [
  {
    id: 'arrays-hashing',
    name: 'Arrays & Hashing',
    blurb:
      'Trade memory for time: a hash set or map answers "have I seen this?" or "how many of these?" in O(1), turning nested scans into a single pass. Counting arrays and sorting are the other everyday tools here.',
  },
  {
    id: 'two-pointers',
    name: 'Two Pointers',
    blurb:
      'Two indices walk the data, usually from both ends of a sorted array or at different speeds. Each step discards candidates that can no longer be the answer, so O(n²) pair searches become O(n).',
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window',
    blurb:
      'Keep a contiguous window [l, r] and its summary (counts, sum, max). Extend r; shrink l while the window breaks the rule. Each element enters and leaves once, so the scan is O(n).',
  },
  {
    id: 'stack',
    name: 'Stack',
    blurb:
      'Last-in, first-out matches nested structure (brackets, expressions) and "nearest greater/smaller element" questions. A monotonic stack keeps elements sorted so each is pushed and popped once.',
  },
  {
    id: 'binary-search',
    name: 'Binary Search',
    blurb:
      'Halve the search space each step whenever a yes/no test is monotonic: true on one side, false on the other. That works on sorted arrays and also on answer ranges ("smallest speed that works").',
  },
  {
    id: 'linked-list',
    name: 'Linked List',
    blurb:
      'Pointer manipulation without random access. Dummy heads remove edge cases, fast/slow pointers find middles and cycles, and in-place reversal is the building block for many problems.',
  },
  {
    id: 'trees',
    name: 'Trees',
    blurb:
      'Most tree problems are a recursive DFS that combines answers from the left and right subtrees; level-by-level questions use BFS with a queue. BST order gives O(h) search and sorted in-order traversal.',
  },
  {
    id: 'tries',
    name: 'Tries',
    blurb:
      'A prefix tree stores strings character by character so prefix lookups cost O(length), independent of how many words are stored. Pairs naturally with DFS over a board or wildcard search.',
  },
  {
    id: 'heap',
    name: 'Heap / Priority Queue',
    blurb:
      'A heap gives the min or max in O(1) and inserts/removes in O(log n). Use it for "top k", streaming medians (two heaps) and always-take-the-best-next simulations.',
  },
  {
    id: 'backtracking',
    name: 'Backtracking',
    blurb:
      'Build candidates one choice at a time, recurse, then undo the choice. Exhaustive by nature (exponential), so the craft is in pruning dead branches early and avoiding duplicate work.',
  },
  {
    id: 'graphs',
    name: 'Graphs',
    blurb:
      'Model grids and relations as nodes and edges, then explore with DFS or BFS while marking visited nodes. Topological sort handles dependencies; union-find tracks connected components.',
  },
  {
    id: 'advanced-graphs',
    name: 'Advanced Graphs',
    blurb:
      'Weighted shortest paths (Dijkstra, Bellman-Ford), minimum spanning trees (Prim, Kruskal), Eulerian paths and ordering constraints. Usually a heap or relaxation loop on top of the graph basics.',
  },
  {
    id: 'dp-1d',
    name: '1-D Dynamic Programming',
    blurb:
      'Define dp[i] as the answer for a prefix (or ending at i), find how it depends on smaller i, and fill it in order. Start from the brute-force recursion, memoise it, then turn it into a loop and shrink the memory.',
  },
  {
    id: 'dp-2d',
    name: '2-D Dynamic Programming',
    blurb:
      'Two changing parameters (two strings, a grid position, index plus remaining capacity) give a 2-D table. The same path applies: recursion → memoisation → tabulation → often a single rolling row.',
  },
  {
    id: 'greedy',
    name: 'Greedy',
    blurb:
      'Make the locally best choice and never revisit it. It is fast and simple when an exchange argument shows that the best local choice can always be part of an optimal answer.',
  },
  {
    id: 'intervals',
    name: 'Intervals',
    blurb:
      'Sort by start (or end), then sweep: merge overlaps, count simultaneous intervals, or greedily keep the interval that ends earliest.',
  },
  {
    id: 'math-geometry',
    name: 'Math & Geometry',
    blurb:
      'Matrix index tricks (rotate, spiral, in-place markers), digit manipulation and fast exponentiation. Small observations replace extra memory or loops.',
  },
  {
    id: 'bit-manipulation',
    name: 'Bit Manipulation',
    blurb:
      'XOR cancels pairs, n & (n - 1) clears the lowest set bit, and shifts with masks read or build numbers bit by bit. Often O(1) space where hashing would need O(n).',
  },
];

/** [LeetCode number, title, difficulty, in Blind 75] for every NeetCode 150 problem, by pattern. */
export type CatalogRow = [number, string, Difficulty, boolean];

export const CATALOG: Record<PatternId, CatalogRow[]> = {
  'arrays-hashing': [
    [217, 'Contains Duplicate', 'easy', true],
    [242, 'Valid Anagram', 'easy', true],
    [1, 'Two Sum', 'easy', true],
    [49, 'Group Anagrams', 'medium', true],
    [347, 'Top K Frequent Elements', 'medium', true],
    [271, 'Encode and Decode Strings', 'medium', true],
    [238, 'Product of Array Except Self', 'medium', true],
    [36, 'Valid Sudoku', 'medium', false],
    [128, 'Longest Consecutive Sequence', 'medium', true],
  ],
  'two-pointers': [
    [125, 'Valid Palindrome', 'easy', true],
    [167, 'Two Sum II - Input Array Is Sorted', 'medium', false],
    [15, '3Sum', 'medium', true],
    [11, 'Container With Most Water', 'medium', true],
    [42, 'Trapping Rain Water', 'hard', false],
  ],
  'sliding-window': [
    [121, 'Best Time to Buy and Sell Stock', 'easy', true],
    [3, 'Longest Substring Without Repeating Characters', 'medium', true],
    [424, 'Longest Repeating Character Replacement', 'medium', true],
    [567, 'Permutation in String', 'medium', false],
    [76, 'Minimum Window Substring', 'hard', true],
    [239, 'Sliding Window Maximum', 'hard', false],
  ],
  stack: [
    [20, 'Valid Parentheses', 'easy', true],
    [155, 'Min Stack', 'medium', false],
    [150, 'Evaluate Reverse Polish Notation', 'medium', false],
    [22, 'Generate Parentheses', 'medium', false],
    [739, 'Daily Temperatures', 'medium', false],
    [853, 'Car Fleet', 'medium', false],
    [84, 'Largest Rectangle in Histogram', 'hard', false],
  ],
  'binary-search': [
    [704, 'Binary Search', 'easy', false],
    [74, 'Search a 2D Matrix', 'medium', false],
    [875, 'Koko Eating Bananas', 'medium', false],
    [153, 'Find Minimum in Rotated Sorted Array', 'medium', true],
    [33, 'Search in Rotated Sorted Array', 'medium', true],
    [981, 'Time Based Key-Value Store', 'medium', false],
    [4, 'Median of Two Sorted Arrays', 'hard', false],
  ],
  'linked-list': [
    [206, 'Reverse Linked List', 'easy', true],
    [21, 'Merge Two Sorted Lists', 'easy', true],
    [143, 'Reorder List', 'medium', true],
    [19, 'Remove Nth Node From End of List', 'medium', true],
    [138, 'Copy List with Random Pointer', 'medium', false],
    [2, 'Add Two Numbers', 'medium', false],
    [141, 'Linked List Cycle', 'easy', true],
    [287, 'Find the Duplicate Number', 'medium', false],
    [146, 'LRU Cache', 'medium', false],
    [23, 'Merge k Sorted Lists', 'hard', true],
    [25, 'Reverse Nodes in k-Group', 'hard', false],
  ],
  trees: [
    [226, 'Invert Binary Tree', 'easy', true],
    [104, 'Maximum Depth of Binary Tree', 'easy', true],
    [543, 'Diameter of Binary Tree', 'easy', false],
    [110, 'Balanced Binary Tree', 'easy', false],
    [100, 'Same Tree', 'easy', true],
    [572, 'Subtree of Another Tree', 'easy', true],
    [235, 'Lowest Common Ancestor of a Binary Search Tree', 'medium', true],
    [102, 'Binary Tree Level Order Traversal', 'medium', true],
    [199, 'Binary Tree Right Side View', 'medium', false],
    [1448, 'Count Good Nodes in Binary Tree', 'medium', false],
    [98, 'Validate Binary Search Tree', 'medium', true],
    [230, 'Kth Smallest Element in a BST', 'medium', true],
    [105, 'Construct Binary Tree from Preorder and Inorder Traversal', 'medium', true],
    [124, 'Binary Tree Maximum Path Sum', 'hard', true],
    [297, 'Serialize and Deserialize Binary Tree', 'hard', true],
  ],
  tries: [
    [208, 'Implement Trie (Prefix Tree)', 'medium', true],
    [211, 'Design Add and Search Words Data Structure', 'medium', true],
    [212, 'Word Search II', 'hard', true],
  ],
  heap: [
    [703, 'Kth Largest Element in a Stream', 'easy', false],
    [1046, 'Last Stone Weight', 'easy', false],
    [973, 'K Closest Points to Origin', 'medium', false],
    [215, 'Kth Largest Element in an Array', 'medium', false],
    [621, 'Task Scheduler', 'medium', false],
    [355, 'Design Twitter', 'medium', false],
    [295, 'Find Median from Data Stream', 'hard', true],
  ],
  backtracking: [
    [78, 'Subsets', 'medium', false],
    [39, 'Combination Sum', 'medium', true],
    [40, 'Combination Sum II', 'medium', false],
    [46, 'Permutations', 'medium', false],
    [90, 'Subsets II', 'medium', false],
    [79, 'Word Search', 'medium', true],
    [131, 'Palindrome Partitioning', 'medium', false],
    [17, 'Letter Combinations of a Phone Number', 'medium', false],
    [51, 'N-Queens', 'hard', false],
  ],
  graphs: [
    [200, 'Number of Islands', 'medium', true],
    [695, 'Max Area of Island', 'medium', false],
    [133, 'Clone Graph', 'medium', true],
    [286, 'Walls and Gates', 'medium', false],
    [994, 'Rotting Oranges', 'medium', false],
    [417, 'Pacific Atlantic Water Flow', 'medium', true],
    [130, 'Surrounded Regions', 'medium', false],
    [207, 'Course Schedule', 'medium', true],
    [210, 'Course Schedule II', 'medium', false],
    [261, 'Graph Valid Tree', 'medium', true],
    [323, 'Number of Connected Components in an Undirected Graph', 'medium', true],
    [684, 'Redundant Connection', 'medium', false],
    [127, 'Word Ladder', 'hard', false],
  ],
  'advanced-graphs': [
    [743, 'Network Delay Time', 'medium', false],
    [332, 'Reconstruct Itinerary', 'hard', false],
    [1584, 'Min Cost to Connect All Points', 'medium', false],
    [778, 'Swim in Rising Water', 'hard', false],
    [269, 'Alien Dictionary', 'hard', true],
    [787, 'Cheapest Flights Within K Stops', 'medium', false],
  ],
  'dp-1d': [
    [70, 'Climbing Stairs', 'easy', true],
    [746, 'Min Cost Climbing Stairs', 'easy', false],
    [198, 'House Robber', 'medium', true],
    [213, 'House Robber II', 'medium', true],
    [5, 'Longest Palindromic Substring', 'medium', true],
    [647, 'Palindromic Substrings', 'medium', true],
    [91, 'Decode Ways', 'medium', true],
    [322, 'Coin Change', 'medium', true],
    [152, 'Maximum Product Subarray', 'medium', true],
    [139, 'Word Break', 'medium', true],
    [300, 'Longest Increasing Subsequence', 'medium', true],
    [416, 'Partition Equal Subset Sum', 'medium', false],
  ],
  'dp-2d': [
    [62, 'Unique Paths', 'medium', true],
    [1143, 'Longest Common Subsequence', 'medium', true],
    [309, 'Best Time to Buy and Sell Stock with Cooldown', 'medium', false],
    [518, 'Coin Change II', 'medium', false],
    [494, 'Target Sum', 'medium', false],
    [97, 'Interleaving String', 'medium', false],
    [329, 'Longest Increasing Path in a Matrix', 'hard', false],
    [115, 'Distinct Subsequences', 'hard', false],
    [72, 'Edit Distance', 'medium', false],
    [312, 'Burst Balloons', 'hard', false],
    [10, 'Regular Expression Matching', 'hard', false],
  ],
  greedy: [
    [53, 'Maximum Subarray', 'medium', true],
    [55, 'Jump Game', 'medium', true],
    [45, 'Jump Game II', 'medium', false],
    [134, 'Gas Station', 'medium', false],
    [846, 'Hand of Straights', 'medium', false],
    [1899, 'Merge Triplets to Form Target Triplet', 'medium', false],
    [763, 'Partition Labels', 'medium', false],
    [678, 'Valid Parenthesis String', 'medium', false],
  ],
  intervals: [
    [57, 'Insert Interval', 'medium', true],
    [56, 'Merge Intervals', 'medium', true],
    [435, 'Non-overlapping Intervals', 'medium', true],
    [252, 'Meeting Rooms', 'easy', true],
    [253, 'Meeting Rooms II', 'medium', true],
    [1851, 'Minimum Interval to Include Each Query', 'hard', false],
  ],
  'math-geometry': [
    [48, 'Rotate Image', 'medium', true],
    [54, 'Spiral Matrix', 'medium', true],
    [73, 'Set Matrix Zeroes', 'medium', true],
    [202, 'Happy Number', 'easy', false],
    [66, 'Plus One', 'easy', false],
    [50, 'Pow(x, n)', 'medium', false],
    [43, 'Multiply Strings', 'medium', false],
    [2013, 'Detect Squares', 'medium', false],
  ],
  'bit-manipulation': [
    [136, 'Single Number', 'easy', false],
    [191, 'Number of 1 Bits', 'easy', true],
    [338, 'Counting Bits', 'easy', true],
    [190, 'Reverse Bits', 'easy', true],
    [268, 'Missing Number', 'easy', true],
    [371, 'Sum of Two Integers', 'medium', true],
    [7, 'Reverse Integer', 'medium', false],
  ],
};
