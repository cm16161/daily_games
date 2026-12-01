import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'contains-duplicate',
    num: 217,
    title: 'Contains Duplicate',
    url: 'https://leetcode.com/problems/contains-duplicate/',
    difficulty: 'easy',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given an integer array, return true if any value appears at least twice, and false if every element is distinct. Example: [1, 2, 3, 1] → true; [1, 2, 3, 4] → false.',
    concept:
      'A hash set gives O(1) average membership tests, so "have I seen this before?" can be answered for each element as you scan.',
    intuition:
      'Comparing every pair is wasteful: each element only needs to know whether its value appeared earlier. Sorting puts equal values next to each other; a hash set remembers what came before without reordering anything.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Compare every pair (i, j) with i < j. Correct, but the number of pairs grows quadratically.',
        code: `class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        int n = nums.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sorting',
        idea: 'After sorting, duplicates are adjacent, so one pass comparing neighbours is enough. The sort dominates the cost (and it modifies the input).',
        code: `class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        for (size_t i = 1; i < nums.size(); i++)
            if (nums[i] == nums[i - 1]) return true;
        return false;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Hash set',
        idea: 'Scan once, keeping every value seen so far in an unordered_set. If the current value is already there, it is a duplicate. insert() returns whether the value was new, so one call does both the check and the insert.',
        code: `class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums) {
            if (!seen.insert(x).second) return true;
        }
        return false;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Hash set of values seen so far',
    techniqueDistractors: ['Two pointers from both ends', 'Sliding window of size k', 'Binary search on a sorted copy'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n²) time, O(1) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'if (seen.count(x) == 0) return true;',
        'if (seen.insert(x).second) return true;',
        'if (seen.find(x) == seen.end()) return false;',
      ],
      why: 'insert() returns a pair whose .second is false when the value was already present, so negating it detects the duplicate and records the value in one step.',
    },
  },
  {
    id: 'valid-anagram',
    num: 242,
    title: 'Valid Anagram',
    url: 'https://leetcode.com/problems/valid-anagram/',
    difficulty: 'easy',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given two lowercase strings s and t, decide whether t uses exactly the same letters as s, each the same number of times, just rearranged. Example: s = "anagram", t = "nagaram" → true; s = "rat", t = "car" → false.',
    concept:
      'Two strings are anagrams exactly when their letter-frequency counts match, and with a small fixed alphabet those counts fit in a plain array indexed by letter.',
    intuition:
      'Order does not matter, only how many of each letter there are. Sorting both strings throws the order away but costs n log n; counting does the same job in one pass. Adding for s and subtracting for t means a single 26-slot array must end at all zeros.',
    solutions: [
      {
        title: 'Sorting',
        idea: 'Sort both strings and compare them: anagrams become identical once their letters are in order. Simple, but sorting costs O(n log n) when all we need are the letter counts.',
        code: `class Solution {
public:
    bool isAnagram(string s, string t) {
        sort(s.begin(), s.end());
        sort(t.begin(), t.end());
        return s == t;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Hash map of counts',
        idea: 'Count each character of s in a hash map, then decrement for each character of t; if any count drops below zero, t has a letter s lacks. Linear, but hashing has overhead that a fixed alphabet makes unnecessary.',
        code: `class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        unordered_map<char, int> count;
        for (char c : s) count[c]++;
        for (char c : t)
            if (--count[c] < 0) return false;
        return true;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Counting array',
        idea: 'Use a 26-slot array: add 1 for each letter of s and subtract 1 for the matching position in t, in the same loop. The strings are anagrams exactly when every slot ends at zero.',
        code: `class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        int count[26] = {0};
        for (size_t i = 0; i < s.size(); i++) {
            count[s[i] - 'a']++;
            count[t[i] - 'a']--;
        }
        for (int c : count)
            if (c != 0) return false;
        return true;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Fixed-size letter count array',
    techniqueDistractors: ['Two pointers from both ends', 'Sliding window over s', 'Hash set of seen letters'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ["count[t[i] - 'a']++;", "count[s[i] - 'a']--;", "count[t[i - 1] - 'a']--;"],
      why: 'Each letter of t cancels one occurrence of the same letter from s, so the counts return to zero only if both strings hold the same multiset of letters.',
    },
  },
  {
    id: 'two-sum',
    num: 1,
    title: 'Two Sum',
    url: 'https://leetcode.com/problems/two-sum/',
    difficulty: 'easy',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given an integer array and a target, return the indices of the two different elements that add up to the target; exactly one such pair exists. Example: nums = [2, 7, 11, 15], target = 9 → [0, 1].',
    concept:
      'A hash map from value to index turns "is there an earlier element equal to target − x?" into an O(1) lookup, the classic complement trick.',
    intuition:
      'For each element x the partner is fully determined: it must be target − x. So instead of trying every partner, remember the values seen so far with their indices and ask the map for the complement. Checking before inserting stops an element pairing with itself.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Try every pair i < j and return the first whose sum hits the target. Correct, but quadratic: for each element we scan all others looking for one specific value.',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int n = nums.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (nums[i] + nums[j] == target) return {i, j};
        return {};
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sort indices + two pointers',
        idea: 'Sort the indices by value, then walk pointers inward from both ends: a sum that is too small moves the left pointer up, too large moves the right one down. Sorting costs O(n log n) and we must sort indices, not values, to report original positions.',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        int n = nums.size();
        vector<int> idx(n);
        iota(idx.begin(), idx.end(), 0);
        sort(idx.begin(), idx.end(), [&](int a, int b) { return nums[a] < nums[b]; });
        int l = 0, r = n - 1;
        while (l < r) {
            int sum = nums[idx[l]] + nums[idx[r]];
            if (sum == target) return {idx[l], idx[r]};
            if (sum < target) l++;
            else r--;
        }
        return {};
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'One-pass hash map',
        idea: 'Scan once with a map from value to index. For each nums[i], look up target − nums[i]; if it is there, that earlier index and i are the answer. Otherwise record nums[i] → i and move on.',
        code: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> indexOf;
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = indexOf.find(target - nums[i]);
            if (it != indexOf.end()) return {it->second, i};
            indexOf[nums[i]] = i;
        }
        return {};
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Hash map of value to index (complement lookup)',
    techniqueDistractors: ['Binary search for each complement', 'Sliding window over the array', 'Prefix sums with a running total'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n²) time, O(1) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'auto it = indexOf.find(nums[i] - target);',
        'auto it = indexOf.find(target + nums[i]);',
        'auto it = indexOf.find(nums[i]);',
      ],
      why: 'The only value that can pair with nums[i] is target − nums[i], so we look up exactly that complement among the earlier elements.',
    },
  },
  {
    id: 'group-anagrams',
    num: 49,
    title: 'Group Anagrams',
    url: 'https://leetcode.com/problems/group-anagrams/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given a list of lowercase strings, partition them into groups where every string in a group is a rearrangement of the others; groups can be returned in any order. Example: ["eat", "tea", "tan", "ate", "nat", "bat"] → [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]].',
    concept:
      'Grouping by a canonical key: map every string to a signature that is identical for all its anagrams, then bucket strings by that signature in a hash map.',
    intuition:
      'Comparing each string against every group is quadratic. If all anagrams produce the same key, one hash map lookup puts each string in its group. Sorting the letters gives such a key in O(k log k); a 26-letter count gives one in O(k).',
    solutions: [
      {
        title: 'Brute force',
        idea: 'Keep a list of groups and compare each new string with the first member of every group using a letter count, appending it where it matches or starting a new group. With n strings this is O(n²) comparisons of length k.',
        code: `class Solution {
    bool sameLetters(const string& a, const string& b) {
        if (a.size() != b.size()) return false;
        int count[26] = {0};
        for (char c : a) count[c - 'a']++;
        for (char c : b)
            if (--count[c - 'a'] < 0) return false;
        return true;
    }

public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        vector<vector<string>> groups;
        for (const string& s : strs) {
            bool placed = false;
            for (auto& g : groups) {
                if (sameLetters(g[0], s)) {
                    g.push_back(s);
                    placed = true;
                    break;
                }
            }
            if (!placed) groups.push_back({s});
        }
        return groups;
    }
};`,
        time: 'O(n²·k)',
        space: 'O(n·k)',
      },
      {
        title: 'Sorted string as key',
        idea: 'Sort each string\'s letters to get its key ("eat", "tea" and "ate" all become "aet") and append the string to map[key]. One lookup per string, but each sort costs O(k log k).',
        code: `class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& s : strs) {
            string key = s;
            sort(key.begin(), key.end());
            groups[key].push_back(s);
        }
        vector<vector<string>> result;
        for (auto& [key, group] : groups) result.push_back(move(group));
        return result;
    }
};`,
        time: 'O(n·k log k)',
        space: 'O(n·k)',
      },
      {
        title: 'Letter counts as key',
        idea: 'Build the key from letter counts instead: a 26-character string where position i holds how many times letter i appears. Building it is O(k), and two strings share it exactly when they are anagrams.',
        code: `class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& s : strs) {
            // Counts fit in a char because each string has at most 100 letters.
            string key(26, 0);
            for (char c : s) key[c - 'a']++;
            groups[key].push_back(s);
        }
        vector<vector<string>> result;
        for (auto& [key, group] : groups) result.push_back(move(group));
        return result;
    }
};`,
        time: 'O(n·k)',
        space: 'O(n·k)',
      },
    ],
    technique: 'Hash map keyed by letter-count signature',
    techniqueDistractors: ['Union-find over similar strings', 'Trie of all the strings', 'Sorting the whole list once'],
    complexityDistractors: ['O(n·k log k) time, O(n·k) space', 'O(n²·k) time, O(n·k) space', 'O(n·k) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ["for (char c : s) key[c]++;", "for (char c : s) key[c - 'a'] = 1;", 'for (char c : s) key += c;'],
      why: 'Incrementing the slot for each letter turns the string into its letter-count signature, which is identical for all anagrams and different for everything else.',
    },
  },
  {
    id: 'top-k-frequent-elements',
    num: 347,
    title: 'Top K Frequent Elements',
    url: 'https://leetcode.com/problems/top-k-frequent-elements/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given an integer array and k, return the k values that occur most often, in any order; the answer is guaranteed to be unique. Example: nums = [1, 1, 1, 2, 2, 3], k = 2 → [1, 2].',
    concept:
      'Count with a hash map, then select by frequency. Because a frequency can never exceed n, frequencies can index an array of buckets, which is bucket sort.',
    intuition:
      'Sorting all distinct values by count is more work than needed, since we only want the top k. A size-k min-heap avoids a full sort, but the real shortcut is that counts are integers in [1, n]: drop each value into bucket[count] and read buckets from n downwards until k values are collected.',
    solutions: [
      {
        title: 'Count + sort',
        idea: 'Count occurrences in a hash map, copy (count, value) pairs into a vector, sort it descending and take the first k. Sorting every distinct value costs O(n log n) even though we only need k of them.',
        code: `class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        for (int x : nums) freq[x]++;
        vector<pair<int, int>> byCount;
        for (auto& [x, c] : freq) byCount.push_back({c, x});
        sort(byCount.rbegin(), byCount.rend());
        vector<int> result;
        for (int i = 0; i < k; i++) result.push_back(byCount[i].second);
        return result;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'Min-heap of size k',
        idea: 'Push (count, value) pairs into a min-heap and pop whenever it grows past k, so it always holds the k most frequent seen so far. This brings the cost to O(n log k), but counts are bounded by n, which allows avoiding comparisons altogether.',
        code: `class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        for (int x : nums) freq[x]++;
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
        for (auto& [x, c] : freq) {
            heap.push({c, x});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<int> result;
        while (!heap.empty()) {
            result.push_back(heap.top().second);
            heap.pop();
        }
        return result;
    }
};`,
        time: 'O(n log k)',
        space: 'O(n)',
      },
      {
        title: 'Bucket sort by frequency',
        idea: 'After counting, put each value into buckets[count], where buckets has n + 1 slots. Walk the buckets from the highest count down, collecting values until k have been taken. Every step is linear.',
        code: `class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        for (int x : nums) freq[x]++;
        vector<vector<int>> buckets(nums.size() + 1);
        for (auto& [x, c] : freq) buckets[c].push_back(x);
        vector<int> result;
        for (int c = nums.size(); c > 0 && (int)result.size() < k; c--)
            for (int x : buckets[c]) result.push_back(x);
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Bucket sort indexed by frequency',
    techniqueDistractors: ['Quickselect on the raw array', 'Max-heap of all elements', 'Two pointers on a sorted copy'],
    complexityDistractors: ['O(n log k) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'for (auto& [x, c] : freq) buckets[x].push_back(c);',
        'for (auto& [x, c] : freq) buckets[c - 1].push_back(x);',
        'for (auto& [x, c] : freq) buckets[nums.size() - c].push_back(x);',
      ],
      why: 'Using the count as the bucket index sorts values by frequency without comparisons, so reading buckets from n downwards yields the most frequent values first.',
    },
  },
  {
    id: 'encode-and-decode-strings',
    num: 271,
    title: 'Encode and Decode Strings',
    url: 'https://leetcode.com/problems/encode-and-decode-strings/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Design encode, which packs a list of strings into one string, and decode, which recovers the exact original list; the strings may contain any character, including any delimiter you might pick. Example: ["neet", "code"] → some string → ["neet", "code"].',
    concept:
      'Length-prefix framing: write each item\'s length before its bytes so the reader knows exactly how far to read, as many network protocols do. No character needs to be reserved.',
    intuition:
      'A plain separator fails as soon as a string contains it. Escaping fixes that but forces the decoder to inspect every character for escapes. Writing "length#" in front of each string tells the decoder where the string ends, so whatever the payload contains, including "#" or digits, is copied blindly.',
    solutions: [
      {
        title: 'Delimiter with escaping',
        idea: 'End every string with "#" and put an escape character "/" before any "#" or "/" inside a string. The decoder treats the character after "/" literally and splits on unescaped "#". It works, but every character must be examined and the encoded form can nearly double in size.',
        code: `class Codec {
public:
    string encode(vector<string>& strs) {
        string out;
        for (const string& s : strs) {
            for (char c : s) {
                if (c == '#' || c == '/') out += '/';
                out += c;
            }
            out += '#';
        }
        return out;
    }

    vector<string> decode(string s) {
        vector<string> strs;
        string cur;
        for (size_t i = 0; i < s.size(); i++) {
            if (s[i] == '/') {
                cur += s[++i];
            } else if (s[i] == '#') {
                strs.push_back(cur);
                cur.clear();
            } else {
                cur += s[i];
            }
        }
        return strs;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Length prefix',
        idea: 'Encode each string as its length, a "#", then the raw string. To decode, find the next "#" from the current position, parse the number before it, take exactly that many characters after it, and jump past them.',
        code: `class Codec {
public:
    string encode(vector<string>& strs) {
        string out;
        for (const string& s : strs) out += to_string(s.size()) + '#' + s;
        return out;
    }

    vector<string> decode(string s) {
        vector<string> strs;
        size_t i = 0;
        while (i < s.size()) {
            size_t hash = s.find('#', i);
            int len = stoi(s.substr(i, hash - i));
            strs.push_back(s.substr(hash + 1, len));
            i = hash + 1 + len;
        }
        return strs;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Length-prefixed framing',
    techniqueDistractors: ['Single reserved delimiter character', 'Base64-encoding every string', 'Fixed-width padding per string'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 15,
      distractors: ['i = hash + len;', 'i = i + 1 + len;', 'i = hash + 1;'],
      why: 'The string starts right after the "#" and is len characters long, so the next length field begins at hash + 1 + len.',
    },
  },
  {
    id: 'product-of-array-except-self',
    num: 238,
    title: 'Product of Array Except Self',
    url: 'https://leetcode.com/problems/product-of-array-except-self/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given an integer array, build an output array where each position holds the product of every other element, without using division and in O(n) time. Example: [1, 2, 3, 4] → [24, 12, 8, 6].',
    concept:
      'Prefix and suffix products: the product of everything except i splits into the product of everything left of i times the product of everything right of i.',
    intuition:
      'Recomputing each product from scratch repeats work. Products to the left of i can be built incrementally from those to the left of i − 1, and the same holds from the right. Storing the left products in the output and multiplying in a running right product on a backwards pass needs no extra arrays.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For each index, multiply all the other elements. Each answer takes O(n), so the total is quadratic even though neighbouring answers share almost all of their factors.',
        code: `class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n, 1);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (i != j) answer[i] *= nums[j];
        return answer;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Prefix and suffix arrays',
        idea: 'prefix[i] is the product of nums[0..i−1] and suffix[i] the product of nums[i+1..n−1], each built in one pass from the previous entry. The answer is prefix[i] · suffix[i]. Linear time, but two extra arrays where the output array could do the job.',
        code: `class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> prefix(n, 1), suffix(n, 1), answer(n);
        for (int i = 1; i < n; i++) prefix[i] = prefix[i - 1] * nums[i - 1];
        for (int i = n - 2; i >= 0; i--) suffix[i] = suffix[i + 1] * nums[i + 1];
        for (int i = 0; i < n; i++) answer[i] = prefix[i] * suffix[i];
        return answer;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Output array + running suffix',
        idea: 'Fill the output with prefix products on a forward pass. Then walk backwards with a single variable holding the product of everything to the right, multiplying it into each slot before folding nums[i] into it.',
        code: `class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> answer(n, 1);
        for (int i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= suffix;
            suffix *= nums[i];
        }
        return answer;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Prefix products with a running suffix product',
    techniqueDistractors: ['Total product divided by each element', 'Two pointers moving toward the middle', 'Monotonic stack of partial products'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'for (int i = 1; i < n; i++) answer[i] = answer[i - 1] * nums[i];',
        'for (int i = 0; i < n; i++) answer[i] = answer[i - 1] * nums[i - 1];',
        'for (int i = 1; i < n; i++) answer[i] = nums[i - 1];',
      ],
      why: 'The product of everything left of i is the product left of i − 1 times nums[i − 1], so each prefix extends the previous one by exactly one factor.',
    },
  },
  {
    id: 'valid-sudoku',
    num: 36,
    title: 'Valid Sudoku',
    url: 'https://leetcode.com/problems/valid-sudoku/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: false,
    summary:
      'Given a partly filled 9×9 Sudoku grid (empty cells are "."), decide whether the filled cells break any rule: no digit may repeat within a row, a column or a 3×3 box. The puzzle need not be solvable. Example: a grid with two 8s in its first column → false.',
    concept:
      'Per-group "seen" sets: each row, column and box keeps its own record of digits, and a cell\'s box is found with the index formula (r / 3) · 3 + c / 3.',
    intuition:
      'Each filled cell belongs to exactly one row, one column and one box, so a single scan can check all three memberships at once. A 9-bit mask per group is a compact set: bit d is set once digit d has appeared, and finding it already set means a repeat.',
    solutions: [
      {
        title: 'Check each unit separately',
        idea: 'For each i, validate row i, column i and box i with fresh boolean arrays, mapping the j-th cell of box i to its coordinates. Correct and constant-size, but it touches every cell three times and the box coordinate arithmetic is easy to get wrong.',
        code: `class Solution {
    static bool seenBefore(bool seen[], char ch) {
        if (ch == '.') return false;
        if (seen[ch - '1']) return true;
        seen[ch - '1'] = true;
        return false;
    }

public:
    bool isValidSudoku(vector<vector<char>>& board) {
        for (int i = 0; i < 9; i++) {
            bool row[9] = {}, col[9] = {}, box[9] = {};
            for (int j = 0; j < 9; j++) {
                if (seenBefore(row, board[i][j])) return false;
                if (seenBefore(col, board[j][i])) return false;
                if (seenBefore(box, board[3 * (i / 3) + j / 3][3 * (i % 3) + j % 3])) return false;
            }
        }
        return true;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Single pass with bitmasks',
        idea: 'Keep 9 bitmasks each for rows, columns and boxes. Visit every cell once, compute its box index, and reject if the digit\'s bit is already set in any of its three masks; otherwise set it in all three.',
        code: `class Solution {
public:
    bool isValidSudoku(vector<vector<char>>& board) {
        int rows[9] = {0}, cols[9] = {0}, boxes[9] = {0};
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;
                int bit = 1 << (board[r][c] - '1');
                int b = (r / 3) * 3 + c / 3;
                if ((rows[r] & bit) || (cols[c] & bit) || (boxes[b] & bit)) return false;
                rows[r] |= bit;
                cols[c] |= bit;
                boxes[b] |= bit;
            }
        }
        return true;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
    ],
    technique: 'Per-row, column and box seen-sets (bitmasks)',
    techniqueDistractors: ['Backtracking to solve the grid', 'Sorting each row and column', 'Union-find over equal digits'],
    complexityDistractors: ['O(n³) time, O(n) space', 'O(n²) time, O(n²) space', 'O(n⁴) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['int b = r / 3 + c / 3;', 'int b = (r % 3) * 3 + c % 3;', 'int b = r * 3 + c / 3;'],
      why: 'r / 3 picks the band of boxes and c / 3 the box within it, so (r / 3) · 3 + c / 3 numbers the nine boxes 0 to 8 uniquely.',
    },
  },
  {
    id: 'longest-consecutive-sequence',
    num: 128,
    title: 'Longest Consecutive Sequence',
    url: 'https://leetcode.com/problems/longest-consecutive-sequence/',
    difficulty: 'medium',
    pattern: 'arrays-hashing',
    blind75: true,
    summary:
      'Given an unsorted integer array, return the length of the longest run of consecutive integers that can be formed from its values, in O(n) time. Example: [100, 4, 200, 1, 3, 2] → 4 (the run 1, 2, 3, 4).',
    concept:
      'A hash set for O(1) membership, plus only starting work at the beginning of each run, so every value is visited a constant number of times.',
    intuition:
      'Counting upward from every value repeats the same runs over and over. A value x starts a run only if x − 1 is absent; from those starts alone, walk x + 1, x + 2, … in the set. Each value is then stepped over once by the run it belongs to, which makes the whole scan linear.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For every value x, keep searching the array for x + 1, x + 2, … and record the longest run. Each search is linear, and runs are rediscovered from every one of their members.',
        code: `class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        int best = 0;
        for (int x : nums) {
            int length = 1;
            while (find(nums.begin(), nums.end(), x + length) != nums.end()) length++;
            best = max(best, length);
        }
        return best;
    }
};`,
        time: 'O(n³)',
        space: 'O(1)',
      },
      {
        title: 'Sorting',
        idea: 'Sort, then scan once: skip duplicates, extend the current run when a value is one more than the previous, and reset otherwise. Simple, but the sort makes it O(n log n) when the problem asks for linear time.',
        code: `class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        if (nums.empty()) return 0;
        sort(nums.begin(), nums.end());
        int best = 1, length = 1;
        for (size_t i = 1; i < nums.size(); i++) {
            if (nums[i] == nums[i - 1]) continue;
            if (nums[i] == nums[i - 1] + 1) length++;
            else length = 1;
            best = max(best, length);
        }
        return best;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Hash set, count from run starts',
        idea: 'Put all values in a hash set. For each distinct value with no predecessor in the set, count how far the run extends upwards. Iterating over the set rather than the array means duplicates cannot repeat the counting.',
        code: `class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> values(nums.begin(), nums.end());
        int best = 0;
        for (int x : values) {
            if (values.count(x - 1)) continue;
            int length = 1;
            while (values.count(x + length)) length++;
            best = max(best, length);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Hash set, extending only from run starts',
    techniqueDistractors: ['Sort then scan adjacent values', 'Sliding window over sorted values', 'Min-heap popping in order'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n²) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'if (values.count(x + 1)) continue;',
        'if (!values.count(x - 1)) continue;',
        'if (values.count(x)) continue;',
      ],
      why: 'Skipping any value whose predecessor exists means counting starts only at the smallest member of each run, so no run is walked more than once.',
    },
  },
];
