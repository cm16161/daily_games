import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'maximum-subarray',
    num: 53,
    title: 'Maximum Subarray',
    url: 'https://leetcode.com/problems/maximum-subarray/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: true,
    summary:
      'Given an integer array, find the largest sum of any non-empty contiguous run of elements. Example: [-2, 1, -3, 4, -1, 2, 1, -5, 4] → 6 (the run [4, -1, 2, 1]).',
    concept:
      "Kadane's algorithm: the best subarray ending at position i either extends the best one ending at i - 1 or starts fresh at i.",
    intuition:
      'A prefix with a negative sum can only drag down anything that follows it, so it should be thrown away. Scanning left to right, keep the best sum of a run ending here: add the current element to it, but if the running sum would be worse than the element alone, restart from the element. The answer is the largest of those running sums.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Fix every start i and extend the end j one step at a time, keeping a running sum so each subarray costs O(1). Still quadratic, because every start rescans everything after it.',
        code: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int n = nums.size(), best = INT_MIN;
        for (int i = 0; i < n; i++) {
            int sum = 0;
            for (int j = i; j < n; j++) {
                sum += nums[j];
                best = max(best, sum);
            }
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Divide and conquer',
        idea: 'The best subarray lies entirely in the left half, entirely in the right half, or crosses the middle. The crossing case is the best suffix of the left half plus the best prefix of the right half, found in linear time. That gives O(n log n), but the crossing sums are recomputed at every level when a single pass could carry the information forward.',
        code: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        return best(nums, 0, nums.size() - 1);
    }

