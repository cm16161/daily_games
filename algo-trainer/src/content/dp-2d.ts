import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'unique-paths',
    num: 62,
    title: 'Unique Paths',
    url: 'https://leetcode.com/problems/unique-paths/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: true,
    summary:
      'A robot starts in the top-left cell of an m × n grid and can only move right or down. Count the distinct routes to the bottom-right cell. Example: m = 3, n = 2 → 3.',
    concept:
      'The classic grid DP: the number of ways to reach a cell is the sum of the ways to reach the cells it can be entered from.',
    intuition:
      'The last move into cell (i, j) comes either from above or from the left, so paths(i, j) = paths(i - 1, j) + paths(i, j - 1), with every cell in the first row or column reachable in exactly one way. Recursion recomputes the same cells exponentially often; filling the grid row by row computes each once. Each row only reads the row above, so one row updated in place is enough.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Count paths to (m, n) as paths from the cell above plus paths from the cell to the left, stopping at the first row or column. The same cells are reached along many routes and recomputed every time, so the call tree is exponential.',
        code: `class Solution {
public:
    int uniquePaths(int m, int n) {
        if (m == 1 || n == 1) return 1;
        return uniquePaths(m - 1, n) + uniquePaths(m, n - 1);
    }
};`,
        time: 'O(2ᵐ⁺ⁿ)',
        space: 'O(m + n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'Fill an m × n table where the first row and column are 1 and every other cell is the sum of the cell above and the cell to the left. Each cell is computed once, but the full table is kept even though each row only reads the one above it.',
        code: `class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<vector<int>> dp(m, vector<int>(n, 1));
        for (int i = 1; i < m; i++)
            for (int j = 1; j < n; j++)
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
        return dp[m - 1][n - 1];
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: 'One rolling row',
        idea: 'Keep a single row. Before row[j] is updated it still holds the value from the row above, and row[j - 1] already holds the current row, so row[j] += row[j - 1] applies the recurrence in place.',
        code: `class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> row(n, 1);
        for (int i = 1; i < m; i++)
            for (int j = 1; j < n; j++)
                row[j] += row[j - 1];
        return row[n - 1];
    }
};`,
        time: 'O(m·n)',
        space: 'O(n)',
      },
    ],
    technique: 'Grid DP with one rolling row',
    techniqueDistractors: ['BFS counting shortest routes', 'Backtracking over every route', 'Greedy: prefer moving right'],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(2ᵐ⁺ⁿ) time, O(m + n) space', 'O(m + n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['row[j] = row[j - 1];', 'row[j] += row[j + 1];', 'row[j] *= row[j - 1];'],
      why: 'row[j] still holds the count from the cell above and row[j - 1] the count from the cell to the left, so adding them gives the paths into this cell.',
    },
  },
  {
    id: 'longest-common-subsequence',
    num: 1143,
    title: 'Longest Common Subsequence',
    url: 'https://leetcode.com/problems/longest-common-subsequence/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: true,
    summary:
      'Return the length of the longest sequence of characters that appears, in order but not necessarily contiguously, in both strings. Example: "abcde" and "ace" → 3 ("ace").',
    concept:
      'Two-sequence DP: a table indexed by a prefix of each string, where each cell depends on its left, upper and upper-left neighbours.',
    intuition:
      'Compare the last characters of two prefixes. If they match, they can end the common subsequence, so the answer is 1 + LCS of both prefixes without them. If not, at least one of them is unused, so take the better of dropping either one. There are only (m + 1)·(n + 1) prefix pairs, and each row of the table only needs the previous row.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Compare a[i] and b[j]: on a match take 1 + lcs(i + 1, j + 1), otherwise the max of skipping a character from either string. The mismatch case branches twice, and the same (i, j) pairs are reached over and over, so it is exponential.',
        code: `class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        return lcs(text1, text2, 0, 0);
    }

