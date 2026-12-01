import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'valid-palindrome',
    num: 125,
    title: 'Valid Palindrome',
    url: 'https://leetcode.com/problems/valid-palindrome/',
    difficulty: 'easy',
    pattern: 'two-pointers',
    blind75: true,
    summary:
      'Given a string, ignore everything except letters and digits, treat upper and lower case as equal, and decide whether what remains reads the same forwards and backwards. Example: "A man, a plan, a canal: Panama" → true; "race a car" → false.',
    concept:
      'Two pointers converging from both ends compare mirrored characters in place, skipping characters that do not count.',
    intuition:
      'A palindrome check only ever compares position i from the left with position i from the right. Building a cleaned copy works but costs O(n) memory; instead move a left and a right pointer inward, stepping over non-alphanumeric characters as you meet them and comparing lowercased letters.',
    solutions: [
      {
        title: 'Clean copy + reverse compare',
        idea: 'Build a new string of the lowercased alphanumeric characters, then check it equals its own reverse. Easy to get right, but it allocates a second string of up to n characters that the comparison does not really need.',
        code: `class Solution {
public:
    bool isPalindrome(string s) {
        string clean;
        for (char c : s)
            if (isalnum(c)) clean += tolower(c);
        return equal(clean.begin(), clean.end(), clean.rbegin());
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two pointers',
        idea: 'Start l at the front and r at the back. Skip any non-alphanumeric character on either side; otherwise compare the two characters case-insensitively, fail on a mismatch, and move both pointers inward.',
        code: `class Solution {
public:
    bool isPalindrome(string s) {
        int l = 0, r = (int)s.size() - 1;
        while (l < r) {
            if (!isalnum(s[l])) l++;
            else if (!isalnum(s[r])) r--;
            else if (tolower(s[l]) != tolower(s[r])) return false;
            else {
                l++;
                r--;
            }
        }
        return true;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Two pointers converging from both ends',
    techniqueDistractors: ['Stack of characters seen so far', 'Hash map of character counts', 'Sliding window of fixed size'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: [
        'else if (s[l] != s[r]) return false;',
        'else if (tolower(s[l]) == tolower(s[r])) return false;',
        'else if (tolower(s[l]) != tolower(s[r - 1])) return false;',
      ],
      why: 'Once both pointers rest on alphanumeric characters, the mirrored pair must match ignoring case; any mismatch proves the string is not a palindrome.',
    },
  },
  {
    id: 'two-sum-ii-input-array-is-sorted',
    num: 167,
    title: 'Two Sum II - Input Array Is Sorted',
    url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
    difficulty: 'medium',
    pattern: 'two-pointers',
    blind75: false,
    summary:
      'Given an array sorted in non-decreasing order and a target, return the 1-based positions of the two different elements that sum to the target, using only constant extra space; exactly one answer exists. Example: [2, 7, 11, 15], target = 9 → [1, 2].',
    concept:
      'On sorted input, two pointers from opposite ends search all pairs in linear time: the sum tells you which pointer to move.',
    intuition:
      'If numbers[l] + numbers[r] is too small, then pairing numbers[l] with anything left of r is also too small, so l can be discarded. Symmetrically, a sum that is too large rules out r. Each step eliminates one element for good, so the pointers meet after at most n steps.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Check every pair i < j. It ignores the sorted order entirely and costs O(n²).',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int n = numbers.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (numbers[i] + numbers[j] == target) return {i + 1, j + 1};
        return {};
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Binary search for the complement',
        idea: 'For each i, binary-search the part of the array to its right for target − numbers[i]. Sortedness speeds up each search to O(log n), but it is still n separate searches; the sum of the two ends carries enough information to move without searching.',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int n = numbers.size();
        for (int i = 0; i < n; i++) {
            int want = target - numbers[i];
            int lo = i + 1, hi = n - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (numbers[mid] == want) return {i + 1, mid + 1};
                if (numbers[mid] < want) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return {};
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Two pointers',
        idea: 'Put l at the start and r at the end. If the sum matches, return; if it is too small, move l right to increase it; if it is too large, move r left to decrease it.',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& numbers, int target) {
        int l = 0, r = numbers.size() - 1;
        while (l < r) {
            int sum = numbers[l] + numbers[r];
            if (sum == target) return {l + 1, r + 1};
            if (sum < target) l++;
            else r--;
        }
        return {};
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Two pointers from opposite ends of sorted input',
    techniqueDistractors: ['Hash map of value to index', 'Binary search for each complement', 'Sliding window with a running sum'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ['if (sum < target) r--;', 'if (sum > target) l++;', 'if (sum < target) l += 2;'],
      why: 'A sum that is too small can only grow by advancing the left pointer to a larger value; every pair using the old left element is already too small.',
    },
  },
  {
    id: '3sum',
    num: 15,
    title: '3Sum',
    url: 'https://leetcode.com/problems/3sum/',
    difficulty: 'medium',
    pattern: 'two-pointers',
    blind75: true,
    summary:
      'Given an integer array, return every distinct triplet of values from three different positions that sums to zero, with no duplicate triplets in the output. Example: [-1, 0, 1, 2, -1, -4] → [[-1, -1, 2], [-1, 0, 1]].',
    concept:
      'Reduce k-sum to (k−1)-sum: sort, fix the first element, and solve sorted Two Sum on the rest with two pointers. Sorting also makes duplicates adjacent so they are easy to skip.',
    intuition:
      'Trying all triples is cubic and needs a set to remove duplicates. After sorting, fixing nums[i] leaves "find two values summing to −nums[i]" on a sorted suffix, which two pointers solve in linear time. Skipping a value equal to the previous one, for both i and l, guarantees each triplet is produced once.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Sort so every triplet comes out in ascending order, try all i < j < k, and insert matching triplets into a set to drop duplicates. Three nested loops make it O(n³).',
        code: `class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        set<vector<int>> found;
        int n = nums.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                for (int k = j + 1; k < n; k++)
                    if (nums[i] + nums[j] + nums[k] == 0) found.insert({nums[i], nums[j], nums[k]});
        return vector<vector<int>>(found.begin(), found.end());
    }
};`,
        time: 'O(n³)',
        space: 'O(1)',
      },
      {
        title: 'Sort + two pointers',
        idea: 'Sort, then for each i whose value differs from the previous one, run two pointers on the suffix: move l up if the sum is negative, r down if positive. On a hit, record it and advance l past equal values so the same triplet is not found again.',
        code: `class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> result;
        int n = nums.size();
        for (int i = 0; i < n - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int l = i + 1, r = n - 1;
            while (l < r) {
                int sum = nums[i] + nums[l] + nums[r];
                if (sum < 0) l++;
                else if (sum > 0) r--;
                else {
                    result.push_back({nums[i], nums[l], nums[r]});
                    l++;
                    while (l < r && nums[l] == nums[l - 1]) l++;
                }
            }
        }
        return result;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
    ],
    technique: 'Sort, fix one element, two pointers on the rest',
    techniqueDistractors: ['Hash set of all pairwise sums', 'Binary search for the third value', 'Sliding window of three elements'],
    complexityDistractors: ['O(n³) time, O(1) space', 'O(n²) time, O(n²) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (nums[i] == nums[i + 1]) continue;',
        'if (i > 0 && nums[i] == nums[i - 1]) break;',
        'if (i > 0 && nums[i] != nums[i - 1]) continue;',
      ],
      why: 'A first value equal to the previous one would find exactly the same triplets again, so only the first occurrence of each value is used as the anchor.',
    },
  },
  {
    id: 'container-with-most-water',
    num: 11,
    title: 'Container With Most Water',
    url: 'https://leetcode.com/problems/container-with-most-water/',
    difficulty: 'medium',
    pattern: 'two-pointers',
    blind75: true,
    summary:
      'Given heights of vertical lines at positions 0..n−1, pick two lines that, together with the x-axis, hold the most water, and return that area (the shorter line times the distance between them). Example: [1, 8, 6, 2, 5, 4, 8, 3, 7] → 49.',
    concept:
      'Greedy two pointers: start with the widest pair and only ever move the pointer whose move could possibly improve the answer.',
    intuition:
      'The area is limited by the shorter line. Moving the taller line inward can only shrink the width without raising that limit, so every pair it would form with the shorter line is no better. That lets us discard the shorter line instead, which keeps the search to one pass.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Compute the area for every pair of lines and keep the maximum. It is O(n²), and most pairs are provably worse than ones already seen.',
        code: `class Solution {
public:
    int maxArea(vector<int>& height) {
        int n = height.size(), best = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                best = max(best, min(height[i], height[j]) * (j - i));
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Two pointers',
        idea: 'Start with l = 0 and r = n − 1, the widest container. Record its area, then move whichever pointer has the shorter line inward, since that line cannot be part of any better container with the remaining lines.',
        code: `class Solution {
public:
    int maxArea(vector<int>& height) {
        int l = 0, r = height.size() - 1, best = 0;
        while (l < r) {
            best = max(best, min(height[l], height[r]) * (r - l));
            if (height[l] < height[r]) l++;
            else r--;
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Two pointers, move the shorter side inward',
    techniqueDistractors: ['Monotonic stack of heights', 'Prefix maximum from each side', 'Binary search on the width'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['if (height[l] > height[r]) l++;', 'if (height[l] < height[r]) r--;', 'if (l < r) l++;'],
      why: 'The shorter line caps the area of every container it can still form with a narrower partner, so it is the one that can safely be discarded.',
    },
  },
  {
    id: 'trapping-rain-water',
    num: 42,
    title: 'Trapping Rain Water',
    url: 'https://leetcode.com/problems/trapping-rain-water/',
    difficulty: 'hard',
    pattern: 'two-pointers',
    blind75: false,
    summary:
      'Given non-negative bar heights of width 1, compute how many units of rain water are trapped between the bars after it rains. Example: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] → 6.',
    concept:
      'Water above bar i is min(highest bar to its left, highest bar to its right) − height[i]. Two pointers can supply the smaller of those two maxima without storing either.',
    intuition:
      'The naive way recomputes both maxima for every bar; prefix and suffix max arrays fix the time but cost O(n) memory. With pointers at both ends, if height[l] < height[r] then the right side already contains a bar at least as tall as anything on the left so far, so the water at l is decided by leftMax alone. Process that side and move inward.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For each bar, scan left and right for the tallest bars and add min(leftMax, rightMax) − height[i]. Each bar costs O(n), so the total is quadratic, and neighbouring bars repeat almost the same scans.',
        code: `class Solution {
public:
    int trap(vector<int>& height) {
        int n = height.size(), water = 0;
        for (int i = 0; i < n; i++) {
            int leftMax = *max_element(height.begin(), height.begin() + i + 1);
            int rightMax = *max_element(height.begin() + i, height.end());
            water += min(leftMax, rightMax) - height[i];
        }
        return water;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Prefix and suffix maxima',
        idea: 'Precompute leftMax[i] in a forward pass and rightMax[i] in a backward pass, then sum min(leftMax[i], rightMax[i]) − height[i]. Linear time, but two extra arrays even though each bar only needs the smaller of its two maxima.',
        code: `class Solution {
public:
    int trap(vector<int>& height) {
        int n = height.size();
        vector<int> leftMax(n), rightMax(n);
        leftMax[0] = height[0];
        for (int i = 1; i < n; i++) leftMax[i] = max(leftMax[i - 1], height[i]);
        rightMax[n - 1] = height[n - 1];
        for (int i = n - 2; i >= 0; i--) rightMax[i] = max(rightMax[i + 1], height[i]);
        int water = 0;
        for (int i = 0; i < n; i++) water += min(leftMax[i], rightMax[i]) - height[i];
        return water;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two pointers',
        idea: 'Move l and r inward, keeping leftMax and rightMax of the bars passed so far. Always advance the side with the lower bar: its running max is the binding limit, so add runningMax − height there and step inward.',
        code: `class Solution {
public:
    int trap(vector<int>& height) {
        int l = 0, r = height.size() - 1;
        int leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = max(leftMax, height[l]);
                water += leftMax - height[l];
                l++;
            } else {
                rightMax = max(rightMax, height[r]);
                water += rightMax - height[r];
                r--;
            }
        }
        return water;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Two pointers with running left and right maxima',
    techniqueDistractors: ['Monotonic increasing stack of indices', 'Sliding window of maximum width', 'Binary search for the tallest bar'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['water += leftMax - height[r];', 'water += rightMax - height[l];', 'water += height[l] - leftMax;'],
      why: 'On the left branch height[r] is taller, so the right side can hold at least leftMax; the water above bar l is exactly leftMax minus its height.',
    },
  },
];
