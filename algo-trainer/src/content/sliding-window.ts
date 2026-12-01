import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'best-time-to-buy-and-sell-stock',
    num: 121,
    title: 'Best Time to Buy and Sell Stock',
    url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    difficulty: 'easy',
    pattern: 'sliding-window',
    blind75: true,
    summary:
      'Given daily stock prices, pick one day to buy and a later day to sell so the profit is as large as possible; return 0 if no profit is possible. Example: [7, 1, 5, 3, 6, 4] → 5 (buy at 1, sell at 6).',
    concept:
      'A one-pass scan that carries a running summary of the prefix (here, the cheapest price so far) so each element can be evaluated against the best partner before it.',
    intuition:
      'For a fixed selling day, the best buying day is simply the cheapest day before it. So there is no need to try every pair: keep the minimum price seen so far, and at each day compare the profit of selling today against the best found. The minimum acts as the left edge of a window that only jumps forward when a new low appears.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Try every buy day i and every later sell day j, keeping the largest prices[j] − prices[i]. Correct, but quadratic. For any sell day only the cheapest earlier price matters, so the inner loop can be replaced by a running minimum.',
        code: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int best = 0;
        for (size_t i = 0; i < prices.size(); i++)
            for (size_t j = i + 1; j < prices.size(); j++)
                best = max(best, prices[j] - prices[i]);
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Running minimum',
        idea: 'Scan once, tracking the lowest price so far. At each day, the best profit from selling today is the price minus that minimum; keep the largest such profit. Updating the minimum first is safe because selling on the buy day yields 0.',
        code: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int minPrice = INT_MAX, best = 0;
        for (int p : prices) {
            minPrice = min(minPrice, p);
            best = max(best, p - minPrice);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Single pass tracking the minimum price so far',
    techniqueDistractors: [
      'Sort prices and take max minus min',
      'Monotonic stack of decreasing prices',
      'Binary search for the best sell day',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n log n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 6,
      distractors: [
        'best = max(best, minPrice - p);',
        'best = min(best, p - minPrice);',
        'best = max(best, p - prices[0]);',
      ],
      why: 'Selling today earns today\'s price minus the cheapest earlier price; the answer is the largest of these over all days.',
    },
  },
  {
    id: 'longest-substring-without-repeating-characters',
    num: 3,
    title: 'Longest Substring Without Repeating Characters',
    url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    difficulty: 'medium',
    pattern: 'sliding-window',
    blind75: true,
    summary:
      'Find the length of the longest contiguous run of characters in a string in which no character appears twice. Example: "abcabcbb" → 3 ("abc").',
    concept:
      'A variable-size sliding window: grow the right edge, and move the left edge forward just enough to restore the window\'s invariant (all characters distinct).',
    intuition:
      'If s[l..r−1] has no repeats and s[r] is a repeat, every window starting at or before the earlier copy of s[r] is now invalid, so l can jump straight past that copy. Since l never moves backwards, each index is visited a constant number of times. Remembering each character\'s last index lets l jump in O(1) instead of stepping.',
    solutions: [
      {
        title: 'Extend from every start',
        idea: 'For each start i, extend j with a hash set until a character repeats, recording the longest run. This restarts from scratch at every i even though the window [i+1, j) is already known to be repeat-free, which costs O(n²) in the worst case.',
        code: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        int n = s.size(), best = 0;
        for (int i = 0; i < n; i++) {
            unordered_set<char> seen;
            for (int j = i; j < n && !seen.count(s[j]); j++) {
                seen.insert(s[j]);
                best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(min(n, m))',
      },
      {
        title: 'Sliding window with a set',
        idea: 'Keep the current window\'s characters in a set. When s[r] is already in it, drop s[l] and advance l until it is not, then add s[r]. Each character enters and leaves the set at most once, so it is O(n), but l steps one at a time even though we could know where it must land.',
        code: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> window;
        int best = 0, l = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            while (window.count(s[r])) window.erase(s[l++]);
            window.insert(s[r]);
            best = max(best, r - l + 1);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(min(n, m))',
      },
      {
        title: 'Last-seen index jump',
        idea: 'Store the last index of every character (m = alphabet size, 128 here). At r, the window must start after the previous occurrence of s[r], so set l to the larger of l and that index + 1; taking the max stops l moving backwards when the previous occurrence is already outside the window.',
        code: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        vector<int> last(128, -1);
        int best = 0, l = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            l = max(l, last[s[r]] + 1);
            last[s[r]] = r;
            best = max(best, r - l + 1);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(m)',
      },
    ],
    technique: 'Sliding window with last-seen index map',
    techniqueDistractors: [
      'Two pointers from both ends inward',
      'Dynamic programming over prefixes',
      'Sort characters and scan for gaps',
    ],
    complexityDistractors: ['O(n²) time, O(m) space', 'O(n log n) time, O(m) space', 'O(n) time, O(n²) space'],
    keyLine: {
      line: 6,
      distractors: ['l = last[s[r]] + 1;', 'l = max(l, last[s[r]]);', 'l = max(l, last[s[l]] + 1);'],
      why: 'The window must start just after the previous copy of s[r], but if that copy is already left of l the window is fine, so l only ever moves forward via max.',
    },
  },
  {
    id: 'longest-repeating-character-replacement',
    num: 424,
    title: 'Longest Repeating Character Replacement',
    url: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
    difficulty: 'medium',
    pattern: 'sliding-window',
    blind75: true,
    summary:
      'Given an uppercase string and a budget k, you may change up to k characters to any letter. Return the length of the longest substring that can be made all one letter. Example: "AABABBA", k = 1 → 4 ("AABA" → "AAAA").',
    concept:
      'A sliding window whose validity is a count condition: window length minus the count of its most frequent letter must not exceed k.',
    intuition:
      'A window can be made uniform by replacing everything except its most common letter, so it is valid when length − maxFreq ≤ k. Grow the right edge and shrink the left while invalid. The answer only improves when maxFreq grows, so maxFreq never needs to be decreased when the window shrinks: a stale, too-high value can only keep a window of the same size as the best one already found, never report a wrong larger answer.',
    solutions: [
      {
        title: 'Every start, extend right',
        idea: 'For each start i, extend j while maintaining letter counts and the running max frequency; whenever (j − i + 1) − maxFreq ≤ k, record the length. Quadratic, because work done for one start is thrown away for the next.',
        code: `class Solution {
public:
    int characterReplacement(string s, int k) {
        int n = s.size(), best = 0;
        for (int i = 0; i < n; i++) {
            int count[26] = {0}, maxf = 0;
            for (int j = i; j < n; j++) {
                maxf = max(maxf, ++count[s[j] - 'A']);
                if (j - i + 1 - maxf <= k) best = max(best, j - i + 1);
            }
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sliding window, recount max',
        idea: 'Keep one window with letter counts. After adding s[r], shrink from the left while the window needs more than k replacements, recomputing the most frequent count over all 26 letters each check. Linear, but with a 26× factor per step that turns out to be unnecessary.',
        code: `class Solution {
public:
    int characterReplacement(string s, int k) {
        int count[26] = {0};
        int l = 0, best = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            count[s[r] - 'A']++;
            while (r - l + 1 - *max_element(count, count + 26) > k) {
                count[s[l] - 'A']--;
                l++;
            }
            best = max(best, r - l + 1);
        }
        return best;
    }
};`,
        time: 'O(26·n)',
        space: 'O(1)',
      },
      {
        title: 'Sliding window, historic max frequency',
        idea: 'Keep maxf as the highest count ever seen rather than the exact current maximum. A longer valid window requires a larger maxf, so an overestimate never produces a wrong answer; it merely stops the window from shrinking below the best length found so far.',
        code: `class Solution {
public:
    int characterReplacement(string s, int k) {
        int count[26] = {0};
        int l = 0, maxf = 0, best = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            maxf = max(maxf, ++count[s[r] - 'A']);
            while (r - l + 1 - maxf > k) {
                count[s[l] - 'A']--;
                l++;
            }
            best = max(best, r - l + 1);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Sliding window with max-frequency count',
    techniqueDistractors: [
      'Binary search on the answer length',
      'Greedy replacement of minority letters',
      'Prefix sums of each letter frequency',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n log n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 7,
      distractors: [
        'while (r - l + 1 - maxf >= k) {',
        'while (r - l - maxf > k) {',
        'while (maxf - (r - l + 1) > k) {',
      ],
      why: 'The letters that are not the most frequent one must all be replaced; the window is invalid only when that number, length − maxf, exceeds k.',
    },
  },
  {
    id: 'permutation-in-string',
    num: 567,
    title: 'Permutation in String',
    url: 'https://leetcode.com/problems/permutation-in-string/',
    difficulty: 'medium',
    pattern: 'sliding-window',
    blind75: false,
    summary:
      'Given lowercase strings s1 and s2, decide whether some contiguous substring of s2 is a rearrangement of s1. Example: s1 = "ab", s2 = "eidbaooo" → true ("ba").',
    concept:
      'A fixed-size sliding window whose letter counts are updated in O(1) per step: add the entering character, remove the leaving one.',
    intuition:
      'A substring is a permutation of s1 exactly when it has the same length and the same letter counts. Only windows of length |s1| matter, and consecutive windows differ by one character in and one out. Keeping a 26-entry count for the window and comparing it to s1\'s counts avoids re-sorting or recounting each window.',
    solutions: [
      {
        title: 'Sort every window',
        idea: 'Sort s1, then for each window of length m in s2, sort a copy and compare. Each window is rebuilt and sorted from scratch, although it shares all but one character with its neighbour; letter counts can be updated incrementally instead.',
        code: `class Solution {
public:
    bool checkInclusion(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        sort(s1.begin(), s1.end());
        for (int i = 0; i + m <= n; i++) {
            string window = s2.substr(i, m);
            sort(window.begin(), window.end());
            if (window == s1) return true;
        }
        return false;
    }
};`,
        time: 'O(n·m log m)',
        space: 'O(m)',
      },
      {
        title: 'Fixed window of letter counts',
        idea: 'Count s1\'s letters and the first m letters of s2. Slide the window one step at a time, incrementing the entering letter and decrementing the leaving one, and compare the two 26-entry arrays after each step. Each comparison is a constant 26 operations.',
        code: `class Solution {
public:
    bool checkInclusion(string s1, string s2) {
        int m = s1.size(), n = s2.size();
        if (m > n) return false;
        array<int, 26> need{}, window{};
        for (int i = 0; i < m; i++) {
            need[s1[i] - 'a']++;
            window[s2[i] - 'a']++;
        }
        if (need == window) return true;
        for (int r = m; r < n; r++) {
            window[s2[r] - 'a']++;
            window[s2[r - m] - 'a']--;
            if (need == window) return true;
        }
        return false;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Fixed-size sliding window of letter counts',
    techniqueDistractors: [
      'Backtracking over all permutations',
      'Rolling hash of sorted substrings',
      'Two pointers on both sorted strings',
    ],
    complexityDistractors: ['O(n·m log m) time, O(m) space', 'O(n·m) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 13,
      distractors: ["window[s2[r - m + 1] - 'a']--;", "window[s2[r - m - 1] - 'a']--;", "window[s1[r - m] - 'a']--;"],
      why: 'After adding s2[r] the counts cover m + 1 letters; the letter at index r − m has just slid out of the window [r − m + 1, r] and must be removed.',
    },
  },
  {
    id: 'minimum-window-substring',
    num: 76,
    title: 'Minimum Window Substring',
    url: 'https://leetcode.com/problems/minimum-window-substring/',
    difficulty: 'hard',
    pattern: 'sliding-window',
    blind75: true,
    summary:
      'Return the shortest substring of s that contains every character of t, counting duplicates, or "" if none exists. Example: s = "ADOBECODEBANC", t = "ABC" → "BANC".',
    concept:
      'A variable-size sliding window that expands until it is valid, then contracts from the left as far as it stays valid, with a single counter tracking how many required characters are still missing.',
    intuition:
      'If [l, r] covers t, then so does every larger window, so for each r we only care about the largest l that still covers. As r grows that l never decreases, so both pointers sweep once. Keeping need[c] (how many more of c the window still needs, negative if surplus) plus a total "missing" count makes the validity check O(1) instead of comparing whole count tables.',
    solutions: [
      {
        title: 'Every start, extend until covered',
        idea: 'For each start i, extend j while counting characters, checking all 128 counts against t\'s after each step; stop at the first covering window and keep the shortest. The checks are constant-sized but it is still quadratic, because each start redoes the scan that the previous start already performed.',
        code: `class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> need(128, 0);
        for (char c : t) need[c]++;
        int n = s.size(), bestLen = INT_MAX, bestStart = 0;
        for (int i = 0; i < n; i++) {
            vector<int> have(128, 0);
            for (int j = i; j < n; j++) {
                have[s[j]]++;
                bool covers = true;
                for (int c = 0; c < 128 && covers; c++) covers = have[c] >= need[c];
                if (covers) {
                    if (j - i + 1 < bestLen) {
                        bestLen = j - i + 1;
                        bestStart = i;
                    }
                    break;
                }
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sliding window with missing counter',
        idea: 'need[c] starts as c\'s count in t and missing as |t|. Adding s[r] decrements need[s[r]]; if it was positive, a required character was supplied, so missing drops. While missing is 0 the window covers t: record it, then remove s[l], and if need[s[l]] becomes positive a required character was lost, so missing rises. Each index enters and leaves once.',
        code: `class Solution {
public:
    string minWindow(string s, string t) {
        vector<int> need(128, 0);
        for (char c : t) need[c]++;
        int missing = t.size(), l = 0, bestLen = INT_MAX, bestStart = 0;
        for (int r = 0; r < (int)s.size(); r++) {
            if (need[s[r]]-- > 0) missing--;
            while (missing == 0) {
                if (r - l + 1 < bestLen) {
                    bestLen = r - l + 1;
                    bestStart = l;
                }
                if (++need[s[l]] > 0) missing++;
                l++;
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};`,
        time: 'O(n + m)',
        space: 'O(1)',
      },
    ],
    technique: 'Expand-then-shrink window with a missing count',
    techniqueDistractors: [
      'Fixed-size window of length |t|',
      'Binary search on the window length',
      'Two pointers moving inward from both ends',
    ],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n log n) time, O(1) space', 'O(n·m) time, O(m) space'],
    keyLine: {
      line: 13,
      distractors: [
        'if (need[s[l]]++ > 0) missing++;',
        'if (++need[s[l]] >= 0) missing++;',
        'if (--need[s[l]] > 0) missing++;',
      ],
      why: 'Giving back s[l] raises its need; only if that need becomes positive was the character actually required, rather than a surplus copy, so the window stops covering t.',
    },
  },
  {
    id: 'sliding-window-maximum',
    num: 239,
    title: 'Sliding Window Maximum',
    url: 'https://leetcode.com/problems/sliding-window-maximum/',
    difficulty: 'hard',
    pattern: 'sliding-window',
    blind75: false,
    summary:
      'Slide a window of size k across an integer array one step at a time and report the maximum inside the window at each position. Example: [1, 3, −1, −3, 5, 3, 6, 7], k = 3 → [3, 3, 5, 5, 6, 7].',
    concept:
      'A monotonic deque: indices kept in decreasing order of value, so the front is always the window\'s maximum and stale or dominated elements are discarded from either end.',
    intuition:
      'Once a larger value arrives, every smaller value before it can never be a window maximum again: it will leave the window first and is always beaten while it stays. Dropping those from the back keeps the deque decreasing, so the front is the max. The front is popped when its index slides out of the window. Each index is pushed and popped at most once.',
    solutions: [
      {
        title: 'Scan each window',
        idea: 'For every window, scan its k elements for the maximum. O(n·k), and almost all the work repeats because adjacent windows share k − 1 elements.',
        code: `class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        vector<int> res;
        for (int i = 0; i + k <= (int)nums.size(); i++)
            res.push_back(*max_element(nums.begin() + i, nums.begin() + i + k));
        return res;
    }
};`,
        time: 'O(n·k)',
        space: 'O(1)',
      },
      {
        title: 'Max-heap with lazy deletion',
        idea: 'Push (value, index) pairs into a max-heap. Before reading the top, pop entries whose index has left the window; they are deleted only when they surface. O(n log n), and the heap keeps elements that can never be the answer, namely smaller values that arrived before a larger one.',
        code: `class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        priority_queue<pair<int, int>> heap;
        vector<int> res;
        for (int i = 0; i < (int)nums.size(); i++) {
            heap.push({nums[i], i});
            if (i >= k - 1) {
                while (heap.top().second <= i - k) heap.pop();
                res.push_back(heap.top().first);
            }
        }
        return res;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'Monotonic deque',
        idea: 'Keep a deque of indices with decreasing values. For each new index, pop from the back every index whose value is ≤ the new one, then push it. Pop the front if it has fallen out of the window. The front is the current maximum.',
        code: `class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> dq;
        vector<int> res;
        for (int i = 0; i < (int)nums.size(); i++) {
            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
            dq.push_back(i);
            if (dq.front() <= i - k) dq.pop_front();
            if (i >= k - 1) res.push_back(nums[dq.front()]);
        }
        return res;
    }
};`,
        time: 'O(n)',
        space: 'O(k)',
      },
    ],
    technique: 'Monotonic decreasing deque of indices',
    techniqueDistractors: [
      'Max-heap of all values seen so far',
      'Two pointers with a running maximum',
      'Prefix maximum array over the input',
    ],
    complexityDistractors: ['O(n·k) time, O(1) space', 'O(n log n) time, O(n) space', 'O(n log k) time, O(k) space'],
    keyLine: {
      line: 6,
      distractors: [
        'while (!dq.empty() && nums[dq.back()] >= nums[i]) dq.pop_back();',
        'while (!dq.empty() && dq.back() <= nums[i]) dq.pop_back();',
        'if (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();',
      ],
      why: 'Every smaller-or-equal value behind the new element can never be a maximum again, so all of them must be removed to keep the deque decreasing.',
    },
  },
];
