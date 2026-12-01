import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'climbing-stairs',
    num: 70,
    title: 'Climbing Stairs',
    url: 'https://leetcode.com/problems/climbing-stairs/',
    difficulty: 'easy',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'You climb a staircase of n steps, taking either 1 or 2 steps at a time. Count the distinct sequences of moves that reach the top. Example: n = 3 → 3 (1+1+1, 1+2, 2+1).',
    concept:
      'The simplest 1-D DP: the answer for n is built from the answers for n - 1 and n - 2, which is exactly the Fibonacci recurrence.',
    intuition:
      'Every way to reach step n ends with either a 1-step from n - 1 or a 2-step from n - 2, so ways(n) = ways(n - 1) + ways(n - 2). Plain recursion recomputes the same subproblems exponentially often; computing them once in increasing order fixes that, and since each value only needs the previous two, two variables are enough.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Directly apply ways(n) = ways(n - 1) + ways(n - 2) with ways(0) = ways(1) = 1. The call tree branches twice per level and recomputes the same n many times, so it blows up exponentially.',
        code: `class Solution {
public:
    int climbStairs(int n) {
        if (n <= 1) return 1;
        return climbStairs(n - 1) + climbStairs(n - 2);
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache each ways(k) the first time it is computed, so every subproblem is solved once. Linear time, but the cache and the recursion stack both cost O(n).',
        code: `class Solution {
public:
    int climbStairs(int n) {
        vector<int> memo(n + 1, 0);
        return ways(n, memo);
    }

private:
    int ways(int n, vector<int>& memo) {
        if (n <= 1) return 1;
        if (memo[n]) return memo[n];
        return memo[n] = ways(n - 1, memo) + ways(n - 2, memo);
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'Fill dp[i] from i = 2 upwards, so both dependencies are always ready and no recursion is needed. The table still holds every value, yet only the last two are ever read.',
        code: `class Solution {
public:
    int climbStairs(int n) {
        vector<int> dp(n + 1);
        dp[0] = dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two variables',
        idea: 'Keep only the previous two counts and roll them forward each step.',
        code: `class Solution {
public:
    int climbStairs(int n) {
        int prev = 1, cur = 1;
        for (int i = 2; i <= n; i++) {
            int next = prev + cur;
            prev = cur;
            cur = next;
        }
        return cur;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Fibonacci-style DP with two rolling variables',
    techniqueDistractors: [
      'Greedy: always take the 2-step when possible',
      'Backtracking over every move sequence',
      'Binary search on the number of 2-steps',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n) time, O(n) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: ['int next = prev * cur;', 'int next = cur + 1;', 'int next = prev + cur + 1;'],
      why: 'The last move is either a 1-step or a 2-step, so the ways to reach step i are the ways to reach i - 1 plus the ways to reach i - 2.',
    },
  },
  {
    id: 'min-cost-climbing-stairs',
    num: 746,
    title: 'Min Cost Climbing Stairs',
    url: 'https://leetcode.com/problems/min-cost-climbing-stairs/',
    difficulty: 'easy',
    pattern: 'dp-1d',
    blind75: false,
    summary:
      'Each step i has a cost you pay when you leave it, moving up 1 or 2 steps. You may start on step 0 or 1; find the minimum total cost to get past the last step. Example: [10, 15, 20] → 15 (start on step 1 and jump to the top).',
    concept:
      'A minimisation DP over a line: the cheapest way to reach position i is the cheaper of the two positions that can jump to it, plus what that jump costs.',
    intuition:
      'Let reach(i) be the cheapest cost to stand on step i (with the top at i = n). You arrive from i - 1 after paying cost[i - 1] or from i - 2 after paying cost[i - 2], so reach(i) = min(reach(i - 1) + cost[i - 1], reach(i - 2) + cost[i - 2]), with reach(0) = reach(1) = 0. Each value depends only on the two before it.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Evaluate the recurrence top-down from the top step. Both branches recurse, so the same steps are recomputed exponentially many times.',
        code: `class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        return reach(cost, cost.size());
    }

private:
    int reach(const vector<int>& cost, int i) {
        if (i <= 1) return 0;
        return min(reach(cost, i - 1) + cost[i - 1], reach(cost, i - 2) + cost[i - 2]);
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Store reach(i) once it is known so each step is solved a single time. Linear time, with an O(n) cache and recursion stack.',
        code: `class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        vector<int> memo(cost.size() + 1, -1);
        return reach(cost, cost.size(), memo);
    }

private:
    int reach(const vector<int>& cost, int i, vector<int>& memo) {
        if (i <= 1) return 0;
        if (memo[i] != -1) return memo[i];
        return memo[i] = min(reach(cost, i - 1, memo) + cost[i - 1], reach(cost, i - 2, memo) + cost[i - 2]);
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'Fill dp[i] for i = 2..n in order; dp[n] is the answer. Only dp[i - 1] and dp[i - 2] are read, so the full table is unnecessary.',
        code: `class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int n = cost.size();
        vector<int> dp(n + 1, 0);
        for (int i = 2; i <= n; i++)
            dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
        return dp[n];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two variables',
        idea: 'Keep a = reach(i - 2) and b = reach(i - 1) and roll them forward.',
        code: `class Solution {
public:
    int minCostClimbingStairs(vector<int>& cost) {
        int a = 0, b = 0;
        for (size_t i = 2; i <= cost.size(); i++) {
            int c = min(b + cost[i - 1], a + cost[i - 2]);
            a = b;
            b = c;
        }
        return b;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Min-cost DP over the two previous steps',
    techniqueDistractors: [
      'Greedy: always step onto the cheaper next stair',
      'Dijkstra over the stairs as a graph',
      'Prefix sums of the step costs',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'int c = max(b + cost[i - 1], a + cost[i - 2]);',
        'int c = min(a + cost[i - 1], b + cost[i - 2]);',
        'int c = min(b + cost[i], a + cost[i - 1]);',
      ],
      why: 'Step i is reached from i - 1 (paying cost[i - 1]) or from i - 2 (paying cost[i - 2]); b and a hold the cheapest costs of standing on those two steps.',
    },
  },
  {
    id: 'house-robber',
    num: 198,
    title: 'House Robber',
    url: 'https://leetcode.com/problems/house-robber/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Houses in a row hold given amounts of money. Pick a set of houses with no two adjacent and maximise the total. Example: [2, 7, 9, 3, 1] → 12 (2 + 9 + 1).',
    concept:
      'A take-or-skip DP: at each element choose between skipping it (keep the best so far) or taking it (add it to the best that ends two back).',
    intuition:
      'For each house there are only two choices: skip it and keep the best total from the previous houses, or rob it and add its money to the best total from two houses back. So best(i) = max(best(i - 1), best(i - 2) + nums[i]). Greedy picks such as "every other house" fail, but this recurrence covers every valid choice, and it only ever looks two houses back.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'From house i, either skip to i + 1 or rob it and jump to i + 2, taking the larger result. The two branches overlap heavily, so the running time is exponential.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        return best(nums, 0);
    }

private:
    int best(const vector<int>& nums, int i) {
        if (i >= (int)nums.size()) return 0;
        return max(best(nums, i + 1), nums[i] + best(nums, i + 2));
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'best(i) depends only on i, so cache it. Each index is solved once, at the price of an O(n) cache and stack.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        vector<int> memo(nums.size(), -1);
        return best(nums, 0, memo);
    }

private:
    int best(const vector<int>& nums, int i, vector<int>& memo) {
        if (i >= (int)nums.size()) return 0;
        if (memo[i] != -1) return memo[i];
        return memo[i] = max(best(nums, i + 1, memo), nums[i] + best(nums, i + 2, memo));
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'Fill dp[i] (best from house i onwards) from the right end, with two zero entries past the end. Each entry reads only the next two, so the table can shrink to two variables.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        vector<int> dp(n + 2, 0);
        for (int i = n - 1; i >= 0; i--)
            dp[i] = max(dp[i + 1], nums[i] + dp[i + 2]);
        return dp[0];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two variables',
        idea: 'Scan left to right keeping prev (best up to two houses back) and cur (best up to the previous house). For each house the new best is max(cur, prev + x).',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        int prev = 0, cur = 0;
        for (int x : nums) {
            int next = max(cur, prev + x);
            prev = cur;
            cur = next;
        }
        return cur;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Take-or-skip DP with two rolling variables',
    techniqueDistractors: [
      'Greedy: rob every other house',
      'Sort houses by value and pick greedily',
      'Sliding window over adjacent pairs',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: ['int next = max(prev, cur + x);', 'int next = max(cur, cur + x);', 'int next = prev + x;'],
      why: 'Either skip this house (keep cur) or rob it, which is only allowed on top of the best total that excludes the previous house (prev).',
    },
  },
  {
    id: 'house-robber-ii',
    num: 213,
    title: 'House Robber II',
    url: 'https://leetcode.com/problems/house-robber-ii/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Same as House Robber, but the houses form a circle, so the first and last houses are also neighbours. Maximise the money taken without robbing two adjacent houses. Example: [2, 3, 2] → 3.',
    concept:
      'Reduce a circular constraint to linear subproblems: break the circle by deciding which end element is excluded, then reuse the linear DP.',
    intuition:
      'The only new conflict is between the first and last house, and any valid plan skips at least one of them. So the answer is the better of the linear House Robber on houses 0..n-2 and on houses 1..n-1. A single house is the special case where both ranges would be empty.',
    solutions: [
      {
        title: 'Recursion on two ranges',
        idea: 'Run the take-or-skip recursion on the range without the last house and on the range without the first, and take the maximum. Each run is still exponential because subproblems repeat.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) return nums[0];
        return max(best(nums, 0, n - 2), best(nums, 1, n - 1));
    }

private:
    int best(const vector<int>& nums, int i, int hi) {
        if (i > hi) return 0;
        return max(best(nums, i + 1, hi), nums[i] + best(nums, i + 2, hi));
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Give each range its own cache indexed by the start position, so each subproblem is solved once. Linear time, O(n) memory for the caches and the stack.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) return nums[0];
        return max(solve(nums, 0, n - 2), solve(nums, 1, n - 1));
    }

private:
    int solve(const vector<int>& nums, int lo, int hi) {
        vector<int> memo(nums.size(), -1);
        return best(nums, lo, hi, memo);
    }

    int best(const vector<int>& nums, int i, int hi, vector<int>& memo) {
        if (i > hi) return 0;
        if (memo[i] != -1) return memo[i];
        return memo[i] = max(best(nums, i + 1, hi, memo), nums[i] + best(nums, i + 2, hi, memo));
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two linear passes',
        idea: 'Run the two-variable House Robber scan once over 0..n-2 and once over 1..n-1, and return the larger result.',
        code: `class Solution {
public:
    int rob(vector<int>& nums) {
        int n = nums.size();
        if (n == 1) return nums[0];
        return max(robRange(nums, 0, n - 2), robRange(nums, 1, n - 1));
    }

private:
    int robRange(const vector<int>& nums, int lo, int hi) {
        int prev = 0, cur = 0;
        for (int i = lo; i <= hi; i++) {
            int next = max(cur, prev + nums[i]);
            prev = cur;
            cur = next;
        }
        return cur;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Linear robber DP on two ranges excluding one end',
    techniqueDistractors: [
      'Circular sliding window of fixed size',
      'Greedy: rob the richest houses first',
      'Linear robber DP on the doubled array',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'return max(robRange(nums, 0, n - 1), robRange(nums, 1, n - 1));',
        'return robRange(nums, 0, n - 2) + robRange(nums, 1, n - 1);',
        'return max(robRange(nums, 0, n - 2), robRange(nums, 2, n - 1));',
      ],
      why: 'A valid plan cannot rob both the first and the last house, so it lies entirely in 0..n-2 or entirely in 1..n-1; the better of the two linear answers is the circular answer.',
    },
  },
  {
    id: 'longest-palindromic-substring',
    num: 5,
    title: 'Longest Palindromic Substring',
    url: 'https://leetcode.com/problems/longest-palindromic-substring/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Return the longest contiguous substring of a string that reads the same forwards and backwards. Example: "babad" → "bab" ("aba" is equally valid).',
    concept:
      'Palindromes nest: s[i..j] is a palindrome exactly when its ends match and s[i+1..j-1] is one. That gives an interval DP, or equivalently growing outwards from each centre.',
    intuition:
      'Checking every substring from scratch repeats work, because a palindrome is just a smaller palindrome with one matching character added on each side. Instead of storing that fact in a table, grow outwards from each of the 2n - 1 possible centres (a character, or the gap between two) while the ends match. This covers every palindrome with O(1) extra memory.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Try every substring longer than the best so far and check it with two pointers. There are O(n²) substrings and each check is O(n).',
        code: `class Solution {
public:
    string longestPalindrome(string s) {
        int n = s.size(), start = 0, len = 1;
        for (int i = 0; i < n; i++)
            for (int j = i + len; j < n; j++)
                if (isPal(s, i, j)) {
                    start = i;
                    len = j - i + 1;
                }
        return s.substr(start, len);
    }

private:
    bool isPal(const string& s, int l, int r) {
        while (l < r)
            if (s[l++] != s[r--]) return false;
        return true;
    }
};`,
        time: 'O(n³)',
        space: 'O(1)',
      },
      {
        title: 'DP table',
        idea: 'pal[i][j] is true when s[i] == s[j] and the inside s[i+1..j-1] is a palindrome (or has length under 2). Filling i from the right makes pal[i+1][j-1] ready in time. This cuts time to O(n²) but stores n² booleans.',
        code: `class Solution {
public:
    string longestPalindrome(string s) {
        int n = s.size(), start = 0, len = 1;
        vector<vector<bool>> pal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; i--) {
            for (int j = i; j < n; j++) {
                pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
                if (pal[i][j] && j - i + 1 > len) {
                    start = i;
                    len = j - i + 1;
                }
            }
        }
        return s.substr(start, len);
    }
};`,
        time: 'O(n²)',
        space: 'O(n²)',
      },
      {
        title: 'Expand around centre',
        idea: 'For each index try an odd-length centre (i, i) and an even-length centre (i, i + 1), and expand while the characters match. After the loop the palindrome is s[l+1..r-1]; record it if it is the longest so far.',
        code: `class Solution {
public:
    string longestPalindrome(string s) {
        int start = 0, len = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            expand(s, i, i, start, len);
            expand(s, i, i + 1, start, len);
        }
        return s.substr(start, len);
    }

private:
    void expand(const string& s, int l, int r, int& start, int& len) {
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {
            l--;
            r++;
        }
        if (r - l - 1 > len) {
            start = l + 1;
            len = r - l - 1;
        }
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
    ],
    technique: 'Expand around each odd and even centre',
    techniqueDistractors: [
      'Sliding window with a character count map',
      'Longest common substring with the reverse',
      'Two pointers from both ends inwards',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n³) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 13,
      distractors: [
        'while (l > 0 && r < (int)s.size() && s[l] == s[r]) {',
        'while (l >= 0 && r <= (int)s.size() && s[l] == s[r]) {',
        'while (l >= 0 && r < (int)s.size() && s[l] != s[r]) {',
      ],
      why: 'The window grows only while both ends are in bounds (l >= 0 and r < n) and the new outer characters match; the first mismatch ends that centre.',
    },
  },
  {
    id: 'palindromic-substrings',
    num: 647,
    title: 'Palindromic Substrings',
    url: 'https://leetcode.com/problems/palindromic-substrings/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Count how many contiguous substrings of a string are palindromes, counting each start/end position separately. Example: "aaa" → 6 ("a" ×3, "aa" ×2, "aaa").',
    concept:
      'The same nesting property as Longest Palindromic Substring, used for counting: every palindrome is found by expanding from exactly one centre.',
    intuition:
      'Each palindrome has a unique centre, either a character (odd length) or a gap between two characters (even length). Expanding from a centre visits its palindromes in order of length and stops at the first mismatch, because nothing larger around that centre can be a palindrome. Summing the expansion steps over all 2n - 1 centres counts each palindrome exactly once.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Check every substring with two pointers and count the palindromes. O(n²) substrings times an O(n) check.',
        code: `class Solution {
public:
    int countSubstrings(string s) {
        int n = s.size(), count = 0;
        for (int i = 0; i < n; i++)
            for (int j = i; j < n; j++)
                if (isPal(s, i, j)) count++;
        return count;
    }

private:
    bool isPal(const string& s, int l, int r) {
        while (l < r)
            if (s[l++] != s[r--]) return false;
        return true;
    }
};`,
        time: 'O(n³)',
        space: 'O(1)',
      },
      {
        title: 'DP table',
        idea: 'pal[i][j] = (s[i] == s[j]) and the inside is a palindrome; count the true cells. O(n²) time, but the table costs O(n²) memory.',
        code: `class Solution {
public:
    int countSubstrings(string s) {
        int n = s.size(), count = 0;
        vector<vector<bool>> pal(n, vector<bool>(n, false));
        for (int i = n - 1; i >= 0; i--) {
            for (int j = i; j < n; j++) {
                pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
                if (pal[i][j]) count++;
            }
        }
        return count;
    }
};`,
        time: 'O(n²)',
        space: 'O(n²)',
      },
      {
        title: 'Expand around centre',
        idea: 'For each index, expand from the odd centre (i, i) and the even centre (i, i + 1); every successful expansion step is one more palindrome.',
        code: `class Solution {
public:
    int countSubstrings(string s) {
        int count = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            count += expand(s, i, i);
            count += expand(s, i, i + 1);
        }
        return count;
    }

private:
    int expand(const string& s, int l, int r) {
        int found = 0;
        while (l >= 0 && r < (int)s.size() && s[l] == s[r]) {
            found++;
            l--;
            r++;
        }
        return found;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
    ],
    technique: 'Count expansions around every centre',
    techniqueDistractors: [
      'Sliding window with a frequency map',
      'Prefix hashes compared with the reverse',
      'Stack of unmatched characters',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n³) time, O(1) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['count += expand(s, i - 1, i + 1);', 'count += expand(s, i, i + 2);', 'count -= expand(s, i, i + 1);'],
      why: 'Even-length palindromes are centred on the gap between i and i + 1; without this second expansion only odd-length palindromes would be counted.',
    },
  },
  {
    id: 'decode-ways',
    num: 91,
    title: 'Decode Ways',
    url: 'https://leetcode.com/problems/decode-ways/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Letters A–Z are encoded as "1"–"26". Given a digit string, count the ways to split it back into letters (a "0" can only appear as part of "10" or "20"). Example: "226" → 3 ("2 2 6", "22 6", "2 26").',
    concept:
      'A counting DP over string positions, like Climbing Stairs, but whether you may take a 1-digit or 2-digit step depends on the digits.',
    intuition:
      'From position i you can decode one digit (if it is not "0") or two digits (if they form 10–26), so ways(i) = ways(i + 1) [if valid] + ways(i + 2) [if valid]. The recursion repeats subproblems, and since ways(i) only needs the next two values, a right-to-left scan with two variables suffices.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'From index i, a "0" is a dead end; otherwise count the ways after taking one digit, plus the ways after taking two when they form 10–26. Overlapping calls make it exponential.',
        code: `class Solution {
public:
    int numDecodings(string s) {
        return ways(s, 0);
    }

private:
    int ways(const string& s, int i) {
        if (i == (int)s.size()) return 1;
        if (s[i] == '0') return 0;
        int res = ways(s, i + 1);
        if (i + 1 < (int)s.size() && (s[i] == '1' || (s[i] == '2' && s[i + 1] <= '6')))
            res += ways(s, i + 2);
        return res;
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache ways(i) per index so each suffix is counted once. Linear time with O(n) cache and stack.',
        code: `class Solution {
public:
    int numDecodings(string s) {
        vector<int> memo(s.size(), -1);
        return ways(s, 0, memo);
    }

private:
    int ways(const string& s, int i, vector<int>& memo) {
        if (i == (int)s.size()) return 1;
        if (s[i] == '0') return 0;
        if (memo[i] != -1) return memo[i];
        int res = ways(s, i + 1, memo);
        if (i + 1 < (int)s.size() && (s[i] == '1' || (s[i] == '2' && s[i + 1] <= '6')))
            res += ways(s, i + 2, memo);
        return memo[i] = res;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i] = ways to decode s[i..], with dp[n] = 1; fill from the right. Each entry reads only dp[i + 1] and dp[i + 2].',
        code: `class Solution {
public:
    int numDecodings(string s) {
        int n = s.size();
        vector<int> dp(n + 1, 0);
        dp[n] = 1;
        for (int i = n - 1; i >= 0; i--) {
            if (s[i] == '0') continue;
            dp[i] = dp[i + 1];
            if (i + 1 < n && (s[i] == '1' || (s[i] == '2' && s[i + 1] <= '6')))
                dp[i] += dp[i + 2];
        }
        return dp[0];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two variables',
        idea: 'Keep next1 = ways(i + 1) and next2 = ways(i + 2) while scanning right to left; a "0" at i makes ways(i) zero.',
        code: `class Solution {
public:
    int numDecodings(string s) {
        int n = s.size();
        int next1 = 1, next2 = 0;
        for (int i = n - 1; i >= 0; i--) {
            int cur = 0;
            if (s[i] != '0') {
                cur = next1;
                if (i + 1 < n && (s[i] == '1' || (s[i] == '2' && s[i + 1] <= '6')))
                    cur += next2;
            }
            next2 = next1;
            next1 = cur;
        }
        return next1;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Suffix-count DP with one- and two-digit steps',
    techniqueDistractors: [
      'Backtracking over every split of the string',
      'Greedy: always take two digits when valid',
      'Stack of pending single digits',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: [
        "if (i + 1 < n && (s[i] == '1' || (s[i] == '2' && s[i + 1] < '6')))",
        "if (i + 1 < n && (s[i] == '1' || s[i] == '2'))",
        "if (i + 1 < n && (s[i] <= '2' && s[i + 1] <= '6'))",
      ],
      why: 'A two-digit step is valid only for 10–26: any pair starting with 1, or a 2 followed by 0–6 (the leading 0 case is already excluded).',
    },
  },
  {
    id: 'coin-change',
    num: 322,
    title: 'Coin Change',
    url: 'https://leetcode.com/problems/coin-change/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Given coin denominations (unlimited supply of each) and a target amount, return the fewest coins that sum exactly to the amount, or -1 if impossible. Example: coins [1, 2, 5], amount 11 → 3 (5 + 5 + 1).',
    concept:
      'Unbounded-knapsack style minimisation: the best answer for amount a is one coin plus the best answer for a - c, minimised over coins c.',
    intuition:
      'Greedy (largest coin first) fails, e.g. coins [1, 3, 4] for 6. But the last coin used in an optimal answer is some c, and the rest must be an optimal answer for a - c, so fewest(a) = 1 + min over c of fewest(a - c). There are only amount + 1 distinct subproblems, so filling them from 0 upwards with n coins each gives O(a·n).',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Try every coin as the next one and recurse on the remainder, keeping the minimum. With n coins and amount a, the tree can have about nᵃ nodes because the same remainders are solved over and over.',
        code: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        int res = fewest(coins, amount);
        return res == INT_MAX ? -1 : res;
    }

private:
    int fewest(const vector<int>& coins, int rem) {
        if (rem == 0) return 0;
        int best = INT_MAX;
        for (int c : coins) {
            if (c > rem) continue;
            int sub = fewest(coins, rem - c);
            if (sub != INT_MAX) best = min(best, sub + 1);
        }
        return best;
    }
};`,
        time: 'O(nᵃ)',
        space: 'O(a)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache fewest(rem) for each remainder (INT_MAX marks impossible). Each of the a + 1 remainders tries n coins once. The recursion can go a levels deep.',
        code: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> memo(amount + 1, -1);
        int res = fewest(coins, amount, memo);
        return res == INT_MAX ? -1 : res;
    }

private:
    int fewest(const vector<int>& coins, int rem, vector<int>& memo) {
        if (rem == 0) return 0;
        if (memo[rem] != -1) return memo[rem];
        int best = INT_MAX;
        for (int c : coins) {
            if (c > rem) continue;
            int sub = fewest(coins, rem - c, memo);
            if (sub != INT_MAX) best = min(best, sub + 1);
        }
        return memo[rem] = best;
    }
};`,
        time: 'O(a·n)',
        space: 'O(a)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[x] = fewest coins for amount x, initialised to amount + 1 (an impossible count, which also avoids overflow) and dp[0] = 0. Fill x = 1..amount by trying every coin. No recursion stack.',
        code: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
};`,
        time: 'O(a·n)',
        space: 'O(a)',
      },
    ],
    technique: 'Bottom-up DP over amounts (unbounded knapsack)',
    techniqueDistractors: [
      'Greedy: take the largest coin that fits',
      'Two pointers over the sorted coins',
      'Binary search on the number of coins',
    ],
    complexityDistractors: ['O(nᵃ) time, O(a) space', 'O(a·n) time, O(a·n) space', 'O(a + n) time, O(a) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (c <= a) dp[a] = min(dp[a], dp[a - c]);',
        'if (c < a) dp[a] = min(dp[a], dp[a - c] + 1);',
        'if (c <= a) dp[a] = max(dp[a], dp[a - c] + 1);',
      ],
      why: 'Using coin c last costs one coin plus the best way to make a - c; c == a must be allowed (it gives dp[0] + 1 = 1), and the minimum over coins is kept.',
    },
  },
  {
    id: 'maximum-product-subarray',
    num: 152,
    title: 'Maximum Product Subarray',
    url: 'https://leetcode.com/problems/maximum-product-subarray/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Find the contiguous non-empty subarray with the largest product and return that product. Example: [2, 3, -2, 4] → 6 (the subarray [2, 3]).',
    concept:
      'A Kadane-style DP where the state is two values: the largest and the smallest product of a subarray ending at the current index.',
    intuition:
      'Unlike sums, a very negative product can become the largest one when multiplied by a negative number. So for each index track both the maximum and minimum product ending there. A new element either starts a fresh subarray or extends one of those two, and a negative element swaps their roles.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Fix each start, extend the end while multiplying, and track the best product. Every subarray is visited, so this is quadratic.',
        code: `class Solution {
public:
    int maxProduct(vector<int>& nums) {
        int best = nums[0];
        for (size_t i = 0; i < nums.size(); i++) {
            int prod = 1;
            for (size_t j = i; j < nums.size(); j++) {
                prod *= nums[j];
                best = max(best, prod);
            }
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Track max and min',
        idea: 'Keep hi and lo, the largest and smallest products of a subarray ending at the previous index. For a negative x, swap them first (multiplying by x flips the order). Then hi = max(x, hi·x), lo = min(x, lo·x), and record hi.',
        code: `class Solution {
public:
    int maxProduct(vector<int>& nums) {
        int best = nums[0], hi = nums[0], lo = nums[0];
        for (size_t i = 1; i < nums.size(); i++) {
            int x = nums[i];
            if (x < 0) swap(hi, lo);
            hi = max(x, hi * x);
            lo = min(x, lo * x);
            best = max(best, hi);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Track running max and min products (Kadane variant)',
    techniqueDistractors: [
      'Kadane on the running maximum only',
      'Prefix products with a hash map',
      'Sliding window that shrinks on negatives',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['if (x > 0) swap(hi, lo);', 'if (x < 0) swap(hi, best);', 'if (x == 0) swap(hi, lo);'],
      why: 'Multiplying by a negative number turns the smallest product into the largest and vice versa, so hi and lo trade places before being extended.',
    },
  },
  {
    id: 'word-break',
    num: 139,
    title: 'Word Break',
    url: 'https://leetcode.com/problems/word-break/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Decide whether a string can be split into a sequence of words from a dictionary (words may be reused). Example: s = "leetcode", dict ["leet", "code"] → true.',
    concept:
      'A boolean DP over suffixes (or prefixes): position i is breakable if some dictionary word matches at i and the position right after it is breakable.',
    intuition:
      'Trying every split recursively explores the same suffix many times, e.g. both "a"+"b" and "ab" land at the same index. Whether s[i..] can be broken depends only on i, so there are just n + 1 subproblems. Fill them from the end: dp[i] is true if some word w matches at i and dp[i + |w|] is true.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'At index i try every dictionary word that matches there and recurse past it. Different splits reach the same index again and again, so the worst case is exponential (e.g. "aaaa…b" with words "a", "aa").',
        code: `class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        return canBreak(s, 0, wordDict);
    }

private:
    bool canBreak(const string& s, int i, const vector<string>& words) {
        if (i == (int)s.size()) return true;
        for (const string& w : words)
            if (s.compare(i, w.size(), w) == 0 && canBreak(s, i + w.size(), words))
                return true;
        return false;
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache the result for each index. Each of the n indices tries m words, each compared in up to k characters (k = longest word).',
        code: `class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        vector<int> memo(s.size(), -1);
        return canBreak(s, 0, wordDict, memo);
    }

private:
    bool canBreak(const string& s, int i, const vector<string>& words, vector<int>& memo) {
        if (i == (int)s.size()) return true;
        if (memo[i] != -1) return memo[i];
        for (const string& w : words)
            if (s.compare(i, w.size(), w) == 0 && canBreak(s, i + w.size(), words, memo))
                return memo[i] = true;
        return memo[i] = false;
    }
};`,
        time: 'O(n·m·k)',
        space: 'O(n)',
      },
      {
        title: 'Bottom-up DP',
        idea: 'dp[i] = s[i..] can be broken, with dp[n] = true. For i from n - 1 down, set dp[i] if some word fits at i, matches, and lands on a true dp entry. No recursion needed.',
        code: `class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        int n = s.size();
        vector<bool> dp(n + 1, false);
        dp[n] = true;
        for (int i = n - 1; i >= 0; i--) {
            for (const string& w : wordDict) {
                if (i + (int)w.size() <= n && dp[i + w.size()] && s.compare(i, w.size(), w) == 0) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[0];
    }
};`,
        time: 'O(n·m·k)',
        space: 'O(n)',
      },
    ],
    technique: 'Boolean DP over suffix start positions',
    techniqueDistractors: [
      'Greedy longest-word-first matching',
      'Sliding window over dictionary words',
      'Two pointers matching words from both ends',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n·m·k) time, O(n²) space', 'O(n + m) time, O(n) space'],
    keyLine: {
      line: 8,
      distractors: [
        'if (i + (int)w.size() <= n && dp[i] && s.compare(i, w.size(), w) == 0) {',
        'if (i + (int)w.size() < n && dp[i + w.size()] && s.compare(i, w.size(), w) == 0) {',
        'if (i + (int)w.size() <= n && dp[i + w.size()] && s.compare(i, w.size(), w) != 0) {',
      ],
      why: 'The word must fit (ending exactly at n is allowed), the rest of the string after it must be breakable (dp[i + |w|]), and the word must actually match at i.',
    },
  },
  {
    id: 'longest-increasing-subsequence',
    num: 300,
    title: 'Longest Increasing Subsequence',
    url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: true,
    summary:
      'Return the length of the longest strictly increasing subsequence (not necessarily contiguous) of an integer array. Example: [10, 9, 2, 5, 3, 7, 101, 18] → 4 (e.g. 2, 3, 7, 18).',
    concept:
      'A classic "best ending at i" DP, improved by patience sorting: keep the smallest possible tail for each subsequence length and binary-search where each value goes.',
    intuition:
      'dp[i] = 1 + max dp[j] over earlier j with nums[j] < nums[i] is O(n²). Faster: for each length L, only the smallest tail value of an increasing subsequence of length L matters, since a smaller tail is easier to extend. Those tails are sorted, so each new value either extends the longest one or replaces the first tail ≥ it, found by binary search.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'For each element, skip it or take it if it is larger than the last taken element. This explores all 2ⁿ subsequences.',
        code: `class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        return longest(nums, 0, -1);
    }

private:
    int longest(const vector<int>& nums, int i, int prev) {
        if (i == (int)nums.size()) return 0;
        int skip = longest(nums, i + 1, prev);
        if (prev != -1 && nums[i] <= nums[prev]) return skip;
        return max(skip, 1 + longest(nums, i + 1, i));
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'DP ending at i',
        idea: 'dp[i] = length of the longest increasing subsequence ending at i = 1 + max dp[j] for j < i with nums[j] < nums[i]. Every pair (j, i) is checked, so this is quadratic.',
        code: `class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        int n = nums.size(), best = 1;
        vector<int> dp(n, 1);
        for (int i = 1; i < n; i++) {
            for (int j = 0; j < i; j++)
                if (nums[j] < nums[i]) dp[i] = max(dp[i], dp[j] + 1);
            best = max(best, dp[i]);
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Tails + binary search',
        idea: 'tails[L] is the smallest tail of any increasing subsequence of length L + 1, and it stays sorted. For each x, lower_bound finds the first tail ≥ x: replace it, or append x if there is none. The size of tails is the answer (tails itself is not necessarily a valid subsequence).',
        code: `class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) tails.push_back(x);
            else *it = x;
        }
        return tails.size();
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Patience sorting: tails array with binary search',
    techniqueDistractors: [
      'Monotonic stack of increasing values',
      'Sliding window over increasing runs',
      'Sort and take the longest distinct run',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 5,
      distractors: [
        'auto it = upper_bound(tails.begin(), tails.end(), x);',
        'auto it = find(tails.begin(), tails.end(), x);',
        'auto it = lower_bound(nums.begin(), nums.end(), x);',
      ],
      why: 'lower_bound finds the first tail ≥ x; replacing it keeps every tail as small as possible, and using ≥ (not >) keeps the subsequence strictly increasing when x repeats.',
    },
  },
  {
    id: 'partition-equal-subset-sum',
    num: 416,
    title: 'Partition Equal Subset Sum',
    url: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    difficulty: 'medium',
    pattern: 'dp-1d',
    blind75: false,
    summary:
      'Decide whether an array of positive integers can be split into two subsets with equal sums. Example: [1, 5, 11, 5] → true ([1, 5, 5] and [11]).',
    concept:
      '0/1 knapsack as subset sum: a 1-D boolean array of reachable sums, updated once per item, iterating sums downwards so each item is used at most once.',
    intuition:
      'Equal halves means some subset sums to total / 2 (so an odd total is impossible). The search over subsets only cares about (index, remaining target), which gives n·s states for s = total / 2. Better still, keep one array of which sums are reachable so far; adding item x makes t reachable if t - x was. Updating t from high to low makes each item count once.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'For each number, either put it in the target subset (subtract it) or leave it out. That is 2ⁿ subsets in the worst case.',
        code: `class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2) return false;
        return reach(nums, 0, total / 2);
    }

private:
    bool reach(const vector<int>& nums, int i, int target) {
        if (target == 0) return true;
        if (i == (int)nums.size() || target < 0) return false;
        return reach(nums, i + 1, target - nums[i]) || reach(nums, i + 1, target);
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'The result depends only on (i, target), so cache it in an n × (s + 1) table, where s = total / 2. Polynomial, but the table is large.',
        code: `class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2) return false;
        vector<vector<int>> memo(nums.size(), vector<int>(total / 2 + 1, -1));
        return reach(nums, 0, total / 2, memo);
    }