private:
    int lcs(const string& a, const string& b, int i, int j) {
        if (i == (int)a.size() || j == (int)b.size()) return 0;
        if (a[i] == b[j]) return 1 + lcs(a, b, i + 1, j + 1);
        return max(lcs(a, b, i + 1, j), lcs(a, b, i, j + 1));
    }
};`,
        time: 'O(2ᵐ⁺ⁿ)',
        space: 'O(m + n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i][j] is the LCS of the first i characters of text1 and the first j of text2. A match extends dp[i - 1][j - 1]; otherwise take the larger of dp[i - 1][j] and dp[i][j - 1]. Each cell is O(1), but the table keeps all m rows when only the previous one is read.',
        code: `class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int m = text1.size(), n = text2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1[i - 1] == text2[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        return dp[m][n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: 'Two rolling rows',
        idea: 'Keep only the previous row and the current one, swapping them after each character of text1. The recurrence is unchanged.',
        code: `class Solution {
public:
    int longestCommonSubsequence(string text1, string text2) {
        int m = text1.size(), n = text2.size();
        vector<int> prev(n + 1, 0), cur(n + 1, 0);
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (text1[i - 1] == text2[j - 1]) cur[j] = prev[j - 1] + 1;
                else cur[j] = max(prev[j], cur[j - 1]);
            }
            swap(prev, cur);
        }
        return prev[n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(n)',
      },
    ],
    technique: 'Prefix-pair DP with rolling rows',
    techniqueDistractors: [
      'Two pointers advancing on matches',
      'Hash map of character positions',
      'Sliding window over the shorter string',
    ],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(m + n) time, O(1) space', 'O(2ᵐ⁺ⁿ) time, O(m + n) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (text1[i - 1] == text2[j - 1]) cur[j] = prev[j] + 1;',
        'if (text1[i - 1] == text2[j - 1]) cur[j] = cur[j - 1] + 1;',
        'if (text1[i - 1] == text2[j - 1]) cur[j] = max(prev[j], cur[j - 1]) + 1;',
      ],
      why: 'A matching pair can only extend a subsequence that used neither character, which is the diagonal cell prev[j - 1]; the other neighbours may already have used one of them.',
    },
  },
  {
    id: 'best-time-to-buy-and-sell-stock-with-cooldown',
    num: 309,
    title: 'Best Time to Buy and Sell Stock with Cooldown',
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Given daily stock prices, make as many buy-then-sell transactions as you like (holding at most one share), but after selling you must wait one day before buying again. Return the maximum profit. Example: [1, 2, 3, 0, 2] → 3 (buy, sell, cooldown, buy, sell).',
    concept:
      'A state-machine DP: on each day you are in one of a few states (holding, just sold, resting), and each state\'s best profit is built from yesterday\'s states.',
    intuition:
      'What you may do today depends only on the day and whether you hold a share (plus whether you sold yesterday). That gives a tiny state space: hold, sold (cooldown next) and rest (free to buy). Each state\'s best profit follows from the previous day\'s three values, so three variables carried forward replace the whole table.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'From day i, if you may buy, either buy (pay the price) or skip; if you hold, either sell (gain the price and jump to day i + 2 for the cooldown) or skip. Two choices per day make it O(2ⁿ), yet the state is only (day, holding), so most calls repeat.',
        code: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        return best(prices, 0, true);
    }

private:
    int best(vector<int>& prices, int i, bool canBuy) {
        if (i >= (int)prices.size()) return 0;
        int skip = best(prices, i + 1, canBuy);
        if (canBuy) return max(skip, best(prices, i + 1, false) - prices[i]);
        return max(skip, best(prices, i + 2, true) + prices[i]);
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache best(i, canBuy) in an n × 2 table so each state is solved once. Linear time, but the cache and recursion use O(n) space, while each day only depends on the next one or two.',
        code: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        vector<array<int, 2>> memo(prices.size(), {-1, -1});
        return best(prices, 0, 1, memo);
    }

private:
    int best(vector<int>& prices, int i, int canBuy, vector<array<int, 2>>& memo) {
        if (i >= (int)prices.size()) return 0;
        int& m = memo[i][canBuy];
        if (m != -1) return m;
        int skip = best(prices, i + 1, canBuy, memo);
        if (canBuy) m = max(skip, best(prices, i + 1, 0, memo) - prices[i]);
        else m = max(skip, best(prices, i + 2, 1, memo) + prices[i]);
        return m;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Three-state machine',
        idea: 'Walk forward keeping hold (best profit while holding), sold (just sold today) and rest (not holding, free to buy). Selling comes from yesterday\'s hold, buying only from yesterday\'s rest, and rest absorbs yesterday\'s sold, which is exactly the one-day cooldown.',
        code: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int hold = -prices[0], sold = 0, rest = 0;
        for (int p : prices) {
            int prevSold = sold;
            sold = hold + p;
            hold = max(hold, rest - p);
            rest = max(rest, prevSold);
        }
        return max(sold, rest);
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'State-machine DP over hold / sold / rest',
    techniqueDistractors: [
      'Greedy: sum every upward price step',
      'Monotonic stack of local minima',
      'Kadane on day-to-day price differences',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(n) space', 'O(2ⁿ) time, O(n) space'],
    keyLine: {
      line: 7,
      distractors: ['hold = max(hold, sold - p);', 'hold = max(hold, prevSold - p);', 'hold = max(rest, hold - p);'],
      why: 'You may only buy from the rest state: yesterday\'s sold state is still cooling down, which is what enforces the one-day wait.',
    },
  },
  {
    id: 'coin-change-ii',
    num: 518,
    title: 'Coin Change II',
    url: 'https://leetcode.com/problems/coin-change-ii/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Given coin denominations (unlimited supply of each) and an amount, count the distinct combinations of coins that sum to the amount, where order does not matter. Example: amount = 5, coins = [1, 2, 5] → 4.',
    concept:
      'Unbounded knapsack counting: process coins one at a time so each combination is counted once, in a single canonical order.',
    intuition:
      'Counting sequences would treat 1+2 and 2+1 as different. To count combinations, decide coin by coin: ways(i, a) = ways using later coins only + ways using coin i at least once (stay on coin i with a - coin). Iterating coins in the outer loop and amounts upward in the inner loop of a 1-D array applies exactly this, because dp[a - c] already includes any number of coin c.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'count(i, rem): either use coin i again (stay on i with rem - coins[i]) or move on to coin i + 1. Fixing the coin order prevents counting permutations, but the overlapping (i, rem) states make it exponential.',
        code: `class Solution {
public:
    int change(int amount, vector<int>& coins) {
        return count(coins, 0, amount);
    }

private:
    int count(vector<int>& coins, int i, int rem) {
        if (rem == 0) return 1;
        if (rem < 0 || i == (int)coins.size()) return 0;
        return count(coins, i, rem - coins[i]) + count(coins, i + 1, rem);
    }
};`,
        time: 'O(2ⁿ⁺ᵃ)',
        space: 'O(n + a)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i][a] is the number of ways to make a with the first i coins: the ways without coin i plus dp[i][a - coin], which already allows any number of that coin. O(n·a) cells, but only the previous row and the current one are ever read.',
        code: `class Solution {
public:
    int change(int amount, vector<int>& coins) {
        int n = coins.size();
        // Intermediate counts can overflow int; unsigned wraps safely and the final answer fits.
        vector<vector<unsigned>> dp(n + 1, vector<unsigned>(amount + 1, 0));
        dp[0][0] = 1;
        for (int i = 1; i <= n; i++) {
            for (int a = 0; a <= amount; a++) {
                dp[i][a] = dp[i - 1][a];
                if (a >= coins[i - 1]) dp[i][a] += dp[i][a - coins[i - 1]];
            }
        }
        return dp[n][amount];
    }
};`,
        time: 'O(n·a)',
        space: 'O(n·a)',
      },
      {
        title: '1-D table, coins outer',
        idea: 'Collapse to one array: for each coin, sweep amounts upwards adding dp[a - c] into dp[a]. Because coins are the outer loop, each combination is built in coin order and counted once; sweeping upward lets the same coin be reused.',
        code: `class Solution {
public:
    int change(int amount, vector<int>& coins) {
        // Intermediate counts can overflow int; unsigned wraps safely and the final answer fits.
        vector<unsigned> dp(amount + 1, 0);
        dp[0] = 1;
        for (int c : coins)
            for (int a = c; a <= amount; a++)
                dp[a] += dp[a - c];
        return dp[amount];
    }
};`,
        time: 'O(n·a)',
        space: 'O(a)',
      },
    ],
    technique: 'Unbounded knapsack count with coins in the outer loop',
    techniqueDistractors: [
      'Amounts in the outer loop, coins inner',
      'Greedy: take the largest coin first',
      'BFS over remaining amounts',
    ],
    complexityDistractors: ['O(n·a) time, O(n·a) space', 'O(a²) time, O(a) space', 'O(2ⁿ⁺ᵃ) time, O(n + a) space'],
    keyLine: {
      line: 8,
      distractors: ['dp[a] += dp[a - 1];', 'dp[a] = dp[a - c];', 'dp[a] += dp[a - c] + 1;'],
      why: 'Every combination for a that uses coin c is a combination for a - c plus one more c; adding those to the ways already found without c counts each combination once.',
    },
  },
  {
    id: 'target-sum',
    num: 494,
    title: 'Target Sum',
    url: 'https://leetcode.com/problems/target-sum/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Put a + or - sign in front of every number in the array and count how many sign choices make the expression equal the target. Example: [1, 1, 1, 1, 1], target = 3 → 5.',
    concept:
      'Reducing a signed-sum count to a subset-sum count, then solving it with a 0/1 knapsack DP.',
    intuition:
      'Call the numbers with + the set P and the rest N. Then P - N = target and P + N = total, so P = (total + target) / 2. Every valid sign choice is just a subset summing to that value, and counting subsets with a given sum is a 0/1 knapsack, which a 1-D array swept downwards solves.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Try both signs for every number and count the assignments that end at the target. That is 2ⁿ leaves, and many prefixes reach the same running sum.',
        code: `class Solution {
public:
    int findTargetSumWays(vector<int>& nums, int target) {
        return ways(nums, 0, 0, target);
    }

private:
    int ways(vector<int>& nums, int i, int sum, int target) {
        if (i == (int)nums.size()) return sum == target ? 1 : 0;
        return ways(nums, i + 1, sum + nums[i], target) + ways(nums, i + 1, sum - nums[i], target);
    }
};`,
        time: 'O(2ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation on (index, sum)',
        idea: 'The running sum lies in [-total, total], so cache each (i, sum) with an offset of total. Each state is solved once, giving O(n·total), but the table and the doubled sum range are larger than needed once the problem is seen as subset sum.',
        code: `class Solution {
public:
    int findTargetSumWays(vector<int>& nums, int target) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        vector<vector<int>> memo(nums.size(), vector<int>(2 * total + 1, -1));
        return ways(nums, 0, 0, target, total, memo);
    }

private:
    int ways(vector<int>& nums, int i, int sum, int target, int total, vector<vector<int>>& memo) {
        if (i == (int)nums.size()) return sum == target ? 1 : 0;
        int& m = memo[i][sum + total];
        if (m != -1) return m;
        m = ways(nums, i + 1, sum + nums[i], target, total, memo) +
            ways(nums, i + 1, sum - nums[i], target, total, memo);
        return m;
    }
};`,
        time: 'O(n·total)',
        space: 'O(n·total)',
      },
      {
        title: 'Subset-sum knapsack',
        idea: 'Compute want = (total + target) / 2, returning 0 if that is impossible (odd, or |target| > total). Then count subsets summing to want with dp[s] += dp[s - x], sweeping s downwards so each number is used at most once.',
        code: `class Solution {
public:
    int findTargetSumWays(vector<int>& nums, int target) {
        int total = accumulate(nums.begin(), nums.end(), 0);
        if (abs(target) > total || (total + target) % 2 != 0) return 0;
        int want = (total + target) / 2;
        vector<int> dp(want + 1, 0);
        dp[0] = 1;
        for (int x : nums)
            for (int s = want; s >= x; s--)
                dp[s] += dp[s - x];
        return dp[want];
    }
};`,
        time: 'O(n·total)',
        space: 'O(total)',
      },
    ],
    technique: 'Reduce to subset sum, then 0/1 knapsack count',
    techniqueDistractors: [
      'Unbounded knapsack over the target',
      'Meet in the middle with sorted halves',
      'Greedy signs from the largest number',
    ],
    complexityDistractors: ['O(n·total) time, O(n·total) space', 'O(2ⁿ) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: [
        'for (int s = x; s <= want; s++)',
        'for (int s = want; s > x; s--)',
        'for (int s = want - 1; s >= x; s--)',
      ],
      why: 'Sweeping down from want means dp[s - x] still holds the count from before this number, so each number is used at most once; it must reach s = x to include subsets where x is first.',
    },
  },
  {
    id: 'interleaving-string',
    num: 97,
    title: 'Interleaving String',
    url: 'https://leetcode.com/problems/interleaving-string/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Decide whether s3 can be formed by merging s1 and s2, keeping the characters of each in their original order. Example: s1 = "aabcc", s2 = "dbbca", s3 = "aadbbcbcac" → true.',
    concept:
      'Two-pointer DP: the state is how many characters of each string have been used, and the position in s3 follows from those.',
    intuition:
      'After using i characters of s1 and j of s2, the next character of s3 is s3[i + j], and it must come from s1[i] or s2[j]. Greedy choice fails when both match, so try both, but there are only (m + 1)·(n + 1) states. In a table, dp[i][j] depends on the cell above and the cell to the left, so a single row suffices.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'From (i, j), take s3[i + j] from s1 if s1[i] matches, or from s2 if s2[j] matches, and recurse. When both match it branches, and the same (i, j) can be reached along many paths, so the worst case is exponential.',
        code: `class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        if (s1.size() + s2.size() != s3.size()) return false;
        return dfs(s1, s2, s3, 0, 0);
    }