private:
    int best(vector<int>& nums, int lo, int hi) {
        if (lo == hi) return nums[lo];
        int mid = lo + (hi - lo) / 2;
        int leftSum = INT_MIN, sum = 0;
        for (int i = mid; i >= lo; i--) {
            sum += nums[i];
            leftSum = max(leftSum, sum);
        }
        int rightSum = INT_MIN;
        sum = 0;
        for (int i = mid + 1; i <= hi; i++) {
            sum += nums[i];
            rightSum = max(rightSum, sum);
        }
        return max({best(nums, lo, mid), best(nums, mid + 1, hi), leftSum + rightSum});
    }
};`,
        time: 'O(n log n)',
        space: 'O(log n)',
      },
      {
        title: "Kadane's algorithm",
        idea: 'Keep cur, the best sum of a subarray ending at the current element: either extend the previous run or start again here, whichever is larger. Track the largest cur seen.',
        code: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int best = nums[0], cur = 0;
        for (int x : nums) {
            cur = max(cur + x, x);
            best = max(best, cur);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: "Kadane's running best-ending-here sum",
    techniqueDistractors: [
      'Sliding window that shrinks on negatives',
      'Prefix sums with a hash map of targets',
      'Two pointers moving in from both ends',
    ],
    complexityDistractors: ['O(n log n) time, O(log n) space', 'O(n²) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 5,
      distractors: ['cur = max(cur + x, 0);', 'cur = max(cur, cur + x);', 'cur = max(best + x, x);'],
      why: 'The best run ending at x either extends the best run ending just before it or starts fresh at x; a negative running sum is never worth keeping.',
    },
  },
  {
    id: 'jump-game',
    num: 55,
    title: 'Jump Game',
    url: 'https://leetcode.com/problems/jump-game/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: true,
    summary:
      'You start at index 0 of an array where each value is the maximum jump length from that position. Decide whether you can reach the last index. Example: [2, 3, 1, 1, 4] → true; [3, 2, 1, 0, 4] → false.',
    concept:
      'Greedy reachability: rather than tracking which positions are reachable, track only the farthest position reachable so far.',
    intuition:
      'If index j is reachable, every index before j is reachable too, so the reachable set is always a prefix [0, reach]. Scan left to right: if the current index is beyond reach you are stuck; otherwise it may push reach further. No need to remember how you got anywhere.',
    solutions: [
      {
        title: 'Bottom-up DP',
        idea: 'Mark the last index good, then walk backwards: index i is good if any index it can jump to is good. Correct, but each index may check up to n targets, so it is quadratic. Since reachable positions always form a prefix, a single number can replace the whole table.',
        code: `class Solution {
public:
    bool canJump(vector<int>& nums) {
        int n = nums.size();
        vector<bool> good(n, false);
        good[n - 1] = true;
        for (int i = n - 2; i >= 0; i--) {
            for (int j = i + 1; j <= min(n - 1, i + nums[i]); j++) {
                if (good[j]) {
                    good[i] = true;
                    break;
                }
            }
        }
        return good[0];
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Greedy farthest reach',
        idea: 'Track reach, the farthest index reachable so far. For each index i: if i > reach it can never be reached, so fail; otherwise extend reach with i + nums[i]. Reaching the end of the loop means the last index is reachable.',
        code: `class Solution {
public:
    bool canJump(vector<int>& nums) {
        int reach = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            if (i > reach) return false;
            reach = max(reach, i + nums[i]);
        }
        return true;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy scan tracking the farthest reachable index',
    techniqueDistractors: [
      'BFS over indices with a visited set',
      'Backtracking over every jump length',
      'Monotonic stack of reachable indices',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['reach = i + nums[i];', 'reach = max(reach, nums[i]);', 'reach = max(reach, i + nums[i] - 1);'],
      why: 'From index i you can land anywhere up to i + nums[i], and reach must never shrink because earlier positions may already reach further.',
    },
  },
  {
    id: 'jump-game-ii',
    num: 45,
    title: 'Jump Game II',
    url: 'https://leetcode.com/problems/jump-game-ii/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'Each value in the array is the maximum jump length from that index, and the last index is guaranteed reachable from index 0. Return the minimum number of jumps needed. Example: [2, 3, 1, 1, 4] → 2 (0 → 1 → 4).',
    concept:
      'Implicit BFS on a line: the indices reachable in exactly k jumps form a contiguous window, so levels can be tracked with two boundaries instead of a queue.',
    intuition:
      'Think of BFS where level k is every index reachable with k jumps. Those indices form a contiguous range, and the next level ends at the farthest point any of them can jump to. Sweep left to right tracking the end of the current level and the farthest reach seen; each time you pass the end of a level you must take one more jump.',
    solutions: [
      {
        title: 'DP over jumps',
        idea: 'dp[j] is the fewest jumps to reach j. From each i, relax every index it can reach with dp[i] + 1. Correct, but each index can relax up to n others, giving O(n²). The relaxations from a whole level all produce the same value, so only the level boundaries matter.',
        code: `class Solution {
public:
    int jump(vector<int>& nums) {
        int n = nums.size();
        vector<int> dp(n, INT_MAX);
        dp[0] = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j <= min(n - 1, i + nums[i]); j++)
                dp[j] = min(dp[j], dp[i] + 1);
        return dp[n - 1];
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Greedy BFS levels',
        idea: 'Keep end, the last index of the current level, and farthest, the farthest index any index of this level can reach. When i reaches end, the level is exhausted: take a jump and make farthest the new end. Stop before the last index, since no jump is needed from there.',
        code: `class Solution {
public:
    int jump(vector<int>& nums) {
        int jumps = 0, end = 0, farthest = 0;
        for (int i = 0; i + 1 < (int)nums.size(); i++) {
            farthest = max(farthest, i + nums[i]);
            if (i == end) {
                jumps++;
                end = farthest;
            }
        }
        return jumps;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Implicit BFS with level boundaries (greedy)',
    techniqueDistractors: [
      'Dijkstra with a min-heap of jump counts',
      'Always jump to the largest value in range',
      'Binary search on the number of jumps',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 8,
      distractors: ['end = i + nums[i];', 'end = farthest + 1;', 'farthest = end;'],
      why: 'When the current level is used up, the next level extends exactly as far as any index of this level could reach, so that becomes the new boundary.',
    },
  },
  {
    id: 'gas-station',
    num: 134,
    title: 'Gas Station',
    url: 'https://leetcode.com/problems/gas-station/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'Stations sit on a circular route; station i gives gas[i] fuel and driving to the next station costs cost[i]. Starting with an empty tank, return the station from which you can drive the full circle, or -1 if none (the answer is unique). Example: gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2] → 3.',
    concept:
      'A one-pass greedy argument on running sums: a failed stretch rules out every start inside it, and the total sum decides feasibility.',
    intuition:
      'If the total gas is less than the total cost, no start works. Otherwise, drive from a candidate start; if the tank goes negative on reaching station i, no station between the start and i can work either, because each of them would arrive at i with no more fuel than we had. So jump the candidate to i + 1 and reset the tank. The last candidate standing is the answer.',
    solutions: [
      {
        title: 'Simulate every start',
        idea: 'Try each station as the start and drive around, failing as soon as the tank goes negative. Quadratic, and it repeats work: a start that fails at station i tells us every start before i fails too.',
        code: `class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        int n = gas.size();
        for (int s = 0; s < n; s++) {
            int tank = 0;
            bool ok = true;
            for (int k = 0; k < n; k++) {
                int i = (s + k) % n;
                tank += gas[i] - cost[i];
                if (tank < 0) {
                    ok = false;
                    break;
                }
            }
            if (ok) return s;
        }
        return -1;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'One-pass greedy',
        idea: 'Accumulate the net gain gas[i] - cost[i] into both a total and a running tank. Whenever the tank goes negative, the start must be after i, so set start = i + 1 and empty the tank. If the total is negative there is no answer; otherwise start is it.',
        code: `class Solution {
public:
    int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < (int)gas.size(); i++) {
            int diff = gas[i] - cost[i];
            total += diff;
            tank += diff;
            if (tank < 0) {
                start = i + 1;
                tank = 0;
            }
        }
        return total < 0 ? -1 : start;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy reset of the start when the tank goes negative',
    techniqueDistractors: [
      'Sliding window over the doubled array',
      'Start at the station with the most gas',
      'Prefix sums with binary search for the start',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: ['start = i;', 'start++;', 'start = i - 1;'],
      why: 'Running dry on the way to i + 1 rules out the current start and every station up to i, so the earliest possible start is i + 1.',
    },
  },
  {
    id: 'hand-of-straights',
    num: 846,
    title: 'Hand of Straights',
    url: 'https://leetcode.com/problems/hand-of-straights/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'Decide whether a hand of cards can be split into groups of exactly groupSize cards, each group being consecutive values. Example: hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize = 3 → true ([1,2,3], [2,3,4], [6,7,8]).',
    concept:
      'Greedy from the smallest value: the smallest remaining card can only be the start of a group, which forces the rest of that group.',
    intuition:
      'Look at the smallest card left. Nothing smaller exists to precede it, so it must start a group, and that group must contain the next groupSize - 1 consecutive values. With counts in an ordered map, every copy of the smallest value starts its own group at once, so you subtract its count from each of the following values and fail if any falls short.',
    solutions: [
      {
        title: 'Sort and erase',
        idea: 'Sort the hand, then repeatedly take the smallest card and find and erase each of the next consecutive values. Correct, but every find and erase on a vector is linear, so it is O(n²). Counting each value once avoids searching for individual cards.',
        code: `class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {
        if (hand.size() % groupSize != 0) return false;
        sort(hand.begin(), hand.end());
        while (!hand.empty()) {
            int start = hand[0];
            for (int v = start; v < start + groupSize; v++) {
                auto it = find(hand.begin(), hand.end(), v);
                if (it == hand.end()) return false;
                hand.erase(it);
            }
        }
        return true;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Ordered map of counts',
        idea: 'Count each value in a map, which iterates in ascending order. For each value with c copies left, those c copies must each start a group, so the next groupSize - 1 values each need at least c copies; subtract c from all of them. Each card is consumed once, so the work is dominated by the map operations.',
        code: `class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {
        if (hand.size() % groupSize != 0) return false;
        map<int, int> count;
        for (int x : hand) count[x]++;
        for (auto& [start, c] : count) {
            if (c == 0) continue;
            int need = c;
            for (int v = start; v < start + groupSize; v++) {
                auto it = count.find(v);
                if (it == count.end() || it->second < need) return false;
                it->second -= need;
            }
        }
        return true;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Greedy from the smallest card with an ordered count map',
    techniqueDistractors: [
      'Backtracking over every way to form groups',
      'Min-heap popping one card at a time per group',
      'Sliding window of size groupSize over the sorted hand',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 11,
      distractors: [
        'if (it == count.end() || it->second <= need) return false;',
        'if (it == count.end() || it->second > need) return false;',
        'if (it == count.end() && it->second < need) return false;',
      ],
      why: 'Every copy of the smallest value starts its own group, so each following value must exist with at least that many copies; exactly that many is fine.',
    },
  },
  {
    id: 'merge-triplets-to-form-target-triplet',
    num: 1899,
    title: 'Merge Triplets to Form Target Triplet',
    url: 'https://leetcode.com/problems/merge-triplets-to-form-target-triplet/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'Merging two triplets replaces one with their element-wise maximum. Given a list of triplets and a target, decide whether some sequence of merges can produce exactly the target. Example: [[2,5,3], [1,8,4], [1,7,5]], target [2,7,5] → true (merge the first and third).',
    concept:
      'Merging is an element-wise max, so the result is just the max over a chosen subset; a greedy filter picks the largest safe subset.',
    intuition:
      'Any triplet with some coordinate above the target can never be used, because max can only grow and would overshoot. Every other triplet is harmless: merging it in can never push a coordinate past the target. So merge all the safe triplets and check whether the result equals the target.',
    solutions: [
      {
        title: 'Try every subset',
        idea: 'The outcome of any merge sequence is the element-wise max of the triplets involved, so enumerate every subset and compare its max with the target. Exponential, and only usable for tiny inputs. Noticing that safe triplets never hurt removes the need to choose at all.',
        code: `class Solution {
public:
    bool mergeTriplets(vector<vector<int>>& triplets, vector<int>& target) {
        int n = triplets.size();
        for (int mask = 1; mask < (1 << n); mask++) {
            vector<int> merged(3, 0);
            for (int i = 0; i < n; i++)
                if ((mask >> i) & 1)
                    for (int k = 0; k < 3; k++) merged[k] = max(merged[k], triplets[i][k]);
            if (merged == target) return true;
        }
        return false;
    }
};`,
        time: 'O(2ⁿ·n)',
        space: 'O(1)',
      },
      {
        title: 'Greedy: merge every safe triplet',
        idea: 'Skip any triplet that exceeds the target in some coordinate, and fold every other one into a running element-wise max. The target is reachable exactly when that max equals it.',
        code: `class Solution {
public:
    bool mergeTriplets(vector<vector<int>>& triplets, vector<int>& target) {
        vector<int> best(3, 0);
        for (auto& t : triplets) {
            if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) continue;
            for (int k = 0; k < 3; k++) best[k] = max(best[k], t[k]);
        }
        return best == target;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy: discard overshooting triplets, max the rest',
    techniqueDistractors: [
      'Sort triplets and binary search for each target value',
      'DP over subsets of triplets',
      'Union-find over triplets sharing a coordinate',
    ],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(2ⁿ·n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 5,
      distractors: [
        'if (t[0] >= target[0] || t[1] >= target[1] || t[2] >= target[2]) continue;',
        'if (t[0] > target[0] && t[1] > target[1] && t[2] > target[2]) continue;',
        'if (t[0] < target[0] || t[1] < target[1] || t[2] < target[2]) continue;',
      ],
      why: 'A triplet is unusable as soon as any one coordinate exceeds the target, since max can never bring it back down; coordinates equal to the target are exactly what we need.',
    },
  },
  {
    id: 'partition-labels',
    num: 763,
    title: 'Partition Labels',
    url: 'https://leetcode.com/problems/partition-labels/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'Split a lowercase string into as many pieces as possible so that each letter appears in only one piece, and return the piece lengths. Example: "ababcbacadefegdehijhklij" → [9, 7, 8].',
    concept:
      'Interval merging in disguise: each letter spans from its first to its last occurrence, and a piece can end only where no open span continues.',
    intuition:
      'Once a piece contains a letter, it must stretch at least to that letter\'s last occurrence. Precompute every letter\'s last index, then scan, extending the current piece\'s end to the last index of each letter you meet. When the scan reaches that end, nothing inside the piece appears later, so cut there.',
    solutions: [
      {
        title: 'Repeated rescans',
        idea: 'For each piece, start its end at the last occurrence of its first letter, then walk the piece and extend the end with each letter\'s last occurrence, found by searching from the back. Every search is linear, so it is O(n²). Precomputing the last index of each letter makes each lookup O(1).',
        code: `class Solution {
public:
    vector<int> partitionLabels(string s) {
        vector<int> sizes;
        int start = 0, n = s.size();
        while (start < n) {
            int end = s.rfind(s[start]);
            for (int i = start; i <= end; i++) end = max(end, (int)s.rfind(s[i]));
            sizes.push_back(end - start + 1);
            start = end + 1;
        }
        return sizes;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Last occurrence + greedy cut',
        idea: 'Record the last index of each letter in a 26-slot array. Scan once, pushing end out to the last index of every letter seen; when i reaches end, close the piece and start a new one at i + 1.',
        code: `class Solution {
public:
    vector<int> partitionLabels(string s) {
        int last[26] = {0};
        for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;
        vector<int> sizes;
        int start = 0, end = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            end = max(end, last[s[i] - 'a']);
            if (i == end) {
                sizes.push_back(end - start + 1);
                start = i + 1;
            }
        }
        return sizes;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Last-occurrence table with a greedy cut',
    techniqueDistractors: [
      'Sliding window with a letter-count map',
      'Union-find on letters that overlap',
      'Two pointers expanding from the centre',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: [
        "end = last[s[i] - 'a'];",
        'end = max(end, i);',
        "end = max(start, last[s[i] - 'a']);",
      ],
      why: 'The current piece must reach the last occurrence of every letter it already contains, so end only ever grows to the furthest of those.',
    },
  },
  {
    id: 'valid-parenthesis-string',
    num: 678,
    title: 'Valid Parenthesis String',
    url: 'https://leetcode.com/problems/valid-parenthesis-string/',
    difficulty: 'medium',
    pattern: 'greedy',
    blind75: false,
    summary:
      'A string holds "(", ")" and "*", where each "*" can act as "(", ")" or nothing. Decide whether some choice makes the parentheses balanced. Example: "(*)" → true; "(*))" → true; ")(" → false.',
    concept:
      'Instead of tracking one count of open brackets, track the whole range of counts that some choice of wildcards could produce.',
    intuition:
      'Each "*" makes the number of open brackets uncertain, but the possible values always form a contiguous range [lo, hi]. "(" raises both ends, ")" lowers both, "*" lowers lo and raises hi. If hi goes negative there are too many ")" whatever we choose; lo is clamped at 0 because a count below zero is not a real option. The string is valid if 0 is still possible at the end.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Walk the string with a count of open brackets, branching three ways at each "*". Correct, but the branching makes it O(3ⁿ). The state is only (index, open count), so many branches repeat the same state.',
        code: `class Solution {
public:
    bool checkValidString(string s) {
        return valid(s, 0, 0);
    }

private:
    bool valid(const string& s, int i, int open) {
        if (open < 0) return false;
        if (i == (int)s.size()) return open == 0;
        if (s[i] == '(') return valid(s, i + 1, open + 1);
        if (s[i] == ')') return valid(s, i + 1, open - 1);
        return valid(s, i + 1, open + 1) || valid(s, i + 1, open) || valid(s, i + 1, open - 1);
    }
};`,
        time: 'O(3ⁿ)',
        space: 'O(n)',
      },
      {
        title: 'Memoisation',
        idea: 'Cache the result for each (index, open) pair; open never exceeds the index, so there are O(n²) states, each solved once. The answers for one index only differ in which open counts are achievable, and those form a range.',
        code: `class Solution {
public:
    bool checkValidString(string s) {
        int n = s.size();
        vector<vector<int>> memo(n + 1, vector<int>(n + 1, -1));
        return valid(s, 0, 0, memo);
    }

private:
    bool valid(const string& s, int i, int open, vector<vector<int>>& memo) {
        if (open < 0) return false;
        if (i == (int)s.size()) return open == 0;
        int& m = memo[i][open];
        if (m != -1) return m;
        bool ok;
        if (s[i] == '(') ok = valid(s, i + 1, open + 1, memo);
        else if (s[i] == ')') ok = valid(s, i + 1, open - 1, memo);
        else ok = valid(s, i + 1, open + 1, memo) || valid(s, i + 1, open, memo) || valid(s, i + 1, open - 1, memo);
        return m = ok;
    }
};`,
        time: 'O(n²)',
        space: 'O(n²)',
      },
      {
        title: 'Greedy range of open counts',
        idea: 'Keep lo and hi, the fewest and most open brackets possible so far. Update both per character, fail if hi drops below zero, and clamp lo at zero. Valid exactly when lo is zero at the end.',
        code: `class Solution {
public:
    bool checkValidString(string s) {
        int lo = 0, hi = 0;
        for (char c : s) {
            if (c == '(') {
                lo++;
                hi++;
            } else if (c == ')') {
                lo--;
                hi--;
            } else {
                lo--;
                hi++;
            }
            if (hi < 0) return false;
            lo = max(lo, 0);
        }
        return lo == 0;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy min/max range of open brackets',
    techniqueDistractors: [
      'Single stack treating "*" as "("',
      'Backtracking over each wildcard choice',
      'Interval DP over every substring',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n) time, O(n) space', 'O(3ⁿ) time, O(n) space'],
    keyLine: {
      line: 16,
      distractors: ['lo = max(hi, 0);', 'lo = min(lo, 0);', 'hi = max(lo, 0);'],
      why: 'A negative open count is impossible, so the choices that would produce it are dropped by clamping lo at zero; the remaining range is still contiguous.',
    },
  },
];
