import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'binary-search',
    num: 704,
    title: 'Binary Search',
    url: 'https://leetcode.com/problems/binary-search/',
    difficulty: 'easy',
    pattern: 'binary-search',
    blind75: false,
    summary:
      'Given a sorted array of distinct integers and a target, return the index of the target or -1 if it is absent, in logarithmic time. Example: [-1, 0, 3, 5, 9, 12], target 9 → 4.',
    concept:
      'Binary search keeps an interval that must contain the target if it exists, and halves it with one comparison per step.',
    intuition:
      'Sorting means one comparison with the middle element tells you which half cannot contain the target. Discarding that half, including the middle itself, keeps the invariant "if the target exists, it is in [lo, hi]" while the interval shrinks by half every step.',
    solutions: [
      {
        title: 'Linear scan',
        idea: 'Check every element until the target is found. O(n), and it ignores the fact that the array is sorted, which lets one comparison rule out half of the remaining elements.',
        code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        for (int i = 0; i < (int)nums.size(); i++)
            if (nums[i] == target) return i;
        return -1;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Binary search',
        idea: 'Maintain an inclusive range [lo, hi]. Compare the middle element with the target: return on a match, otherwise move lo past mid or hi before mid. Stop when the range is empty. mid is computed as lo + (hi - lo) / 2 to avoid overflow.',
        code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search on an inclusive range',
    techniqueDistractors: ['Two pointers from both ends', 'Hash map from value to index', 'Exponential search from the start'],
    complexityDistractors: ['O(n) time, O(1) space', 'O(log n) time, O(log n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (nums[mid] < target) lo = mid;',
        'if (nums[mid] > target) lo = mid + 1;',
        'if (nums[mid] < target) hi = mid - 1;',
      ],
      why: 'If the middle value is too small, the target can only be to its right, and mid itself is already ruled out, so lo moves to mid + 1 (moving to mid could loop forever).',
    },
  },
  {
    id: 'search-a-2d-matrix',
    num: 74,
    title: 'Search a 2D Matrix',
    url: 'https://leetcode.com/problems/search-a-2d-matrix/',
    difficulty: 'medium',
    pattern: 'binary-search',
    blind75: false,
    summary:
      'In an m × n matrix whose rows are sorted and where each row starts after the previous row ends, decide whether a target value is present in O(log(m·n)) time. Example: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target 3 → true.',
    concept:
      'A matrix stored row by row with this ordering is just one sorted array of length m·n, and index k maps to row k / n, column k % n.',
    intuition:
      'Because each row continues where the previous one ended, reading the matrix row by row gives a sorted sequence. Binary search over virtual indices 0..m·n-1, converting each middle index back to (row, column) with division and modulo, so no copy is needed.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Scan every cell. O(m·n), using none of the ordering.',
        code: `class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        for (auto& row : matrix)
            for (int x : row)
                if (x == target) return true;
        return false;
    }
};`,
        time: 'O(m·n)',
        space: 'O(1)',
      },
      {
        title: 'Staircase walk',
        idea: 'Start at the top-right corner. If the value is too big, the whole column below is too big, so move left; if too small, the rest of the row is too small, so move down. O(m + n). This only uses row and column sorting; the stronger "rows continue each other" property makes the whole matrix one sorted list.',
        code: `class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int r = 0, c = matrix[0].size() - 1;
        while (r < (int)matrix.size() && c >= 0) {
            if (matrix[r][c] == target) return true;
            if (matrix[r][c] > target) c--;
            else r++;
        }
        return false;
    }
};`,
        time: 'O(m + n)',
        space: 'O(1)',
      },
      {
        title: 'Binary search on the flattened index',
        idea: 'Treat the matrix as a sorted array of length m·n and binary search it, mapping the middle index k to matrix[k / n][k % n].',
        code: `class Solution {
public:
    bool searchMatrix(vector<vector<int>>& matrix, int target) {
        int m = matrix.size(), n = matrix[0].size();
        int lo = 0, hi = m * n - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            if (val < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return false;
    }
};`,
        time: 'O(log(m·n))',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search over the matrix as one flat array',
    techniqueDistractors: ['Staircase walk from the top-right', 'Binary search each row separately', 'BFS from the top-left corner'],
    complexityDistractors: ['O(m + n) time, O(1) space', 'O(m·log n) time, O(1) space', 'O(log(m·n)) time, O(m·n) space'],
    keyLine: {
      line: 7,
      distractors: [
        'int val = matrix[mid / m][mid % m];',
        'int val = matrix[mid % n][mid / n];',
        'int val = matrix[mid / n][mid % m];',
      ],
      why: 'Each row holds n values, so flat index mid lies in row mid / n at column mid % n.',
    },
  },
  {
    id: 'koko-eating-bananas',
    num: 875,
    title: 'Koko Eating Bananas',
    url: 'https://leetcode.com/problems/koko-eating-bananas/',
    difficulty: 'medium',
    pattern: 'binary-search',
    blind75: false,
    summary:
      'Koko eats from one pile per hour, at most k bananas, and wastes the rest of the hour if the pile runs out. Find the smallest integer speed k that lets her finish all piles within h hours. Example: piles = [3, 6, 7, 11], h = 8 → 4.',
    concept:
      'Binary search on the answer: when a yes/no test is monotonic in a parameter, you can search the parameter\'s range instead of an array.',
    intuition:
      'Eating faster never takes more hours, so "can finish at speed k" is false for small k and true from some point on. The hours at speed k are the sum of ceil(pile / k), computable in O(n). Binary searching k between 1 and the largest pile finds the first true in O(log max) checks instead of trying every speed.',
    solutions: [
      {
        title: 'Try every speed',
        idea: 'Test k = 1, 2, 3, … and return the first speed whose total hours fit. Each test is O(n), but the answer can be as large as the biggest pile m, so this is O(n·m). The test is monotonic in k, so the first passing speed can be binary searched.',
        code: `class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        for (int k = 1;; k++) {
            long long hours = 0;
            for (int p : piles) hours += (p + (long long)k - 1) / k;
            if (hours <= h) return k;
        }
    }
};`,
        time: 'O(n·m)',
        space: 'O(1)',
      },
      {
        title: 'Binary search on the speed',
        idea: 'Search k in [1, max pile]. If speed k finishes in time, the answer is k or smaller, so set hi = k; otherwise it must be larger, so lo = k + 1. When lo meets hi, it is the smallest feasible speed. Hours are summed in a long long because many slow piles can exceed int.',
        code: `class Solution {
public:
    int minEatingSpeed(vector<int>& piles, int h) {
        int lo = 1, hi = *max_element(piles.begin(), piles.end());
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long long hours = 0;
            for (int p : piles) hours += (p + (long long)k - 1) / k;
            if (hours <= h) hi = k;
            else lo = k + 1;
        }
        return lo;
    }
};`,
        time: 'O(n log m)',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search on the answer (eating speed)',
    techniqueDistractors: ['Greedy: eat the largest pile first', 'Max-heap of remaining piles', 'Sliding window over sorted piles'],
    complexityDistractors: ['O(n·m) time, O(1) space', 'O(n log n) time, O(1) space', 'O(log m) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['if (hours <= h) hi = k - 1;', 'if (hours < h) hi = k;', 'if (hours >= h) hi = k;'],
      why: 'A feasible speed might itself be the answer, so hi keeps k rather than skipping past it; finishing in exactly h hours counts as feasible.',
    },
  },
  {
    id: 'find-minimum-in-rotated-sorted-array',
    num: 153,
    title: 'Find Minimum in Rotated Sorted Array',
    url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
    difficulty: 'medium',
    pattern: 'binary-search',
    blind75: true,
    summary:
      'A sorted array of distinct values has been rotated some number of times. Return its minimum in O(log n) time. Example: [4, 5, 6, 7, 0, 1, 2] → 0.',
    concept:
      'Binary search works on any array where a yes/no test splits it into two contiguous parts; here the test is "is this element in the rotated-up left part?"',
    intuition:
      'A rotated array is two sorted runs, and every value in the left run is larger than every value in the right run, including the last element. So comparing nums[mid] with nums[hi] tells you which run mid is in: if it is bigger, the minimum lies strictly right of mid; otherwise mid is in the right run and the minimum is at mid or to its left.',
    solutions: [
      {
        title: 'Linear scan',
        idea: 'Take the minimum of all elements. O(n), and it ignores that the array is made of two sorted runs, which lets one comparison discard half of it.',
        code: `class Solution {
public:
    int findMin(vector<int>& nums) {
        return *min_element(nums.begin(), nums.end());
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Binary search against the right end',
        idea: 'Keep [lo, hi] containing the minimum. If nums[mid] > nums[hi], mid is in the left run and the minimum is in (mid, hi]; otherwise it is in [lo, mid]. Stop when lo == hi.',
        code: `class Solution {
public:
    int findMin(vector<int>& nums) {
        int lo = 0, hi = nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        return nums[lo];
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search comparing mid with the right end',
    techniqueDistractors: ['Binary search comparing mid with the target', 'Two pointers moving inward', 'Ternary search for the valley'],
    complexityDistractors: ['O(n) time, O(1) space', 'O(log n) time, O(log n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'if (nums[mid] > nums[lo]) lo = mid + 1;',
        'if (nums[mid] < nums[hi]) lo = mid + 1;',
        'if (nums[mid] > nums[hi]) lo = mid;',
      ],
      why: 'nums[mid] > nums[hi] can only happen when mid is in the left, larger run, so the minimum is strictly to the right of mid. Comparing with nums[lo] fails when the array is not rotated.',
    },
  },
  {
    id: 'search-in-rotated-sorted-array',
    num: 33,
    title: 'Search in Rotated Sorted Array',
    url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    difficulty: 'medium',
    pattern: 'binary-search',
    blind75: true,
    summary:
      'A sorted array of distinct values has been rotated at an unknown point. Return the index of a target, or -1, in O(log n) time. Example: [4, 5, 6, 7, 0, 1, 2], target 0 → 4.',
    concept:
      'Modified binary search: at every split, at least one half is sorted, and a sorted half can be tested for the target with two comparisons.',
    intuition:
      'Cutting a rotated array at mid always leaves one half fully sorted (the rotation point lies in at most one half). If nums[lo] <= nums[mid] the left half is sorted, and the target is there exactly when nums[lo] <= target < nums[mid]; otherwise the right half is sorted and the same range test applies there. Either way, half the range is discarded each step.',
    solutions: [
      {
        title: 'Linear scan',
        idea: 'Check every element. O(n), ignoring the sorted structure.',
        code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        for (int i = 0; i < (int)nums.size(); i++)
            if (nums[i] == target) return i;
        return -1;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Find the pivot, then binary search',
        idea: 'First binary search for the index of the minimum (the rotation point), then run an ordinary binary search on each sorted run. O(log n), but it takes several passes and extra code. Since one side of any mid is always sorted, the pivot never needs to be found explicitly.',
        code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int n = nums.size(), lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;
            else hi = mid;
        }
        int pivot = lo;
        int a = find(nums, 0, pivot - 1, target);
        return a != -1 ? a : find(nums, pivot, n - 1, target);
    }

private:
    int find(vector<int>& nums, int lo, int hi, int target) {
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
      {
        title: 'One-pass binary search',
        idea: 'At each step decide which half is sorted by comparing nums[lo] with nums[mid]. If the target falls inside the sorted half\'s value range, search there; otherwise search the other half.',
        code: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search, testing the sorted half',
    techniqueDistractors: ['Rotate back, then binary search', 'Two pointers from both ends', 'Hash map from value to index'],
    complexityDistractors: ['O(n) time, O(1) space', 'O(log n) time, O(n) space', 'O(log² n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ['if (nums[lo] < nums[mid]) {', 'if (nums[mid] <= nums[hi]) {', 'if (nums[lo] >= nums[mid]) {'],
      why: 'nums[lo] <= nums[mid] means no rotation point lies between lo and mid, so the left half is sorted; the equality case covers lo == mid.',
    },
  },
  {
    id: 'time-based-key-value-store',
    num: 981,
    title: 'Time Based Key-Value Store',
    url: 'https://leetcode.com/problems/time-based-key-value-store/',
    difficulty: 'medium',
    pattern: 'binary-search',
    blind75: false,
    summary:
      'Design a store where set(key, value, timestamp) records a value at a time, and get(key, timestamp) returns the value set most recently at or before that time, or "" if none. Timestamps for set are strictly increasing. Example: set("foo", "bar", 1); get("foo", 3) → "bar"; get("foo", 0) → "".',
    concept:
      'Appending in timestamp order keeps each key\'s history sorted for free, so lookups become a binary search for the last entry not after the query time.',
    intuition:
      'Since set is called with increasing timestamps, each key\'s list of (timestamp, value) is already sorted. "Latest at or before t" is the entry just before the first timestamp greater than t, an upper-bound binary search, so get costs O(log n) instead of a scan.',
    solutions: [
      {
        title: 'Hash map + backward scan',
        idea: 'Map each key to its list of (timestamp, value) pairs and scan from the newest entry back until one is not after the query time. set is O(1), but get is O(n) per key in the worst case. The list is sorted by timestamp, so the scan can become a binary search.',
        code: `class TimeMap {
    unordered_map<string, vector<pair<int, string>>> store;
public:
    TimeMap() {}

    void set(string key, string value, int timestamp) {
        store[key].push_back({timestamp, value});
    }

    string get(string key, int timestamp) {
        auto it = store.find(key);
        if (it == store.end()) return "";
        auto& v = it->second;
        for (int i = (int)v.size() - 1; i >= 0; i--)
            if (v[i].first <= timestamp) return v[i].second;
        return "";
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Hash map + binary search',
        idea: 'Same storage. In get, binary search for the first entry whose timestamp exceeds the query (lo ends there); the answer is the entry just before it, or "" if lo is 0. set is O(1) and get is O(log n).',
        code: `class TimeMap {
    unordered_map<string, vector<pair<int, string>>> store;
public:
    TimeMap() {}

    void set(string key, string value, int timestamp) {
        store[key].push_back({timestamp, value});
    }

    string get(string key, int timestamp) {
        auto it = store.find(key);
        if (it == store.end()) return "";
        auto& v = it->second;
        int lo = 0, hi = v.size();
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (v[mid].first <= timestamp) lo = mid + 1;
            else hi = mid;
        }
        return lo == 0 ? "" : v[lo - 1].second;
    }
};`,
        time: 'O(log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Hash map of sorted histories + upper-bound search',
    techniqueDistractors: ['Hash map of balanced BSTs per timestamp', 'Single global list sorted by key', 'Min-heap of timestamps per key'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(1) time, O(n) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 16,
      distractors: [
        'if (v[mid].first < timestamp) lo = mid + 1;',
        'if (v[mid].first >= timestamp) lo = mid + 1;',
        'if (v[mid].first <= timestamp) lo = mid;',
      ],
      why: 'Entries at or before the query time are all candidates, so lo skips past them; it ends on the first later entry, and the answer is the one just before it.',
    },
  },
  {
    id: 'median-of-two-sorted-arrays',
    num: 4,
    title: 'Median of Two Sorted Arrays',
    url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
    difficulty: 'hard',
    pattern: 'binary-search',
    blind75: false,
    summary:
      'Given two sorted arrays of sizes m and n, return the median of all their elements together in O(log(m + n)) time. Example: [1, 3] and [2] → 2.0; [1, 2] and [3, 4] → 2.5.',
    concept:
      'Binary search on a partition: choose how many elements of the smaller array go in the left half, and the other array\'s share follows from the total.',
    intuition:
      'The median splits the combined elements into a left half and a right half where every left value ≤ every right value. If i elements come from the first array, then half - i must come from the second. The split is valid when nums1[i-1] ≤ nums2[j] and nums2[j-1] ≤ nums1[i]; if nums1[i-1] is too big, i must shrink, otherwise grow. Binary searching i over the smaller array finds it in O(log min(m, n)).',
    solutions: [
      {
        title: 'Concatenate and sort',
        idea: 'Copy both arrays into one, sort, and read the middle. O((m + n) log(m + n)), and it throws away the fact that both inputs are already sorted.',
        code: `class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        vector<int> all(nums1);
        all.insert(all.end(), nums2.begin(), nums2.end());
        sort(all.begin(), all.end());
        int n = all.size();
        if (n % 2) return all[n / 2];
        return (all[n / 2 - 1] + (double)all[n / 2]) / 2;
    }
};`,
        time: 'O((m + n) log(m + n))',
        space: 'O(m + n)',
      },
      {
        title: 'Merge walk to the middle',
        idea: 'Walk both arrays with two pointers as in merge sort, but only up to the middle, remembering the last two values taken. O(m + n) time and O(1) space. It still visits half the elements; a partition of the left half can instead be found by binary search.',
        code: `class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        int m = nums1.size(), n = nums2.size(), total = m + n;
        int i = 0, j = 0, prev = 0, cur = 0;
        for (int k = 0; k <= total / 2; k++) {
            prev = cur;
            if (j >= n || (i < m && nums1[i] <= nums2[j])) cur = nums1[i++];
            else cur = nums2[j++];
        }
        if (total % 2) return cur;
        return (prev + (double)cur) / 2;
    }
};`,
        time: 'O(m + n)',
        space: 'O(1)',
      },
      {
        title: 'Binary search on the partition',
        idea: 'Binary search i, the number of elements taken from the smaller array, with j = half - i from the other. Missing neighbours at the edges act as -∞ / +∞. When both cross conditions hold, the median comes from the max of the left sides (and the min of the right sides for an even total). If nums1[i-1] > nums2[j], move i left; otherwise move it right.',
        code: `class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);
        int m = nums1.size(), n = nums2.size();
        int lo = 0, hi = m, half = (m + n + 1) / 2;
        while (lo <= hi) {
            int i = lo + (hi - lo) / 2;
            int j = half - i;
            int left1 = i > 0 ? nums1[i - 1] : INT_MIN;
            int right1 = i < m ? nums1[i] : INT_MAX;
            int left2 = j > 0 ? nums2[j - 1] : INT_MIN;
            int right2 = j < n ? nums2[j] : INT_MAX;
            if (left1 <= right2 && left2 <= right1) {
                if ((m + n) % 2) return max(left1, left2);
                return (max(left1, left2) + (double)min(right1, right2)) / 2;
            }
            if (left1 > right2) hi = i - 1;
            else lo = i + 1;
        }
        return 0;
    }
};`,
        time: 'O(log(min(m, n)))',
        space: 'O(1)',
      },
    ],
    technique: 'Binary search on the partition of the smaller array',
    techniqueDistractors: ['Two-pointer merge up to the middle', 'Two heaps holding each half', 'Quickselect on the concatenation'],
    complexityDistractors: ['O(m + n) time, O(1) space', 'O(log(m + n)) time, O(m + n) space', 'O((m + n) log(m + n)) time, O(m + n) space'],
    keyLine: {
      line: 17,
      distractors: ['if (left1 > right2) lo = i + 1;', 'if (left2 > right1) hi = i - 1;', 'if (left1 > right1) hi = i - 1;'],
      why: 'If the largest element taken from nums1 exceeds the smallest one left in nums2, too many elements came from nums1, so i must decrease.',
    },
  },
];