private:
    bool reach(const vector<int>& nums, int i, int target, vector<vector<int>>& memo) {
        if (target == 0) return true;
        if (i == (int)nums.size() || target < 0) return false;
        if (memo[i][target] != -1) return memo[i][target];
        return memo[i][target] = reach(nums, i + 1, target - nums[i], memo) || reach(nums, i + 1, target, memo);
    }
};`,
        time: 'O(n·s)',
        space: 'O(n·s)',
      },
      {
        title: '1-D reachable sums',
        idea: 'dp[t] = some subset of the items seen so far sums to t, starting with dp[0] = true. For each x, update t from s down to x: dp[t] |= dp[t - x]. Going downwards means dp[t - x] still reflects the state before x, so x is used at most once.',
        code: `class Solution {
public:
    bool canPartition(vector<int>& nums) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (total % 2) return false;
        int half = total / 2;
        vector<bool> dp(half + 1, false);
        dp[0] = true;
        for (int x : nums)
            for (int t = half; t >= x; t--)
                dp[t] = dp[t] || dp[t - x];
        return dp[half];
    }
};`,
        time: 'O(n·s)',
        space: 'O(s)',
      },
    ],
    technique: '0/1 knapsack over sums, iterating downwards',
    techniqueDistractors: [
      'Greedy: give each number to the lighter side',
      'Sort and use two pointers from both ends',
      'Unbounded knapsack over sums, iterating upwards',
    ],
    complexityDistractors: ['O(2ⁿ) time, O(n) space', 'O(n·s) time, O(n·s) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: [
        'for (int t = x; t <= half; t++)',
        'for (int t = half; t > x; t--)',
        'for (int t = half - 1; t >= x; t--)',
      ],
      why: 'Iterating t downwards means dp[t - x] has not yet been updated for this x, so each number is used at most once; it must cover every t from half down to x inclusive.',
    },
  },
];