private:
    bool dfs(const string& s1, const string& s2, const string& s3, int i, int j) {
        if (i == (int)s1.size() && j == (int)s2.size()) return true;
        int k = i + j;
        if (i < (int)s1.size() && s1[i] == s3[k] && dfs(s1, s2, s3, i + 1, j)) return true;
        return j < (int)s2.size() && s2[j] == s3[k] && dfs(s1, s2, s3, i, j + 1);
    }
};`,
        time: 'O(2ᵐ⁺ⁿ)',
        space: 'O(m + n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache the answer for each (i, j) so every state is explored once, giving O(m·n). The table works, but filled bottom-up each row only depends on the previous row and the current one.',
        code: `class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        if (s1.size() + s2.size() != s3.size()) return false;
        vector<vector<int>> memo(s1.size() + 1, vector<int>(s2.size() + 1, -1));
        return dfs(s1, s2, s3, 0, 0, memo);
    }

private:
    bool dfs(const string& s1, const string& s2, const string& s3, int i, int j, vector<vector<int>>& memo) {
        if (i == (int)s1.size() && j == (int)s2.size()) return true;
        int& m = memo[i][j];
        if (m != -1) return m;
        int k = i + j;
        m = (i < (int)s1.size() && s1[i] == s3[k] && dfs(s1, s2, s3, i + 1, j, memo)) ||
            (j < (int)s2.size() && s2[j] == s3[k] && dfs(s1, s2, s3, i, j + 1, memo));
        return m;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: '1-D DP row',
        idea: 'dp[j] means "the first i characters of s1 and first j of s2 can form the first i + j of s3". Before updating, dp[j] holds the row above (last character taken from s1) and dp[j - 1] the current row (last character taken from s2).',
        code: `class Solution {
public:
    bool isInterleave(string s1, string s2, string s3) {
        int m = s1.size(), n = s2.size();
        if (m + n != (int)s3.size()) return false;
        vector<bool> dp(n + 1, false);
        dp[0] = true;
        for (int i = 0; i <= m; i++) {
            for (int j = 0; j <= n; j++) {
                if (i == 0 && j == 0) continue;
                bool fromS1 = i > 0 && dp[j] && s1[i - 1] == s3[i + j - 1];
                bool fromS2 = j > 0 && dp[j - 1] && s2[j - 1] == s3[i + j - 1];
                dp[j] = fromS1 || fromS2;
            }
        }
        return dp[n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(n)',
      },
    ],
    technique: 'DP over characters used from each string',
    techniqueDistractors: [
      'Greedy two pointers, preferring s1 on ties',
      'Longest common subsequence with s3',
      'Character counting with a hash map',
    ],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(m + n) time, O(1) space', 'O(2ᵐ⁺ⁿ) time, O(m + n) space'],
    keyLine: {
      line: 11,
      distractors: [
        'bool fromS2 = j > 0 && dp[j] && s2[j - 1] == s3[i + j - 1];',
        'bool fromS2 = j > 0 && dp[j - 1] && s2[j - 1] == s3[i + j];',
        'bool fromS2 = j > 0 && dp[j - 1] && s2[j] == s3[i + j - 1];',
      ],
      why: 'Taking the last character from s2 means the state before had j - 1 characters of s2, already computed in this row as dp[j - 1], and s2[j - 1] must equal s3[i + j - 1].',
    },
  },
  {
    id: 'longest-increasing-path-in-a-matrix',
    num: 329,
    title: 'Longest Increasing Path in a Matrix',
    url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/',
    difficulty: 'hard',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'In an integer grid, find the length of the longest path that moves up, down, left or right and is strictly increasing at every step. Example: [[9,9,4],[6,6,8],[2,1,1]] → 4 (1 → 2 → 6 → 9).',
    concept:
      'DFS with memoisation on a DAG: strictly increasing edges can never form a cycle, so the longest path from each cell is a well-defined subproblem.',
    intuition:
      'Because every step must go strictly uphill, you can never return to a cell, so the "move to a bigger neighbour" graph is acyclic. The longest path starting at a cell is 1 plus the longest path from its best bigger neighbour, and that value is the same no matter how you reached the cell. Cache it, and each cell is solved exactly once.',
    solutions: [
      {
        title: 'Plain DFS from every cell',
        idea: 'From each cell, DFS into every strictly larger neighbour and take the longest result. Correct, but the same cell\'s longest path is recomputed every time any path passes through it, which is exponential in the worst case.',
        code: `class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {
        int best = 0;
        for (int r = 0; r < (int)matrix.size(); r++)
            for (int c = 0; c < (int)matrix[0].size(); c++)
                best = max(best, dfs(matrix, r, c));
        return best;
    }

private:
    int dfs(vector<vector<int>>& matrix, int r, int c) {
        static const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= (int)matrix.size() || nc >= (int)matrix[0].size()) continue;
            if (matrix[nr][nc] <= matrix[r][c]) continue;
            best = max(best, 1 + dfs(matrix, nr, nc));
        }
        return best;
    }
};`,
        time: 'O(m·n·4ᵐⁿ)',
        space: 'O(m·n)',
      },
      {
        title: 'DFS with memoisation',
        idea: 'Store the longest path starting at each cell the first time it is computed. Since paths only go uphill there are no cycles, so the cached value never depends on how the cell was reached. Every cell and edge is processed once.',
        code: `class Solution {
public:
    int longestIncreasingPath(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size(), best = 0;
        vector<vector<int>> memo(m, vector<int>(n, 0));
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                best = max(best, dfs(matrix, r, c, memo));
        return best;
    }

private:
    int dfs(vector<vector<int>>& matrix, int r, int c, vector<vector<int>>& memo) {
        if (memo[r][c]) return memo[r][c];
        static const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= (int)matrix.size() || nc >= (int)matrix[0].size()) continue;
            if (matrix[nr][nc] <= matrix[r][c]) continue;
            best = max(best, 1 + dfs(matrix, nr, nc, memo));
        }
        return memo[r][c] = best;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'Memoised DFS on the implicit increasing DAG',
    techniqueDistractors: [
      'BFS from the global minimum cell',
      'Dijkstra with negated cell values',
      'Row-by-row DP, top to bottom',
    ],
    complexityDistractors: ['O(m·n·log(m·n)) time, O(m·n) space', 'O(m²·n²) time, O(m·n) space', 'O(m·n) time, O(1) space'],
    keyLine: {
      line: 13,
      distractors: [
        'if (memo[r][c] == 0) return memo[r][c];',
        'if (memo[r][c]) return memo[r][c] + 1;',
        'if (memo[r][c]) return 1;',
      ],
      why: 'Every real answer is at least 1, so a non-zero entry means this cell was already solved and its longest path can be reused as is; that is what makes the DFS linear.',
    },
  },
  {
    id: 'distinct-subsequences',
    num: 115,
    title: 'Distinct Subsequences',
    url: 'https://leetcode.com/problems/distinct-subsequences/',
    difficulty: 'hard',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Count the number of ways to delete characters from s so that what remains equals t (different sets of kept positions count separately). Example: s = "rabbbit", t = "rabbit" → 3.',
    concept:
      'Counting DP over two prefixes: each character of s either is skipped or, if it matches, is used for the next character of t.',
    intuition:
      'Let ways(i, j) count ways to form the first j characters of t from the first i of s. Character s[i - 1] can always be skipped, giving ways(i - 1, j); if it equals t[j - 1] it can also be matched, adding ways(i - 1, j - 1). Each row only reads the row before, and sweeping j downwards lets one array play both roles.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'count(i, j): skip s[i], and if s[i] == t[j] also try matching it. Every position branches, and the same (i, j) states recur, so it is exponential.',
        code: `class Solution {
public:
    int numDistinct(string s, string t) {
        return count(s, t, 0, 0);
    }

private:
    int count(const string& s, const string& t, int i, int j) {
        if (j == (int)t.size()) return 1;
        if (i == (int)s.size()) return 0;
        int ways = count(s, t, i + 1, j);
        if (s[i] == t[j]) ways += count(s, t, i + 1, j + 1);
        return ways;
    }
};`,
        time: 'O(2ᵐ)',
        space: 'O(m)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i][j] is the count for the first i characters of s and the first j of t, with dp[i][0] = 1 (the empty target). Fill it with the skip/match recurrence in O(m·n). Only the previous row is read, so the rest of the table is wasted.',
        code: `class Solution {
public:
    int numDistinct(string s, string t) {
        int m = s.size(), n = t.size();
        // Intermediate counts can overflow int; unsigned wraps safely and the final answer fits.
        vector<vector<unsigned>> dp(m + 1, vector<unsigned>(n + 1, 0));
        for (int i = 0; i <= m; i++) dp[i][0] = 1;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                dp[i][j] = dp[i - 1][j];
                if (s[i - 1] == t[j - 1]) dp[i][j] += dp[i - 1][j - 1];
            }
        }
        return dp[m][n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: '1-D array, j descending',
        idea: 'Keep one array over t. For each character of s, sweep j from n down to 1 and add dp[j - 1] into dp[j] on a match; going downwards means dp[j - 1] still holds the previous row\'s value.',
        code: `class Solution {
public:
    int numDistinct(string s, string t) {
        int n = t.size();
        // Intermediate counts can overflow int; unsigned wraps safely and the final answer fits.
        vector<unsigned> dp(n + 1, 0);
        dp[0] = 1;
        for (char c : s)
            for (int j = n; j >= 1; j--)
                if (t[j - 1] == c) dp[j] += dp[j - 1];
        return dp[n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(n)',
      },
    ],
    technique: 'Skip-or-match counting DP over prefixes',
    techniqueDistractors: [
      'Two pointers greedily matching t in s',
      'Sliding window with a character count',
      'Longest common subsequence length',
    ],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(m + n) time, O(1) space', 'O(2ᵐ) time, O(m) space'],
    keyLine: {
      line: 9,
      distractors: [
        'if (t[j - 1] == c) dp[j] = dp[j - 1];',
        'if (t[j] == c) dp[j] += dp[j - 1];',
        'if (t[j - 1] == c) dp[j] += dp[j];',
      ],
      why: 'Skipping c keeps the old dp[j]; using c to match t[j - 1] adds every way of forming the shorter prefix, dp[j - 1], which is still the previous row\'s value thanks to the descending loop.',
    },
  },
  {
    id: 'edit-distance',
    num: 72,
    title: 'Edit Distance',
    url: 'https://leetcode.com/problems/edit-distance/',
    difficulty: 'medium',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Return the fewest single-character insertions, deletions or replacements needed to turn word1 into word2. Example: "horse" → "ros" takes 3 (replace h with r, delete r, delete e).',
    concept:
      'Levenshtein distance: a prefix-pair DP where each cell takes the cheapest of the three edit operations applied to a neighbouring cell.',
    intuition:
      'Look at the last characters of two prefixes. If they match, no edit is needed and the cost is that of the shorter prefixes. Otherwise the last operation was a replace (diagonal), a delete from word1 (above) or an insert (left), so take 1 + the minimum of those. Each row only needs the previous row plus the old diagonal value, so one array and one saved variable suffice.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Compare word1[i] and word2[j]: on a match move both forward, otherwise try insert, delete and replace and take 1 + the minimum. Three-way branching over overlapping (i, j) states makes it exponential.',
        code: `class Solution {
public:
    int minDistance(string word1, string word2) {
        return dist(word1, word2, 0, 0);
    }

private:
    int dist(const string& a, const string& b, int i, int j) {
        if (i == (int)a.size()) return b.size() - j;
        if (j == (int)b.size()) return a.size() - i;
        if (a[i] == b[j]) return dist(a, b, i + 1, j + 1);
        return 1 + min({dist(a, b, i + 1, j), dist(a, b, i, j + 1), dist(a, b, i + 1, j + 1)});
    }
};`,
        time: 'O(3ᵐ⁺ⁿ)',
        space: 'O(m + n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i][j] is the distance between the first i characters of word1 and the first j of word2; the first row and column are j and i (all inserts or all deletes). Each cell takes the diagonal on a match, else 1 + min of diagonal, above and left. The table is O(m·n), though only one previous row is read.',
        code: `class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1));
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (word1[i - 1] == word2[j - 1]) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + min({dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]});
            }
        }
        return dp[m][n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: 'One row + saved diagonal',
        idea: 'Keep a single row. Before overwriting dp[j], save it as up (the cell above); the diagonal is the value of dp[j - 1] before it was overwritten, carried in diag.',
        code: `class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<int> dp(n + 1);
        iota(dp.begin(), dp.end(), 0);
        for (int i = 1; i <= m; i++) {
            int diag = dp[0];
            dp[0] = i;
            for (int j = 1; j <= n; j++) {
                int up = dp[j];
                if (word1[i - 1] == word2[j - 1]) dp[j] = diag;
                else dp[j] = 1 + min({diag, up, dp[j - 1]});
                diag = up;
            }
        }
        return dp[n];
    }
};`,
        time: 'O(m·n)',
        space: 'O(n)',
      },
    ],
    technique: 'Levenshtein DP with one rolling row',
    techniqueDistractors: [
      'Longest common subsequence, then subtract',
      'BFS over single-edit transformations',
      'Greedy two pointers skipping mismatches',
    ],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(3ᵐ⁺ⁿ) time, O(m + n) space', 'O(m + n) time, O(1) space'],
    keyLine: {
      line: 12,
      distractors: [
        'else dp[j] = min({diag, up, dp[j - 1]});',
        'else dp[j] = 1 + min(up, dp[j - 1]);',
        'else dp[j] = 1 + max({diag, up, dp[j - 1]});',
      ],
      why: 'On a mismatch one edit is needed: replace (from the diagonal), delete (from above) or insert (from the left), and we take the cheapest of the three plus that one edit.',
    },
  },
  {
    id: 'burst-balloons',
    num: 312,
    title: 'Burst Balloons',
    url: 'https://leetcode.com/problems/burst-balloons/',
    difficulty: 'hard',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Bursting balloon i earns left × nums[i] × right, where left and right are its current neighbours (1 beyond either end). Burst them all in the best order and return the maximum coins. Example: [3, 1, 5, 8] → 167.',
    concept:
      'Interval DP choosing the LAST element of each interval, which keeps the two sides independent.',
    intuition:
      'Choosing which balloon to burst first is messy because its neighbours change afterwards and the two sides interact. Instead pick the balloon k burst last inside an open interval (l, r): at that moment its neighbours are exactly l and r, and the balloons on each side of k were burst independently. So dp[l][r] = max over k of dp[l][k] + a[l]·a[k]·a[r] + dp[k][r], filled by increasing interval length.',
    solutions: [
      {
        title: 'Try every order',
        idea: 'Recursively pick any balloon to burst next, add its coins, remove it and recurse on the rest. This explores every order, O(n·n!), and the same remaining set is reached many times. Thinking about the last balloon instead of the first makes subproblems independent intervals.',
        code: `class Solution {
public:
    int maxCoins(vector<int>& nums) {
        if (nums.empty()) return 0;
        int best = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            int left = i > 0 ? nums[i - 1] : 1;
            int right = i + 1 < (int)nums.size() ? nums[i + 1] : 1;
            vector<int> rest(nums);
            rest.erase(rest.begin() + i);
            best = max(best, left * nums[i] * right + maxCoins(rest));
        }
        return best;
    }
};`,
        time: 'O(n·n!)',
        space: 'O(n²)',
      },
      {
        title: 'Interval DP on the last burst',
        idea: 'Pad the array with 1 at both ends. dp[l][r] is the best score for bursting everything strictly between l and r. For each length, try every k in (l, r) as the last balloon: it earns a[l]·a[k]·a[r] plus the two independent sides.',
        code: `class Solution {
public:
    int maxCoins(vector<int>& nums) {
        vector<int> a(1, 1);
        a.insert(a.end(), nums.begin(), nums.end());
        a.push_back(1);
        int n = a.size();
        vector<vector<int>> dp(n, vector<int>(n, 0));
        for (int len = 2; len < n; len++) {
            for (int l = 0; l + len < n; l++) {
                int r = l + len;
                for (int k = l + 1; k < r; k++)
                    dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k][r]);
            }
        }
        return dp[0][n - 1];
    }
};`,
        time: 'O(n³)',
        space: 'O(n²)',
      },
    ],
    technique: 'Interval DP choosing the last balloon burst',
    techniqueDistractors: [
      'Greedy: burst the smallest balloon first',
      'Interval DP choosing the first balloon burst',
      'Max-heap of balloon neighbour products',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n·n!) time, O(n²) space', 'O(n³) time, O(n) space'],
    keyLine: {
      line: 12,
      distractors: [
        'dp[l][r] = max(dp[l][r], dp[l][k] + a[k - 1] * a[k] * a[k + 1] + dp[k][r]);',
        'dp[l][r] = max(dp[l][r], dp[l][k] + a[l] * a[k] * a[r] + dp[k + 1][r]);',
        'dp[l][r] = max(dp[l][r], dp[l][k] * a[l] * a[k] * a[r] * dp[k][r]);',
      ],
      why: 'If k is the last balloon in (l, r), everything else there is already gone, so its neighbours are a[l] and a[r]; the sides (l, k) and (k, r) are independent subproblems.',
    },
  },
  {
    id: 'regular-expression-matching',
    num: 10,
    title: 'Regular Expression Matching',
    url: 'https://leetcode.com/problems/regular-expression-matching/',
    difficulty: 'hard',
    pattern: 'dp-2d',
    blind75: false,
    summary:
      'Implement full-string matching for patterns where "." matches any single character and "x*" matches zero or more copies of the preceding element x. Example: s = "aab", p = "c*a*b" → true; s = "ab", p = ".*c" → false.',
    concept:
      'Matching DP over (position in s, position in p), where a starred element branches into "use it zero times" or "use it once more".',
    intuition:
      'The only hard part is "x*". At such a pattern position you can skip the pair entirely (zero copies, move j by 2), or, if x matches s[i], consume one character and stay on the same pattern position. The result for (i, j) depends only on (i, j + 2), (i + 1, j) and (i + 1, j + 1), so a table filled from the ends removes the repeated work.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Check whether the first characters match. If the next pattern character is "*", either skip the starred pair or, on a match, consume one character of s and keep the pattern. Otherwise require a match and advance both. Stars cause heavy re-exploration of the same (i, j) states, so the worst case is exponential.',
        code: `class Solution {
public:
    bool isMatch(string s, string p) {
        return match(s, p, 0, 0);
    }

private:
    bool match(const string& s, const string& p, int i, int j) {
        if (j == (int)p.size()) return i == (int)s.size();
        bool first = i < (int)s.size() && (p[j] == s[i] || p[j] == '.');
        if (j + 1 < (int)p.size() && p[j + 1] == '*')
            return match(s, p, i, j + 2) || (first && match(s, p, i + 1, j));
        return first && match(s, p, i + 1, j + 1);
    }
};`,
        time: 'O(2ᵐ⁺ⁿ)',
        space: 'O(m + n)',
      },
      {
        title: 'Bottom-up table',
        idea: 'dp[i][j] says whether s from i matches p from j. Start with dp[m][n] = true and fill i from m down to 0 and j from n - 1 down to 0 with the same rules, so every cell it reads is already known. Note i runs to m itself, since "x*" can match an empty remainder.',
        code: `class Solution {
public:
    bool isMatch(string s, string p) {
        int m = s.size(), n = p.size();
        vector<vector<bool>> dp(m + 1, vector<bool>(n + 1, false));
        dp[m][n] = true;
        for (int i = m; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                bool first = i < m && (p[j] == s[i] || p[j] == '.');
                if (j + 1 < n && p[j + 1] == '*')
                    dp[i][j] = dp[i][j + 2] || (first && dp[i + 1][j]);
                else
                    dp[i][j] = first && dp[i + 1][j + 1];
            }
        }
        return dp[0][0];
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'DP on (string index, pattern index) with star branching',
    techniqueDistractors: [
      'Greedy matching with backtracking on failure',
      'Two pointers remembering the last star',
      'Build a trie of pattern expansions',
    ],
    complexityDistractors: ['O(m + n) time, O(1) space', 'O(2ᵐ⁺ⁿ) time, O(m + n) space', 'O(m·n²) time, O(m·n) space'],
    keyLine: {
      line: 10,
      distractors: [
        'dp[i][j] = dp[i][j + 2] && (first || dp[i + 1][j]);',
        'dp[i][j] = dp[i][j + 2] || (first && dp[i + 1][j + 2]);',
        'dp[i][j] = dp[i][j + 1] || (first && dp[i + 1][j]);',
      ],
      why: '"x*" either matches nothing (skip both pattern characters, j + 2) or, when x matches s[i], eats one character while staying on the same starred element so it can match again.',
    },
  },
];
