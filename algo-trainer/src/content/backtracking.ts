import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'subsets',
    num: 78,
    title: 'Subsets',
    url: 'https://leetcode.com/problems/subsets/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Given an array of distinct integers, return every possible subset (the power set) in any order, including the empty set. Example: [1, 2] → [[], [1], [2], [1, 2]].',
    concept:
      'Backtracking as a binary decision tree: each element is either in or out, so the leaves of the tree are exactly the 2ⁿ subsets.',
    intuition:
      'A subset is fully described by one yes/no choice per element. Walking those choices recursively, pushing an element before recursing and popping it after, reuses a single working vector and visits every combination exactly once. The same choose → recurse → undo template carries over to every other problem in this group.',
    solutions: [
      {
        title: 'Bitmask enumeration',
        idea: 'Every integer mask from 0 to 2ⁿ − 1 encodes a subset: bit i set means nums[i] is included. Simple, but it caps n at the width of an int and cannot prune or skip duplicates, which later problems need. Making the in/out choice recursively gives the same enumeration in a form that generalises.',
        code: `class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        int n = nums.size();
        vector<vector<int>> res;
        for (int mask = 0; mask < (1 << n); mask++) {
            vector<int> cur;
            for (int i = 0; i < n; i++)
                if (mask & (1 << i)) cur.push_back(nums[i]);
            res.push_back(cur);
        }
        return res;
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Backtracking (include / exclude)',
        idea: 'At index i, first include nums[i] and recurse, then pop it and recurse without it. When i reaches the end, the working vector is one complete subset, so copy it into the result. Copying each of the 2ⁿ subsets costs O(n); the recursion depth is n.',
        code: `class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> cur;
        dfs(nums, 0, cur, res);
        return res;
    }

private:
    void dfs(vector<int>& nums, int i, vector<int>& cur, vector<vector<int>>& res) {
        if (i == (int)nums.size()) {
            res.push_back(cur);
            return;
        }
        cur.push_back(nums[i]);
        dfs(nums, i + 1, cur, res);
        cur.pop_back();
        dfs(nums, i + 1, cur, res);
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n)',
      },
    ],
    technique: 'Backtracking: include or exclude each element',
    techniqueDistractors: [
      'Sliding window over the sorted array',
      'Dynamic programming on prefix sums',
      'Greedy choice of the largest element',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(1) space', 'O(n²) time, O(n) space', 'O(n·n!) time, O(n) space'],
    keyLine: {
      line: 17,
      distractors: ['cur.clear();', 'res.pop_back();', 'cur.erase(cur.begin());'],
      why: 'Undoing the include restores the working vector to its state before nums[i] was added, so the second recursive call explores the subsets without nums[i].',
    },
  },
  {
    id: 'combination-sum',
    num: 39,
    title: 'Combination Sum',
    url: 'https://leetcode.com/problems/combination-sum/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: true,
    summary:
      'Given distinct positive candidates and a target, list every unique combination of candidates that sums to the target, where each candidate may be used any number of times. Example: candidates [2, 3, 6, 7], target 7 → [[2, 2, 3], [7]].',
    concept:
      'Backtracking with unlimited reuse: recursing on the same index allows repeats, while only moving forward through the candidates prevents the same multiset from appearing in different orders.',
    intuition:
      'To avoid [2, 3, 2] and [2, 2, 3] both appearing, build each combination in non-decreasing index order: after choosing candidate j, the next choice starts at j (not 0), which still allows repeating j. Sorting first means that once a candidate exceeds the remaining sum, every later one does too, so the loop can stop early.',
    solutions: [
      {
        title: 'Backtracking (take again / move on)',
        idea: 'At index i, either take candidates[i] and stay at i (so it can be taken again), or skip to i + 1. Stop when the remaining sum hits zero (record) or goes negative or runs out of candidates (dead end). Correct, but it keeps exploring branches whose sum has already overshot until the next call notices; sorting lets a loop cut all of those at once.',
        code: `class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        vector<vector<int>> res;
        vector<int> cur;
        dfs(candidates, 0, target, cur, res);
        return res;
    }

private:
    void dfs(vector<int>& c, int i, int remain, vector<int>& cur, vector<vector<int>>& res) {
        if (remain == 0) {
            res.push_back(cur);
            return;
        }
        if (i == (int)c.size() || remain < 0) return;
        cur.push_back(c[i]);
        dfs(c, i, remain - c[i], cur, res);
        cur.pop_back();
        dfs(c, i + 1, remain, cur, res);
    }
};`,
        time: 'O(n^(t/m))',
        space: 'O(t/m)',
      },
      {
        title: 'Sorted backtracking with pruning',
        idea: 'Sort the candidates, then at each level loop j from start to the end, recursing with start = j so the same candidate may repeat. As soon as c[j] exceeds the remaining sum, break: every later candidate is larger. Here t is the target and m the smallest candidate, which bounds the depth.',
        code: `class Solution {
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> res;
        vector<int> cur;
        dfs(candidates, 0, target, cur, res);
        return res;
    }

private:
    void dfs(vector<int>& c, int start, int remain, vector<int>& cur, vector<vector<int>>& res) {
        if (remain == 0) {
            res.push_back(cur);
            return;
        }
        for (int j = start; j < (int)c.size(); j++) {
            if (c[j] > remain) break;
            cur.push_back(c[j]);
            dfs(c, j, remain - c[j], cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n^(t/m))',
        space: 'O(t/m)',
      },
    ],
    technique: 'Backtracking from a start index, reusing it',
    techniqueDistractors: [
      'Bottom-up DP counting ways per sum',
      'Two pointers on the sorted candidates',
      'Greedy: take the largest candidate first',
    ],
    complexityDistractors: ['O(n·2ⁿ) time, O(n) space', 'O(n·t) time, O(t) space', 'O(n^(t/m)) time, O(n·t) space'],
    keyLine: {
      line: 19,
      distractors: [
        'dfs(c, j + 1, remain - c[j], cur, res);',
        'dfs(c, start, remain - c[j], cur, res);',
        'dfs(c, j, remain - c[start], cur, res);',
      ],
      why: 'Passing j (not j + 1) lets the same candidate be chosen again, and never going back below j keeps each combination in sorted order so no multiset is produced twice.',
    },
  },
  {
    id: 'combination-sum-ii',
    num: 40,
    title: 'Combination Sum II',
    url: 'https://leetcode.com/problems/combination-sum-ii/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Given candidates that may contain duplicates and a target, list every unique combination that sums to the target, using each array element at most once. Example: candidates [10, 1, 2, 7, 6, 1, 5], target 8 → [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]].',
    concept:
      'Deduplicating backtracking: after sorting, equal values are adjacent, and skipping a repeated value at the same recursion depth removes duplicate combinations without a set.',
    intuition:
      'Duplicates only arise when two equal values are tried as the same choice at the same level. If the first copy of a value has already been tried as, say, the first element, trying the second copy there yields exactly the same subtrees. So at each level, use only the first of each run of equal values; deeper levels may still take the later copies, which is how [1, 1, 6] survives.',
    solutions: [
      {
        title: 'Backtracking + set of results',
        idea: 'Sort, then run plain include/exclude backtracking with each element used once, and insert each finished combination into a set to drop duplicates. Correct, but it still explores every duplicate branch and pays for set comparisons. Skipping equal values at the same depth avoids generating the duplicates at all.',
        code: `class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        set<vector<int>> found;
        vector<int> cur;
        dfs(candidates, 0, target, cur, found);
        return vector<vector<int>>(found.begin(), found.end());
    }

private:
    void dfs(vector<int>& c, int i, int remain, vector<int>& cur, set<vector<int>>& found) {
        if (remain == 0) {
            found.insert(cur);
            return;
        }
        if (i == (int)c.size() || c[i] > remain) return;
        cur.push_back(c[i]);
        dfs(c, i + 1, remain - c[i], cur, found);
        cur.pop_back();
        dfs(c, i + 1, remain, cur, found);
    }
};`,
        time: 'O(n²·2ⁿ)',
        space: 'O(n·2ⁿ)',
      },
      {
        title: 'Sorted backtracking, skip duplicates per level',
        idea: 'Sort, then at each level loop j from start, skipping c[j] when it equals c[j − 1] and j > start (an equal value was already tried at this level). Break once c[j] exceeds the remaining sum, and recurse with j + 1 because each element is used once.',
        code: `class Solution {
public:
    vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> res;
        vector<int> cur;
        dfs(candidates, 0, target, cur, res);
        return res;
    }

private:
    void dfs(vector<int>& c, int start, int remain, vector<int>& cur, vector<vector<int>>& res) {
        if (remain == 0) {
            res.push_back(cur);
            return;
        }
        for (int j = start; j < (int)c.size(); j++) {
            if (j > start && c[j] == c[j - 1]) continue;
            if (c[j] > remain) break;
            cur.push_back(c[j]);
            dfs(c, j + 1, remain - c[j], cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n)',
      },
    ],
    technique: 'Sorted backtracking, skipping equal values per level',
    techniqueDistractors: [
      'Hash map of value counts with greedy picks',
      'Two pointers closing in on the target',
      'Bottom-up DP table over target sums',
    ],
    complexityDistractors: ['O(n²·2ⁿ) time, O(n·2ⁿ) space', 'O(n·t) time, O(t) space', 'O(n·n!) time, O(n) space'],
    keyLine: {
      line: 17,
      distractors: [
        'if (j > 0 && c[j] == c[j - 1]) continue;',
        'if (j > start && c[j] == c[j - 1]) break;',
        'if (j > start && c[j] == c[j + 1]) continue;',
      ],
      why: 'Comparing against start (not 0) only skips a value already tried at this depth, so a deeper level can still use the second copy, as in [1, 1, 6].',
    },
  },
  {
    id: 'permutations',
    num: 46,
    title: 'Permutations',
    url: 'https://leetcode.com/problems/permutations/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Given an array of distinct integers, return every ordering of its elements. Example: [1, 2, 3] → [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]].',
    concept:
      'Backtracking over positions: fill slot i with each element not yet used, recurse to slot i + 1, then undo. There are n! leaves.',
    intuition:
      'Unlike subsets, order matters, so every remaining element is a candidate for the current slot. Swapping the chosen element into position i keeps the used elements in the prefix and the unused ones in the suffix, so no separate "used" array is needed; swapping back undoes the choice.',
    solutions: [
      {
        title: 'Backtracking with a used array',
        idea: 'Build the permutation in a separate path vector. At each level, try every element whose used flag is false: mark it, push it, recurse, then pop and unmark. Clear and correct, but it scans all n flags at each level and keeps two extra arrays. Swapping in place tracks the unused elements for free.',
        code: `class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> res;
        vector<int> path;
        vector<bool> used(nums.size(), false);
        dfs(nums, used, path, res);
        return res;
    }

private:
    void dfs(vector<int>& nums, vector<bool>& used, vector<int>& path, vector<vector<int>>& res) {
        if (path.size() == nums.size()) {
            res.push_back(path);
            return;
        }
        for (size_t j = 0; j < nums.size(); j++) {
            if (used[j]) continue;
            used[j] = true;
            path.push_back(nums[j]);
            dfs(nums, used, path, res);
            path.pop_back();
            used[j] = false;
        }
    }
};`,
        time: 'O(n·n!)',
        space: 'O(n)',
      },
      {
        title: 'Backtracking by swapping',
        idea: 'Positions 0..i − 1 are fixed. For each j from i to the end, swap nums[j] into position i, recurse on i + 1, then swap back. When i reaches n, nums itself is a complete permutation. Each of the n! permutations is copied in O(n).',
        code: `class Solution {
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> res;
        dfs(nums, 0, res);
        return res;
    }

private:
    void dfs(vector<int>& nums, int i, vector<vector<int>>& res) {
        if (i == (int)nums.size()) {
            res.push_back(nums);
            return;
        }
        for (int j = i; j < (int)nums.size(); j++) {
            swap(nums[i], nums[j]);
            dfs(nums, i + 1, res);
            swap(nums[i], nums[j]);
        }
    }
};`,
        time: 'O(n·n!)',
        space: 'O(n)',
      },
    ],
    technique: 'Backtracking by swapping elements into place',
    techniqueDistractors: [
      'Include/exclude decision per element',
      'Sliding window over every rotation',
      'Dynamic programming over prefix lengths',
    ],
    complexityDistractors: ['O(n·2ⁿ) time, O(n) space', 'O(n!) time, O(1) space', 'O(n²) time, O(n) space'],
    keyLine: {
      line: 14,
      distractors: [
        'for (int j = i + 1; j < (int)nums.size(); j++) {',
        'for (int j = 0; j < (int)nums.size(); j++) {',
        'for (int j = i; j < (int)nums.size() - 1; j++) {',
      ],
      why: 'Starting at j = i includes leaving nums[i] where it is, and only the unfixed suffix i..n − 1 is eligible for slot i, so every ordering appears exactly once.',
    },
  },
  {
    id: 'subsets-ii',
    num: 90,
    title: 'Subsets II',
    url: 'https://leetcode.com/problems/subsets-ii/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Given an integer array that may contain duplicates, return all distinct subsets in any order. Example: [1, 2, 2] → [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]].',
    concept:
      'Subset backtracking with duplicate skipping: sort so equal values are adjacent, then never start a branch at the same level with a value that was just tried.',
    intuition:
      'Each node in the "start index" recursion tree is itself a subset. Two children of the same node that begin with equal values produce identical subtrees, so after sorting, only the first of each run of equal values may start a branch at a given level. Deeper levels can still extend with the later copies, giving [2, 2].',
    solutions: [
      {
        title: 'All subsets + set',
        idea: 'Sort so that equal subsets come out in the same order, generate all 2ⁿ subsets by include/exclude, and insert each into a set to remove duplicates. It works but generates every duplicate and pays O(n) per set comparison. Skipping equal values at the same level means duplicates are never built.',
        code: `class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        set<vector<int>> found;
        vector<int> cur;
        dfs(nums, 0, cur, found);
        return vector<vector<int>>(found.begin(), found.end());
    }

private:
    void dfs(vector<int>& nums, int i, vector<int>& cur, set<vector<int>>& found) {
        if (i == (int)nums.size()) {
            found.insert(cur);
            return;
        }
        cur.push_back(nums[i]);
        dfs(nums, i + 1, cur, found);
        cur.pop_back();
        dfs(nums, i + 1, cur, found);
    }
};`,
        time: 'O(n²·2ⁿ)',
        space: 'O(n·2ⁿ)',
      },
      {
        title: 'Sorted backtracking, skip duplicates per level',
        idea: 'Record the current subset at every node, then loop j from start, skipping nums[j] when j > start and it equals nums[j − 1]. Push nums[j], recurse from j + 1, pop. Every distinct subset is reached by exactly one path.',
        code: `class Solution {
public:
    vector<vector<int>> subsetsWithDup(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> res;
        vector<int> cur;
        dfs(nums, 0, cur, res);
        return res;
    }

private:
    void dfs(vector<int>& nums, int start, vector<int>& cur, vector<vector<int>>& res) {
        res.push_back(cur);
        for (int j = start; j < (int)nums.size(); j++) {
            if (j > start && nums[j] == nums[j - 1]) continue;
            cur.push_back(nums[j]);
            dfs(nums, j + 1, cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n)',
      },
    ],
    technique: 'Sorted backtracking, skipping equal values per level',
    techniqueDistractors: [
      'Bitmask enumeration of all masks',
      'Hash map of counts with greedy expansion',
      'Two pointers over the sorted array',
    ],
    complexityDistractors: ['O(n²·2ⁿ) time, O(n·2ⁿ) space', 'O(2ⁿ) time, O(1) space', 'O(n·n!) time, O(n) space'],
    keyLine: {
      line: 14,
      distractors: [
        'if (j > 0 && nums[j] == nums[j - 1]) continue;',
        'if (j > start && nums[j] == nums[j - 1]) break;',
        'if (j > start && nums[j] != nums[j - 1]) continue;',
      ],
      why: 'Only a repeat at the same depth (j > start) is skipped, so [2, 2] is still built by taking the second 2 one level deeper, while a second branch starting with 2 is cut.',
    },
  },
  {
    id: 'word-search',
    num: 79,
    title: 'Word Search',
    url: 'https://leetcode.com/problems/word-search/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: true,
    summary:
      'Given a grid of letters and a word, decide whether the word can be traced through horizontally or vertically adjacent cells, using each cell at most once. Example: grid [["A","B"],["C","D"]], word "ABD" → true; word "ABC" → false.',
    concept:
      'Grid backtracking: DFS from each cell, marking cells as used on the way down and unmarking them on the way back up so other paths may use them.',
    intuition:
      'A cell may be used only once per path, but different paths may share it, so "visited" must be undone when a branch fails. Overwriting the cell with a sentinel while it is on the current path does the marking without a separate visited grid, and restoring the letter on return is the backtrack step.',
    solutions: [
      {
        title: 'DFS with a visited grid',
        idea: 'Start a DFS from every cell. At step k, the cell must be in bounds, unvisited, and equal to word[k]; mark it visited, try the four neighbours for k + 1, then unmark. Correct, but it allocates an m × n visited grid. Since the board is ours to modify, the cell itself can carry the mark.',
        code: `class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        int m = board.size(), n = board[0].size();
        vector<vector<bool>> seen(m, vector<bool>(n, false));
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (dfs(board, word, seen, 0, r, c)) return true;
        return false;
    }

private:
    bool dfs(vector<vector<char>>& board, const string& word, vector<vector<bool>>& seen, int k, int r, int c) {
        if (k == (int)word.size()) return true;
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size()) return false;
        if (seen[r][c] || board[r][c] != word[k]) return false;
        seen[r][c] = true;
        bool found = dfs(board, word, seen, k + 1, r + 1, c) || dfs(board, word, seen, k + 1, r - 1, c) ||
                     dfs(board, word, seen, k + 1, r, c + 1) || dfs(board, word, seen, k + 1, r, c - 1);
        seen[r][c] = false;
        return found;
    }
};`,
        time: 'O(m·n·3ᴸ)',
        space: 'O(m·n)',
      },
      {
        title: 'DFS marking the board in place',
        idea: 'Same search, but replace the current cell with "#" while it is on the path (it can never match a letter) and restore it afterwards. Each step after the first has at most 3 unvisited directions, giving the 3ᴸ factor for a word of length L; the only extra memory is the recursion stack.',
        code: `class Solution {
public:
    bool exist(vector<vector<char>>& board, string word) {
        int m = board.size(), n = board[0].size();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (dfs(board, word, 0, r, c)) return true;
        return false;
    }

private:
    bool dfs(vector<vector<char>>& board, const string& word, int k, int r, int c) {
        if (k == (int)word.size()) return true;
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size()) return false;
        if (board[r][c] != word[k]) return false;
        char saved = board[r][c];
        board[r][c] = '#';
        bool found = dfs(board, word, k + 1, r + 1, c) || dfs(board, word, k + 1, r - 1, c) ||
                     dfs(board, word, k + 1, r, c + 1) || dfs(board, word, k + 1, r, c - 1);
        board[r][c] = saved;
        return found;
    }
};`,
        time: 'O(m·n·3ᴸ)',
        space: 'O(L)',
      },
    ],
    technique: 'DFS backtracking, marking cells in place',
    techniqueDistractors: [
      'Multi-source BFS from matching letters',
      'Trie of all paths built from the grid',
      'Dynamic programming over grid prefixes',
    ],
    complexityDistractors: ['O(m·n·4ᴸ) time, O(m·n) space', 'O(m·n) time, O(m·n) space', 'O(m·n·L) time, O(L) space'],
    keyLine: {
      line: 19,
      distractors: ['board[r][c] = word[k + 1];', "board[r][c] = '.';", 'saved = board[r][c];'],
      why: 'Restoring the original letter undoes the mark when this branch returns, so other paths that reach the cell later can still use it.',
    },
  },
  {
    id: 'palindrome-partitioning',
    num: 131,
    title: 'Palindrome Partitioning',
    url: 'https://leetcode.com/problems/palindrome-partitioning/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Split a string into pieces so that every piece reads the same forwards and backwards, and return every such split. Example: "aab" → [["a", "a", "b"], ["aa", "b"]].',
    concept:
      'Backtracking over cut positions: choose the end of the next piece, keep it only if it is a palindrome, and recurse on the rest of the string.',
    intuition:
      'A partition is a sequence of choices "where does the next piece end?", so recursion from a start index enumerates them, pruning any piece that is not a palindrome. The same substrings get tested over and over in different branches, so a table pal[i][j], filled once from the recurrence "ends match and the inside is a palindrome", makes each test O(1).',
    solutions: [
      {
        title: 'Backtracking with two-pointer checks',
        idea: 'From start, try every end; if s[start..end] is a palindrome (checked with two pointers), push it and recurse from end + 1, then pop. Correct, but the same substring is re-checked in many branches, each check costing O(n). Precomputing which substrings are palindromes removes that repeated work.',
        code: `class Solution {
public:
    vector<vector<string>> partition(string s) {
        vector<vector<string>> res;
        vector<string> cur;
        dfs(s, 0, cur, res);
        return res;
    }

private:
    bool isPal(const string& s, int l, int r) {
        while (l < r)
            if (s[l++] != s[r--]) return false;
        return true;
    }

    void dfs(const string& s, int start, vector<string>& cur, vector<vector<string>>& res) {
        if (start == (int)s.size()) {
            res.push_back(cur);
            return;
        }
        for (int end = start; end < (int)s.size(); end++) {
            if (!isPal(s, start, end)) continue;
            cur.push_back(s.substr(start, end - start + 1));
            dfs(s, end + 1, cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Backtracking with a palindrome table',
        idea: 'First fill pal[i][j]: true when s[i] == s[j] and the inner substring is a palindrome (or has length under 2), iterating i downwards so pal[i + 1][j − 1] is ready. Then backtrack as before using O(1) lookups. There can still be 2ⁿ⁻¹ partitions, each copied in O(n), so the worst case is unchanged but the repeated checks are gone.',
        code: `class Solution {
public:
    vector<vector<string>> partition(string s) {
        int n = s.size();
        vector<vector<bool>> pal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; i--)
            for (int j = i; j < n; j++)
                pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
        vector<vector<string>> res;
        vector<string> cur;
        dfs(s, 0, pal, cur, res);
        return res;
    }

private:
    void dfs(const string& s, int start, vector<vector<bool>>& pal, vector<string>& cur,
             vector<vector<string>>& res) {
        if (start == (int)s.size()) {
            res.push_back(cur);
            return;
        }
        for (int end = start; end < (int)s.size(); end++) {
            if (!pal[start][end]) continue;
            cur.push_back(s.substr(start, end - start + 1));
            dfs(s, end + 1, pal, cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n·2ⁿ)',
        space: 'O(n²)',
      },
    ],
    technique: 'Backtracking over cuts with a palindrome DP table',
    techniqueDistractors: [
      'Expand around centre, greedy longest piece',
      'Sliding window over palindromic runs',
      'Manacher\'s algorithm with greedy cuts',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n·2ⁿ) time, O(1) space', 'O(n³) time, O(n) space'],
    keyLine: {
      line: 7,
      distractors: [
        'pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j + 1]);',
        'pal[i][j] = s[i] == s[j] && (j - i < 1 || pal[i + 1][j - 1]);',
        'pal[i][j] = s[i] == s[j] || (j - i < 2 && pal[i + 1][j - 1]);',
      ],
      why: 'A substring is a palindrome when its end characters match and the part strictly inside is a palindrome; lengths 1 and 2 have no meaningful inside, hence j − i < 2.',
    },
  },
  {
    id: 'letter-combinations-of-a-phone-number',
    num: 17,
    title: 'Letter Combinations of a Phone Number',
    url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/',
    difficulty: 'medium',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Given a string of digits 2–9, return every string that can be typed by picking one letter from each digit\'s key on a phone keypad (2 = abc, 3 = def, …). Example: "23" → ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]; "" → [].',
    concept:
      'Backtracking as a Cartesian product: one recursion level per digit, one branch per letter on that key.',
    intuition:
      'Each output string is a sequence of independent choices, one per digit, so the answer is the product of the letter sets. Recursing digit by digit with one shared buffer (push a letter, recurse, pop) builds each combination once, and only the finished strings are copied out.',
    solutions: [
      {
        title: 'Iterative expansion',
        idea: 'Start with [""] and, for each digit, replace the list with every existing string extended by every letter of that digit. Simple, but it materialises every intermediate prefix list, which is as large as the output itself. Recursing with a single buffer keeps only one partial string alive.',
        code: `class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        const vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
        vector<string> res = {""};
        for (char d : digits) {
            vector<string> next;
            for (const string& prefix : res)
                for (char ch : keys[d - '0']) next.push_back(prefix + ch);
            res = move(next);
        }
        return res;
    }
};`,
        time: 'O(n·4ⁿ)',
        space: 'O(n·4ⁿ)',
      },
      {
        title: 'Backtracking',
        idea: 'At digit i, loop over its letters: append the letter, recurse on i + 1, remove it. When i reaches the end, the buffer is one complete combination. At most 4ⁿ strings of length n are produced; the working memory is the buffer and the recursion stack.',
        code: `class Solution {
public:
    vector<string> letterCombinations(string digits) {
        if (digits.empty()) return {};
        vector<string> res;
        string cur;
        dfs(digits, 0, cur, res);
        return res;
    }

private:
    const vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    void dfs(const string& digits, int i, string& cur, vector<string>& res) {
        if (i == (int)digits.size()) {
            res.push_back(cur);
            return;
        }
        for (char ch : keys[digits[i] - '0']) {
            cur.push_back(ch);
            dfs(digits, i + 1, cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(n·4ⁿ)',
        space: 'O(n)',
      },
    ],
    technique: 'Backtracking: one level per digit, one branch per letter',
    techniqueDistractors: [
      'Sliding window over the digit string',
      'Dynamic programming on digit prefixes',
      'Trie of dictionary words for each key',
    ],
    complexityDistractors: ['O(4ⁿ) time, O(1) space', 'O(n·2ⁿ) time, O(n) space', 'O(n²) time, O(n) space'],
    keyLine: {
      line: 18,
      distractors: [
        'for (char ch : keys[digits[i]]) {',
        "for (char ch : keys[digits[i] - '2']) {",
        'for (char ch : keys[i]) {',
      ],
      why: "The branches at level i are the letters of the i-th digit's key; subtracting '0' turns the digit character into an index into keys, whose slots 0 and 1 are empty.",
    },
  },
  {
    id: 'n-queens',
    num: 51,
    title: 'N-Queens',
    url: 'https://leetcode.com/problems/n-queens/',
    difficulty: 'hard',
    pattern: 'backtracking',
    blind75: false,
    summary:
      'Place n queens on an n × n chessboard so that no two share a row, column or diagonal, and return every such board drawn with "Q" and ".". Example: n = 4 → [[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]].',
    concept:
      'Constraint backtracking: place one queen per row and prune any column or diagonal that is already attacked, tracking attacks in O(1) lookup arrays.',
    intuition:
      'Since every row holds exactly one queen, the search is "which column in row r?". Cells on the same diagonal share r − c, and cells on the same anti-diagonal share r + c, so three boolean arrays (columns, r − c, r + c) answer "is this square attacked?" instantly instead of scanning the board.',
    solutions: [
      {
        title: 'Backtracking with board scans',
        idea: 'Go row by row; for each column, scan upwards along the column and both diagonals to check for an earlier queen, and if the square is safe, place a queen and recurse. Correct, but every safety check costs O(n). Recording which columns and diagonals are taken turns the check into three array lookups.',
        code: `class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> res;
        vector<string> board(n, string(n, '.'));
        place(0, n, board, res);
        return res;
    }

private:
    bool safe(vector<string>& board, int r, int c, int n) {
        for (int i = 0; i < r; i++)
            if (board[i][c] == 'Q') return false;
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--)
            if (board[i][j] == 'Q') return false;
        for (int i = r - 1, j = c + 1; i >= 0 && j < n; i--, j++)
            if (board[i][j] == 'Q') return false;
        return true;
    }

    void place(int r, int n, vector<string>& board, vector<vector<string>>& res) {
        if (r == n) {
            res.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (!safe(board, r, c, n)) continue;
            board[r][c] = 'Q';
            place(r + 1, n, board, res);
            board[r][c] = '.';
        }
    }
};`,
        time: 'O(n·n!)',
        space: 'O(n²)',
      },
      {
        title: 'Backtracking with column and diagonal sets',
        idea: 'Keep col[c], diag[r − c + n − 1] and anti[r + c] flags. In row r, skip any column whose flags are set; otherwise set all three, place the queen, recurse on r + 1, then clear them. The flags make each check O(1); the board itself is the O(n²) working memory.',
        code: `class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        vector<vector<string>> res;
        vector<string> board(n, string(n, '.'));
        vector<bool> col(n), diag(2 * n - 1), anti(2 * n - 1);
        place(0, n, board, col, diag, anti, res);
        return res;
    }

private:
    void place(int r, int n, vector<string>& board, vector<bool>& col, vector<bool>& diag, vector<bool>& anti,
               vector<vector<string>>& res) {
        if (r == n) {
            res.push_back(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (col[c] || diag[r - c + n - 1] || anti[r + c]) continue;
            col[c] = diag[r - c + n - 1] = anti[r + c] = true;
            board[r][c] = 'Q';
            place(r + 1, n, board, col, diag, anti, res);
            board[r][c] = '.';
            col[c] = diag[r - c + n - 1] = anti[r + c] = false;
        }
    }
};`,
        time: 'O(n!)',
        space: 'O(n²)',
      },
    ],
    technique: 'Row-by-row backtracking with column/diagonal sets',
    techniqueDistractors: [
      'Greedy placement in the first free column',
      'BFS over partial boards level by level',
      'Bitmask DP over the set of used columns',
    ],
    complexityDistractors: ['O(n·n!) time, O(n²) space', 'O(2ⁿ) time, O(n) space', 'O(nⁿ) time, O(n²) space'],
    keyLine: {
      line: 17,
      distractors: [
        'if (col[c] || diag[r + c] || anti[r + c]) continue;',
        'if (col[c] && diag[r - c + n - 1] && anti[r + c]) continue;',
        'if (col[r] || diag[r - c + n - 1] || anti[r + c]) continue;',
      ],
      why: 'A square is attacked if any of its column, diagonal (constant r − c) or anti-diagonal (constant r + c) already holds a queen, so any one flag being set rules it out.',
    },
  },
];
