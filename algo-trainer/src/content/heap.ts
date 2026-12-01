import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'kth-largest-element-in-a-stream',
    num: 703,
    title: 'Kth Largest Element in a Stream',
    url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
    difficulty: 'easy',
    pattern: 'heap',
    blind75: false,
    summary:
      'Design a class that is given k and some starting numbers, then receives numbers one at a time and, after each, returns the k-th largest value seen so far. Example: k = 3, start [4, 5, 8, 2]; add(3) → 4, add(5) → 5, add(10) → 5.',
    concept:
      'A min-heap capped at size k holds exactly the k largest values seen, and its root is the smallest of them: the k-th largest overall.',
    intuition:
      'Values smaller than the current k-th largest can never matter again, because the k-th largest only ever rises as more numbers arrive. So only the top k values need to be stored. Among those, the one we report is the smallest, which a min-heap exposes at its root; a new value pushes in and the smallest is evicted if there are more than k.',
    solutions: [
      {
        title: 'Sorted array',
        idea: 'Keep every value in a sorted vector, inserting each new one at its lower_bound position, and read the element k places from the end. Finding the slot is O(log n) but shifting elements makes each add O(n), and it stores values that can never be the answer again.',
        code: `class KthLargest {
    int k;
    vector<int> sorted;
public:
    KthLargest(int k, vector<int>& nums) : k(k), sorted(nums) {
        sort(sorted.begin(), sorted.end());
    }

    int add(int val) {
        sorted.insert(lower_bound(sorted.begin(), sorted.end(), val), val);
        return sorted[sorted.size() - k];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Min-heap of size k',
        idea: 'Keep a min-heap of at most k values. On add, push the value and, if the heap now holds k + 1 values, pop the smallest. The root is then the k-th largest. Each add is O(log k) and memory stays O(k).',
        code: `class KthLargest {
    int k;
    priority_queue<int, vector<int>, greater<int>> heap;
public:
    KthLargest(int k, vector<int>& nums) : k(k) {
        for (int x : nums) add(x);
    }

    int add(int val) {
        heap.push(val);
        if ((int)heap.size() > k) heap.pop();
        return heap.top();
    }
};`,
        time: 'O(log k)',
        space: 'O(k)',
      },
    ],
    technique: 'Min-heap holding the k largest values',
    techniqueDistractors: [
      'Max-heap holding every value seen',
      'Monotonic deque of recent values',
      'Sorted array with binary insertion',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(log n) time, O(n) space', 'O(k) time, O(k) space'],
    keyLine: {
      line: 10,
      distractors: [
        'if ((int)heap.size() >= k) heap.pop();',
        'if ((int)heap.size() < k) heap.pop();',
        'if ((int)heap.size() > k + 1) heap.pop();',
      ],
      why: 'The heap must hold exactly the k largest values, so it is trimmed only once it exceeds k; then its root is the k-th largest.',
    },
  },
  {
    id: 'last-stone-weight',
    num: 1046,
    title: 'Last Stone Weight',
    url: 'https://leetcode.com/problems/last-stone-weight/',
    difficulty: 'easy',
    pattern: 'heap',
    blind75: false,
    summary:
      'Repeatedly take the two heaviest stones and smash them: equal stones both vanish, otherwise one stone of their difference remains. Return the weight of the last stone, or 0 if none remain. Example: [2, 7, 4, 1, 8, 1] → 1.',
    concept:
      'A max-heap supports the "repeatedly take the largest, then put something back" loop that many greedy simulations need, at O(log n) per step.',
    intuition:
      'Each round needs the two largest current values and may insert a new one. Re-sorting the whole collection every round is wasteful because only one element changes. A max-heap keeps the largest at the top and absorbs the inserted difference in O(log n).',
    solutions: [
      {
        title: 'Re-sort every round',
        idea: 'Sort, take the two largest from the back, and push back their difference if non-zero; repeat until at most one stone remains. Up to n rounds, each with a full sort, gives O(n² log n). Only the two largest elements are needed each round, which is exactly what a heap provides cheaply.',
        code: `class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        while (stones.size() > 1) {
            sort(stones.begin(), stones.end());
            int y = stones.back();
            stones.pop_back();
            int x = stones.back();
            stones.pop_back();
            if (y > x) stones.push_back(y - x);
        }
        return stones.empty() ? 0 : stones[0];
    }
};`,
        time: 'O(n² log n)',
        space: 'O(1)',
      },
      {
        title: 'Max-heap',
        idea: 'Build a max-heap from the stones. Pop the two heaviest, push their difference if they differ, and repeat while at least two remain. Each round is O(log n) and there are at most n rounds.',
        code: `class Solution {
public:
    int lastStoneWeight(vector<int>& stones) {
        priority_queue<int> heap(stones.begin(), stones.end());
        while (heap.size() > 1) {
            int y = heap.top();
            heap.pop();
            int x = heap.top();
            heap.pop();
            if (y != x) heap.push(y - x);
        }
        return heap.empty() ? 0 : heap.top();
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Max-heap simulation of the two heaviest',
    techniqueDistractors: [
      'Two pointers over the sorted stones',
      'Subset-sum DP over stone weights',
      'Monotonic stack of stone weights',
    ],
    complexityDistractors: ['O(n² log n) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: [
        'if (y != x) heap.push(y + x);',
        'if (y > x) heap.push(x);',
        'if (y == x) heap.push(y - x);',
      ],
      why: 'When the two heaviest differ, the lighter is destroyed and the heavier shrinks by the lighter\'s weight, so y − x goes back into the heap.',
    },
  },
  {
    id: 'k-closest-points-to-origin',
    num: 973,
    title: 'K Closest Points to Origin',
    url: 'https://leetcode.com/problems/k-closest-points-to-origin/',
    difficulty: 'medium',
    pattern: 'heap',
    blind75: false,
    summary:
      'Given points on a plane and a number k, return the k points nearest to (0, 0) by Euclidean distance, in any order. Example: [[1, 3], [−2, 2]], k = 1 → [[−2, 2]].',
    concept:
      'Top-k selection with a bounded max-heap: keep the k best candidates and evict the worst of them whenever a better one arrives.',
    intuition:
      'Sorting all points ranks far more than needed. A max-heap of size k keyed by squared distance keeps the k closest points so far with the farthest of them on top, so each new point either replaces that farthest one or is discarded. Squared distances preserve the order, so no square roots are needed. (Quickselect reaches O(n) on average but has an O(n²) worst case.)',
    solutions: [
      {
        title: 'Sort by distance',
        idea: 'Sort all points by x² + y² and return the first k. Simple, but it orders all n points when only the k nearest matter.',
        code: `class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        sort(points.begin(), points.end(), [](const vector<int>& a, const vector<int>& b) {
            return a[0] * a[0] + a[1] * a[1] < b[0] * b[0] + b[1] * b[1];
        });
        return vector<vector<int>>(points.begin(), points.begin() + k);
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Max-heap of size k',
        idea: 'Push each point as (squared distance, index) into a max-heap and pop whenever the heap exceeds k, which evicts the farthest candidate. After the scan, the heap holds exactly the k closest points. Each operation costs O(log k).',
        code: `class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        priority_queue<pair<int, int>> heap;
        for (int i = 0; i < (int)points.size(); i++) {
            int d = points[i][0] * points[i][0] + points[i][1] * points[i][1];
            heap.push({d, i});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<vector<int>> res;
        while (!heap.empty()) {
            res.push_back(points[heap.top().second]);
            heap.pop();
        }
        return res;
    }
};`,
        time: 'O(n log k)',
        space: 'O(k)',
      },
    ],
    technique: 'Bounded max-heap of the k nearest points',
    techniqueDistractors: [
      'Two pointers on points sorted by x',
      'Binary search on the distance cutoff',
      'Bucket sort by integer distance',
    ],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n log n) time, O(n) space', 'O(k log n) time, O(k) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if ((int)heap.size() >= k) heap.pop();',
        'if ((int)heap.size() < k) heap.pop();',
        'if ((int)heap.size() > k) heap.push({d, i});',
      ],
      why: 'Once the heap holds k + 1 points, the root of the max-heap is the farthest of them and cannot be among the k closest, so it is removed.',
    },
  },
  {
    id: 'kth-largest-element-in-an-array',
    num: 215,
    title: 'Kth Largest Element in an Array',
    url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    difficulty: 'medium',
    pattern: 'heap',
    blind75: false,
    summary:
      'Return the k-th largest value in an unsorted integer array, counting duplicates separately (the value that would sit at position k in descending order). Example: [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4 → 4.',
    concept:
      'Selection without full sorting: either a size-k min-heap, or quickselect, which partitions around a pivot and recurses into only the side containing the answer.',
    intuition:
      'The answer is the element that would land at index n − k after sorting. Partitioning around a pivot places every smaller element left and every larger one right, so we instantly know which side holds index n − k and can discard the other. On average each round halves the range, giving n + n/2 + n/4 + … = O(n). A random pivot avoids adversarial worst cases, and a three-way partition keeps runs of equal values from degrading it.',
    solutions: [
      {
        title: 'Sort',
        idea: 'Sort ascending and return nums[n − k]. O(n log n), but it fully orders elements whose relative order is irrelevant.',
        code: `class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        sort(nums.begin(), nums.end());
        return nums[nums.size() - k];
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Min-heap of size k',
        idea: 'Keep the k largest values in a min-heap, popping the smallest whenever the size exceeds k; the root is the answer. O(n log k) with O(k) memory. It still does logarithmic work per element; partitioning can throw away large parts of the array at once.',
        code: `class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> heap;
        for (int x : nums) {
            heap.push(x);
            if ((int)heap.size() > k) heap.pop();
        }
        return heap.top();
    }
};`,
        time: 'O(n log k)',
        space: 'O(k)',
      },
      {
        title: 'Quickselect',
        idea: 'Pick a random pivot and three-way partition [lo, hi] into < pivot, = pivot and > pivot. If the target index n − k falls in the equal block, the pivot is the answer; otherwise continue only in the side that contains it. Average O(n), O(1) extra space.',
        code: `class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        int target = nums.size() - k;
        int lo = 0, hi = nums.size() - 1;
        while (true) {
            int pivot = nums[lo + rand() % (hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;
            while (i <= gt) {
                if (nums[i] < pivot) swap(nums[lt++], nums[i++]);
                else if (nums[i] > pivot) swap(nums[i], nums[gt--]);
                else i++;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else return pivot;
        }
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Quickselect with three-way partitioning',
    techniqueDistractors: [
      'Binary search over the sorted array',
      'Monotonic stack of larger elements',
      'Prefix maximums over the array',
    ],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n log k) time, O(k) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 10,
      distractors: [
        'else if (nums[i] > pivot) swap(nums[i++], nums[gt--]);',
        'else if (nums[i] > pivot) swap(nums[i], nums[gt++]);',
        'else if (nums[i] > pivot) swap(nums[lt], nums[gt--]);',
      ],
      why: 'A larger element is swapped to the shrinking right region, but i must not advance: the element that came back from gt has not been classified yet.',
    },
  },
  {
    id: 'task-scheduler',
    num: 621,
    title: 'Task Scheduler',
    url: 'https://leetcode.com/problems/task-scheduler/',
    difficulty: 'medium',
    pattern: 'heap',
    blind75: false,
    summary:
      'Tasks labelled A–Z each take one time unit, and two runs of the same label must be at least n units apart (idle slots allowed). Return the minimum total time to run them all. Example: [A, A, A, B, B, B], n = 2 → 8 (A B idle A B idle A B).',
    concept:
      'Greedy scheduling: always run the task with the most remaining copies. The most frequent task forms a skeleton of frames that fixes the answer, which can be simulated with a max-heap or computed directly.',
    intuition:
      'The most frequent task, with count maxf, needs maxf − 1 full frames of length n + 1 between its runs, followed by a final partial frame holding every task that ties for maxf. Other tasks fill the idle slots inside those frames. If there are more tasks than slots, no idling is needed at all and the answer is simply the number of tasks. So the answer is max(tasks, (maxf − 1)·(n + 1) + numMax).',
    solutions: [
      {
        title: 'Max-heap with cooldown queue',
        idea: 'Simulate time unit by unit. A max-heap holds the remaining counts of runnable tasks; a queue holds (remaining count, time it becomes available) for tasks cooling down. Each unit, run the top task and send it to the queue, and move a cooled task back into the heap. The heap never holds more than 26 counts, but the loop walks every idle unit, and the schedule\'s shape shows the answer depends only on the largest count.',
        code: `class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int count[26] = {0};
        for (char c : tasks) count[c - 'A']++;
        priority_queue<int> ready;
        for (int c : count)
            if (c > 0) ready.push(c);
        queue<pair<int, int>> cooling;
        int time = 0;
        while (!ready.empty() || !cooling.empty()) {
            time++;
            if (!ready.empty()) {
                int left = ready.top() - 1;
                ready.pop();
                if (left > 0) cooling.push({left, time + n});
            }
            if (!cooling.empty() && cooling.front().second == time) {
                ready.push(cooling.front().first);
                cooling.pop();
            }
        }
        return time;
    }
};`,
        time: 'O(t·n)',
        space: 'O(1)',
      },
      {
        title: 'Count the frames',
        idea: 'Count each label, find the maximum count maxf and how many labels share it. The most frequent task forces (maxf − 1)·(n + 1) units of frames plus a last frame of numMax tasks; if the total number of tasks is larger, the frames simply stretch with no idling.',
        code: `class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int count[26] = {0};
        for (char c : tasks) count[c - 'A']++;
        int maxf = *max_element(count, count + 26);
        int numMax = count_if(count, count + 26, [&](int c) { return c == maxf; });
        return max((int)tasks.size(), (maxf - 1) * (n + 1) + numMax);
    }
};`,
        time: 'O(t)',
        space: 'O(1)',
      },
    ],
    technique: 'Greedy frame counting from the max frequency',
    techniqueDistractors: [
      'Round-robin over tasks sorted by label',
      'Interval DP over the task sequence',
      'Topological sort of task cooldowns',
    ],
    complexityDistractors: ['O(t·n) time, O(1) space', 'O(t log t) time, O(t) space', 'O(t) time, O(t) space'],
    keyLine: {
      line: 7,
      distractors: [
        'return max((int)tasks.size(), maxf * (n + 1) + numMax);',
        'return max((int)tasks.size(), (maxf - 1) * n + numMax);',
        'return min((int)tasks.size(), (maxf - 1) * (n + 1) + numMax);',
      ],
      why: 'maxf − 1 frames of length n + 1, plus a final frame with every task tied for the max count, is the forced minimum; it can never be less than the number of tasks.',
    },
  },
  {
    id: 'design-twitter',
    num: 355,
    title: 'Design Twitter',
    url: 'https://leetcode.com/problems/design-twitter/',
    difficulty: 'medium',
    pattern: 'heap',
    blind75: false,
    summary:
      'Design a mini social network: users post tweets, follow and unfollow each other, and request a news feed of the 10 most recent tweet ids from themselves and the people they follow, newest first. Example: user 1 posts 5, follows 2, user 2 posts 6 → getNewsFeed(1) = [6, 5].',
    concept:
      'K-way merge with a heap: each followee\'s tweets are already sorted by time, so the newest across all of them can be drawn one at a time from a max-heap of list heads.',
    intuition:
      'A global tweet log forces every feed request to scan tweets from users you do not follow. Storing tweets per user, each list is naturally in time order. The feed is the first 10 items of the merge of the followees\' lists, and a max-heap holding each list\'s newest unread tweet yields the next newest in O(log f); after popping one, push the next tweet from the same list.',
    solutions: [
      {
        title: 'Global timeline scan',
        idea: 'Append every tweet as (user, tweet) to one global list. For a feed, walk the list backwards and keep tweets whose author is the user or a followee, stopping at 10. Posting is O(1), but a feed can scan all T tweets ever posted when the user follows few people.',
        code: `class Twitter {
    vector<pair<int, int>> tweets;
    unordered_map<int, unordered_set<int>> following;
public:
    Twitter() {}

    void postTweet(int userId, int tweetId) {
        tweets.push_back({userId, tweetId});
    }

    vector<int> getNewsFeed(int userId) {
        vector<int> feed;
        for (int i = (int)tweets.size() - 1; i >= 0 && feed.size() < 10; i--) {
            auto [u, id] = tweets[i];
            if (u == userId || following[userId].count(u)) feed.push_back(id);
        }
        return feed;
    }

    void follow(int followerId, int followeeId) {
        following[followerId].insert(followeeId);
    }

    void unfollow(int followerId, int followeeId) {
        following[followerId].erase(followeeId);
    }
};`,
        time: 'O(T)',
        space: 'O(1)',
      },
      {
        title: 'Per-user lists merged with a heap',
        idea: 'Store each user\'s tweets with a global timestamp, and each user\'s followee set (including themselves). For a feed, push the newest tweet of every followee into a max-heap keyed by timestamp, then pop up to 10 times, each time pushing the popped list\'s next older tweet. A feed costs O(f log f) for f followees, regardless of how many tweets exist.',
        code: `class Twitter {
    int time = 0;
    unordered_map<int, vector<pair<int, int>>> tweets;
    unordered_map<int, unordered_set<int>> following;
public:
    Twitter() {}

    void postTweet(int userId, int tweetId) {
        tweets[userId].push_back({time++, tweetId});
    }

    vector<int> getNewsFeed(int userId) {
        priority_queue<tuple<int, int, int>> heap;
        following[userId].insert(userId);
        for (int u : following[userId]) {
            auto& list = tweets[u];
            if (!list.empty()) heap.push({list.back().first, u, (int)list.size() - 1});
        }
        vector<int> feed;
        while (!heap.empty() && feed.size() < 10) {
            auto [t, u, i] = heap.top();
            heap.pop();
            feed.push_back(tweets[u][i].second);
            if (i > 0) heap.push({tweets[u][i - 1].first, u, i - 1});
        }
        return feed;
    }

    void follow(int followerId, int followeeId) {
        following[followerId].insert(followeeId);
    }

    void unfollow(int followerId, int followeeId) {
        if (followerId != followeeId) following[followerId].erase(followeeId);
    }
};`,
        time: 'O(f log f)',
        space: 'O(f)',
      },
    ],
    technique: 'K-way merge of followee lists with a max-heap',
    techniqueDistractors: [
      'Global tweet log scanned newest first',
      'Trie of tweet ids per user',
      'Sorted set of all tweets by timestamp',
    ],
    complexityDistractors: ['O(T) time, O(1) space', 'O(T log T) time, O(T) space', 'O(f) time, O(1) space'],
    keyLine: {
      line: 23,
      distractors: [
        'if (i > 0) heap.push({tweets[u][i].first, u, i - 1});',
        'if (i >= 0) heap.push({tweets[u][i - 1].first, u, i - 1});',
        'if (i > 0) heap.push({tweets[u][i - 1].first, u, i + 1});',
      ],
      why: 'After taking tweet i from user u, the next candidate from that list is the one just older, i − 1, keyed by its own timestamp; when i is 0 the list is exhausted.',
    },
  },
  {
    id: 'find-median-from-data-stream',
    num: 295,
    title: 'Find Median from Data Stream',
    url: 'https://leetcode.com/problems/find-median-from-data-stream/',
    difficulty: 'hard',
    pattern: 'heap',
    blind75: true,
    summary:
      'Design a structure that accepts integers one at a time and can report the median of everything added so far at any moment (the mean of the two middle values when the count is even). Example: add 1, add 2 → 1.5; add 3 → 2.',
    concept:
      'Two heaps split the data at the middle: a max-heap for the smaller half and a min-heap for the larger half, so the median sits at one or both roots.',
    intuition:
      'The median only depends on the elements right around the middle. If the lower half lives in a max-heap and the upper half in a min-heap, their tops are the two middle candidates. Keep every lower value ≤ every upper value by routing each new number through the lower heap into the upper one, then rebalance so the lower heap has the same size or one more. Each add costs O(log n), and the median is read in O(1).',
    solutions: [
      {
        title: 'Sorted array',
        idea: 'Insert each number into a sorted vector at its binary-searched position; the median is the middle element or the mean of the middle two. findMedian is O(1) but each insert shifts O(n) elements, although only the middle of the order is ever queried.',
        code: `class MedianFinder {
    vector<int> sorted;
public:
    MedianFinder() {}

    void addNum(int num) {
        sorted.insert(upper_bound(sorted.begin(), sorted.end(), num), num);
    }

    double findMedian() {
        int n = sorted.size();
        if (n % 2) return sorted[n / 2];
        return (sorted[n / 2 - 1] + (double)sorted[n / 2]) / 2.0;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two heaps',
        idea: 'low is a max-heap of the smaller half, high a min-heap of the larger half. To add, push into low, move low\'s top into high (so the halves stay ordered), and if high is now bigger, move its top back. The median is low\'s top when sizes differ, otherwise the mean of both tops.',
        code: `class MedianFinder {
    priority_queue<int> low;
    priority_queue<int, vector<int>, greater<int>> high;
public:
    MedianFinder() {}

    void addNum(int num) {
        low.push(num);
        high.push(low.top());
        low.pop();
        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }

    double findMedian() {
        if (low.size() > high.size()) return low.top();
        return (low.top() + (double)high.top()) / 2.0;
    }
};`,
        time: 'O(log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Two heaps balanced around the median',
    techniqueDistractors: [
      'Sorted array with binary insertion',
      'Running mean of all values so far',
      'Single min-heap popped to the middle',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n log n) time, O(n) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 10,
      distractors: [
        'if (high.size() >= low.size()) {',
        'if (low.size() > high.size()) {',
        'if (high.size() > low.size() + 1) {',
      ],
      why: 'The invariant is that low holds as many elements as high or one more, so whenever high becomes larger, its smallest element moves back to low.',
    },
  },
];
