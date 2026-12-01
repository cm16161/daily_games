import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'insert-interval',
    num: 57,
    title: 'Insert Interval',
    url: 'https://leetcode.com/problems/insert-interval/',
    difficulty: 'medium',
    pattern: 'intervals',
    blind75: true,
    summary:
      'Given non-overlapping intervals sorted by start and one new interval, insert it and merge anything it overlaps so the list stays sorted and non-overlapping. Example: [[1, 3], [6, 9]] + [2, 5] → [[1, 5], [6, 9]].',
    concept:
      'When the input is already sorted, intervals relative to a new one fall into three contiguous groups: entirely before it, overlapping it, and entirely after it.',
    intuition:
      'Re-sorting and re-merging everything wastes the existing order. Walking left to right, first copy every interval that ends before the new one starts; then absorb every interval that starts no later than the new one ends, widening it; then copy the rest. Each interval is touched once.',
    solutions: [
      {
        title: 'Append, sort and merge',
        idea: 'Add the new interval to the list, sort by start, and run the standard merge sweep. Correct, but the sort costs O(n log n) even though the list was already sorted except for one element.',
        code: `class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> all = intervals;
        all.push_back(newInterval);
        sort(all.begin(), all.end());
        vector<vector<int>> res;
        for (auto& iv : all) {
            if (res.empty() || res.back()[1] < iv[0]) res.push_back(iv);
            else res.back()[1] = max(res.back()[1], iv[1]);
        }
        return res;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'Three-phase linear scan',
        idea: 'Copy intervals ending before newInterval starts. While the next interval starts at or before newInterval ends, they overlap, so widen newInterval to cover it. Push the merged interval, then copy the remainder. One pass, and no extra space besides the output.',
        code: `class Solution {
public:
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        vector<vector<int>> res;
        int i = 0, n = intervals.size();
        while (i < n && intervals[i][1] < newInterval[0]) res.push_back(intervals[i++]);
        while (i < n && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = min(newInterval[0], intervals[i][0]);
            newInterval[1] = max(newInterval[1], intervals[i][1]);
            i++;
        }
        res.push_back(newInterval);
        while (i < n) res.push_back(intervals[i++]);
        return res;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Linear scan: before, overlapping, after',
    techniqueDistractors: ['Binary search for the insert position only', 'Sort by end, then greedy keep', 'Min-heap of interval ends'],
    complexityDistractors: ['O(n log n) time, O(n) space', 'O(log n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 6,
      distractors: [
        'while (i < n && intervals[i][0] < newInterval[1]) {',
        'while (i < n && intervals[i][1] <= newInterval[1]) {',
        'while (i < n && intervals[i][0] <= newInterval[0]) {',
      ],
      why: 'Once earlier intervals are skipped, the next one overlaps exactly when it starts no later than the new interval ends; touching endpoints count as overlapping.',
    },
  },
  {
    id: 'merge-intervals',
    num: 56,
    title: 'Merge Intervals',
    url: 'https://leetcode.com/problems/merge-intervals/',
    difficulty: 'medium',
    pattern: 'intervals',
    blind75: true,
    summary:
      'Given a list of intervals in any order, merge all that overlap (touching counts) and return the resulting non-overlapping intervals. Example: [[1, 3], [2, 6], [8, 10], [15, 18]] → [[1, 6], [8, 10], [15, 18]].',
    concept:
      'Sorting by start time means any interval that overlaps the current merged block must come right after it, so one sweep merges everything.',
    intuition:
      'Without order, any two intervals might overlap, so you keep checking pairs. After sorting by start, the next interval either starts after the current block ends (start a new block) or overlaps it (extend the block\'s end to the larger of the two ends). No later interval can reach back to an earlier, closed block.',
    solutions: [
      {
        title: 'Merge pairs until stable',
        idea: 'Repeatedly look for any two overlapping intervals, replace them with their union, and restart, until no pair overlaps. Each merge costs an O(n²) pair search, so the total is O(n³). Sorting removes the need to compare non-adjacent intervals.',
        code: `class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        vector<vector<int>> res = intervals;
        bool changed = true;
        while (changed) {
            changed = false;
            for (size_t i = 0; i < res.size() && !changed; i++) {
                for (size_t j = i + 1; j < res.size(); j++) {
                    if (res[i][0] <= res[j][1] && res[j][0] <= res[i][1]) {
                        res[i] = {min(res[i][0], res[j][0]), max(res[i][1], res[j][1])};
                        res.erase(res.begin() + j);
                        changed = true;
                        break;
                    }
                }
            }
        }
        return res;
    }
};`,
        time: 'O(n³)',
        space: 'O(n)',
      },
      {
        title: 'Sort by start + sweep',
        idea: 'Sort by start. For each interval, if it starts after the last merged interval ends, append it; otherwise extend the last merged interval\'s end to the max of both ends.',
        code: `class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> res;
        for (auto& iv : intervals) {
            if (res.empty() || res.back()[1] < iv[0]) res.push_back(iv);
            else res.back()[1] = max(res.back()[1], iv[1]);
        }
        return res;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Sort by start, then extend the last merged end',
    techniqueDistractors: ['Sort by end, greedily drop overlaps', 'Min-heap of active end times', 'Union-find over overlapping pairs'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n) time, O(1) space', 'O(n log n) time, O(n²) space'],
    keyLine: {
      line: 7,
      distractors: [
        'else res.back()[1] = iv[1];',
        'else res.back()[1] = min(res.back()[1], iv[1]);',
        'else res.back()[0] = max(res.back()[1], iv[1]);',
      ],
      why: 'An overlapping interval may end before the current block does (it can be nested inside), so the block\'s end becomes the larger of the two ends.',
    },
  },
  {
    id: 'non-overlapping-intervals',
    num: 435,
    title: 'Non-overlapping Intervals',
    url: 'https://leetcode.com/problems/non-overlapping-intervals/',
    difficulty: 'medium',
    pattern: 'intervals',
    blind75: true,
    summary:
      'Return the minimum number of intervals to remove so the remaining ones do not overlap (intervals that only touch are fine). Example: [[1, 2], [2, 3], [3, 4], [1, 3]] → 1 (remove [1, 3]).',
    concept:
      'Interval scheduling: greedily keeping the interval that ends earliest maximises how many non-overlapping intervals fit, and removals = total - kept.',
    intuition:
      'Minimising removals is maximising the intervals you keep. Among intervals that could come next, the one ending earliest leaves the most room for everything after it, so choosing it is never worse (an exchange argument). Sort by end, keep each interval that starts at or after the last kept end, and count the rest as removed.',
    solutions: [
      {
        title: 'Sort + DP (longest chain)',
        idea: 'Sort by start. keep[i] is the largest non-overlapping chain ending with interval i, the best keep[j] + 1 over earlier j that end by the time i starts. The answer is n minus the best chain. This is O(n²); the greedy observation that the earliest end is always a safe choice removes the inner loop.',
        code: `class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        int n = intervals.size(), best = 0;
        vector<int> keep(n, 1);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < i; j++)
                if (intervals[j][1] <= intervals[i][0]) keep[i] = max(keep[i], keep[j] + 1);
            best = max(best, keep[i]);
        }
        return n - best;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Greedy by earliest end',
        idea: 'Sort by end. Track the end of the last kept interval. If the next interval starts at or after it, keep it and update the end; otherwise it overlaps and is removed.',
        code: `class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[1] < b[1];
        });
        int removed = 0, end = INT_MIN;
        for (auto& iv : intervals) {
            if (iv[0] >= end) end = iv[1];
            else removed++;
        }
        return removed;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy: sort by end, keep the earliest finisher',
    techniqueDistractors: ['Greedy: sort by start, keep the longest', 'Merge overlaps, then count merges', 'Min-heap of start times'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['if (iv[0] > end) end = iv[1];', 'if (iv[1] >= end) end = iv[1];', 'if (iv[0] >= end) end = iv[0];'],
      why: 'An interval that starts at or after the last kept end does not overlap (touching is allowed), so keep it and its end becomes the new boundary.',
    },
  },
  {
    id: 'meeting-rooms',
    num: 252,
    title: 'Meeting Rooms',
    url: 'https://leetcode.com/problems/meeting-rooms/',
    difficulty: 'easy',
    pattern: 'intervals',
    blind75: true,
    summary:
      'Given meeting time intervals [start, end), decide whether one person could attend all of them, i.e. no two overlap. Example: [[0, 30], [5, 10], [15, 20]] → false; [[7, 10], [2, 4]] → true.',
    concept:
      'After sorting by start, an overlap anywhere implies an overlap between some pair of neighbours, so only adjacent intervals need checking.',
    intuition:
      'Checking every pair is quadratic. Once meetings are sorted by start, if a meeting overlaps any earlier one, it also overlaps the one right before it, since that one starts latest among them. So one pass comparing each start with the previous end suffices.',
    solutions: [
      {
        title: 'Check every pair',
        idea: 'Two meetings overlap when each starts before the other ends. Test all pairs: O(n²). Sorting by start means only neighbours can be the first to clash.',
        code: `class Solution {
public:
    bool canAttendMeetings(vector<vector<int>>& intervals) {
        int n = intervals.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                if (intervals[i][0] < intervals[j][1] && intervals[j][0] < intervals[i][1]) return false;
        return true;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sort by start + neighbour check',
        idea: 'Sort by start time and verify that each meeting starts no earlier than the previous one ends.',
        code: `class Solution {
public:
    bool canAttendMeetings(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        for (size_t i = 1; i < intervals.size(); i++)
            if (intervals[i][0] < intervals[i - 1][1]) return false;
        return true;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Sort by start, compare adjacent meetings',
    techniqueDistractors: ['Min-heap of meeting end times', 'Hash set of occupied minutes', 'Sort by length, check nesting'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(n) space'],
    keyLine: {
      line: 5,
      distractors: [
        'if (intervals[i][0] <= intervals[i - 1][1]) return false;',
        'if (intervals[i][1] < intervals[i - 1][1]) return false;',
        'if (intervals[i][0] < intervals[i - 1][0]) return false;',
      ],
      why: 'A clash means this meeting starts strictly before the previous one ends; a meeting starting exactly when the last ends is fine.',
    },
  },
  {
    id: 'meeting-rooms-ii',
    num: 253,
    title: 'Meeting Rooms II',
    url: 'https://leetcode.com/problems/meeting-rooms-ii/',
    difficulty: 'medium',
    pattern: 'intervals',
    blind75: true,
    summary:
      'Given meeting intervals [start, end), return the minimum number of rooms needed to host them all. Example: [[0, 30], [5, 10], [15, 20]] → 2.',
    concept:
      'The rooms needed equal the maximum number of meetings in progress at once, which a sweep over sorted start and end times computes.',
    intuition:
      'Which meeting uses which room does not matter, only how many are running. Sort all starts and all ends separately and sweep the starts in order: if the earliest unused end is at or before this start, some meeting has finished and its room is reused; otherwise a new room is needed.',
    solutions: [
      {
        title: 'Count overlaps at each start',
        idea: 'The peak overlap always occurs at some meeting\'s start time, so for each start count the meetings running at that moment and take the maximum. O(n²). Processing meetings in start order avoids recounting from scratch.',
        code: `class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        int best = 0;
        for (auto& a : intervals) {
            int count = 0;
            for (auto& b : intervals)
                if (b[0] <= a[0] && a[0] < b[1]) count++;
            best = max(best, count);
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sort by start + min-heap of ends',
        idea: 'Process meetings by start time, keeping a min-heap of the end times of rooms in use. If the earliest end is at or before the new start, reuse that room (pop); push the new end either way. The heap size is the answer. This already hits O(n log n), but the heap only tracks counts, so two sorted arrays do the same job more simply.',
        code: `class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        priority_queue<int, vector<int>, greater<int>> ends;
        for (auto& iv : intervals) {
            if (!ends.empty() && ends.top() <= iv[0]) ends.pop();
            ends.push(iv[1]);
        }
        return ends.size();
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'Sorted starts and ends sweep',
        idea: 'Sort starts and ends independently. For each start, if it comes before the earliest end not yet used, open a new room; otherwise a meeting has finished, so advance the end pointer and reuse its room.',
        code: `class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        vector<int> starts, ends;
        for (auto& iv : intervals) {
            starts.push_back(iv[0]);
            ends.push_back(iv[1]);
        }
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());
        int rooms = 0, e = 0;
        for (int s : starts) {
            if (s < ends[e]) rooms++;
            else e++;
        }
        return rooms;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Sweep over separately sorted starts and ends',
    techniqueDistractors: ['Sort by end, greedily drop overlaps', 'Merge intervals, count the blocks', 'Binary search on the room count'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 12,
      distractors: ['if (s <= ends[e]) rooms++;', 'if (s > ends[e]) rooms++;', 'if (s < starts[e]) rooms++;'],
      why: 'A start strictly before the earliest pending end means every room is still busy; a meeting ending exactly at s frees its room in time.',
    },
  },
  {
    id: 'minimum-interval-to-include-each-query',
    num: 1851,
    title: 'Minimum Interval to Include Each Query',
    url: 'https://leetcode.com/problems/minimum-interval-to-include-each-query/',
    difficulty: 'hard',
    pattern: 'intervals',
    blind75: false,
    summary:
      'For each query point, return the size (right - left + 1) of the smallest interval that contains it, or -1 if none does. Example: intervals [[1, 4], [2, 4], [3, 6], [4, 4]], queries [2, 3, 4, 5] → [3, 3, 1, 4].',
    concept:
      'Offline query processing: sort queries and intervals together and sweep, maintaining a heap of the intervals currently "open" ordered by size.',
    intuition:
      'Checking every interval for every query is O(n·q). Answer queries in increasing order instead: as the query point moves right, intervals whose left edge has been passed become candidates (push them by size), and candidates whose right edge is behind the query can never help any later query either, so they are popped lazily. The heap top is then the smallest interval containing the query.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For each query, scan all intervals and keep the smallest one that contains it. O(n·q). Sorting queries means the set of candidate intervals changes incrementally, which a heap can maintain.',
        code: `class Solution {
public:
    vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {
        vector<int> res;
        for (int q : queries) {
            int best = -1;
            for (auto& iv : intervals) {
                if (iv[0] <= q && q <= iv[1]) {
                    int len = iv[1] - iv[0] + 1;
                    if (best == -1 || len < best) best = len;
                }
            }
            res.push_back(best);
        }
        return res;
    }
};`,
        time: 'O(n·q)',
        space: 'O(1)',
      },
      {
        title: 'Sort + sweep with a min-heap',
        idea: 'Sort intervals by left edge and query indices by value. For each query in order, push every interval starting at or before it as (size, right). Then pop heap tops whose right edge is before the query; they have expired for good. The remaining top, if any, is the answer, written back at the query\'s original index.',
        code: `class Solution {
public:
    vector<int> minInterval(vector<vector<int>>& intervals, vector<int>& queries) {
        sort(intervals.begin(), intervals.end());
        vector<int> order(queries.size());
        iota(order.begin(), order.end(), 0);
        sort(order.begin(), order.end(), [&](int a, int b) { return queries[a] < queries[b]; });
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> heap;
        vector<int> res(queries.size(), -1);
        size_t i = 0;
        for (int idx : order) {
            int q = queries[idx];
            while (i < intervals.size() && intervals[i][0] <= q) {
                heap.push({intervals[i][1] - intervals[i][0] + 1, intervals[i][1]});
                i++;
            }
            while (!heap.empty() && heap.top().second < q) heap.pop();
            if (!heap.empty()) res[idx] = heap.top().first;
        }
        return res;
    }
};`,
        time: 'O(n log n + q log q)',
        space: 'O(n + q)',
      },
    ],
    technique: 'Offline sweep with a min-heap keyed by size',
    techniqueDistractors: ['Binary search each query in sorted intervals', 'Merge intervals, then binary search', 'Segment tree over interval lengths'],
    complexityDistractors: ['O(n·q) time, O(1) space', 'O(q log n) time, O(1) space', 'O((n + q) log n) time, O(1) space'],
    keyLine: {
      line: 16,
      distractors: [
        'while (!heap.empty() && heap.top().second <= q) heap.pop();',
        'while (!heap.empty() && heap.top().first < q) heap.pop();',
        'if (!heap.empty() && heap.top().second < q) heap.pop();',
      ],
      why: 'An interval whose right edge is before q cannot contain q or any later query, so every such interval at the top is discarded; one ending exactly at q still contains it.',
    },
  },
];
