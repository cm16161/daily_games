import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'valid-parentheses',
    num: 20,
    title: 'Valid Parentheses',
    url: 'https://leetcode.com/problems/valid-parentheses/',
    difficulty: 'easy',
    pattern: 'stack',
    blind75: true,
    summary:
      'Given a string made only of the bracket characters ()[]{}, decide whether every bracket is closed by the same type in the correct nesting order. Example: "([]{})" → true; "(]" → false.',
    concept:
      'A stack mirrors nesting: the most recently opened bracket is the first one that must be closed, which is exactly last-in, first-out.',
    intuition:
      'A valid string always contains an adjacent matching pair somewhere, so repeatedly deleting pairs works but rescans the string many times. Instead, push each opener; when a closer arrives it can only legally match the opener on top of the stack. If it does, pop it; if not, or if nothing is open, the string is invalid. At the end, nothing may remain open.',
    solutions: [
      {
        title: 'Repeatedly remove pairs',
        idea: 'Keep deleting every "()", "[]" and "{}" substring until the string stops shrinking; it was valid exactly when it ends up empty. Each round rescans and erases in the middle of the string, so deeply nested input costs quadratic time. The observation that only the innermost open bracket can be closed next leads to a stack.',
        code: `class Solution {
public:
    bool isValid(string s) {
        while (true) {
            size_t before = s.size();
            for (string pair : {"()", "[]", "{}"}) {
                size_t pos;
                while ((pos = s.find(pair)) != string::npos) s.erase(pos, 2);
            }
            if (s.size() == before) break;
        }
        return s.empty();
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Stack of open brackets',
        idea: 'Scan once. Push every opening bracket. For a closing bracket, the top of the stack must be its partner; pop it if so, otherwise fail. The string is valid if the stack is empty at the end.',
        code: `class Solution {
public:
    bool isValid(string s) {
        unordered_map<char, char> match = {{')', '('}, {']', '['}, {'}', '{'}};
        stack<char> st;
        for (char c : s) {
            if (!match.count(c)) {
                st.push(c);
            } else {
                if (st.empty() || st.top() != match[c]) return false;
                st.pop();
            }
        }
        return st.empty();
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Stack of unmatched opening brackets',
    techniqueDistractors: ['Two pointers from both ends', 'Counter of open brackets per type', 'Hash map of bracket frequencies'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n) time, O(1) space', 'O(n log n) time, O(n) space'],
    keyLine: {
      line: 9,
      distractors: [
        'if (st.empty() || st.top() == match[c]) return false;',
        'if (st.empty() && st.top() != match[c]) return false;',
        'if (!st.empty() && st.top() != match[c]) return false;',
      ],
      why: 'A closer is invalid if nothing is open or the most recent opener is a different type; the emptiness check must come first so top() is never called on an empty stack.',
    },
  },
  {
    id: 'min-stack',
    num: 155,
    title: 'Min Stack',
    url: 'https://leetcode.com/problems/min-stack/',
    difficulty: 'medium',
    pattern: 'stack',
    blind75: false,
    summary:
      'Design a stack supporting push, pop, top and getMin, where every operation runs in constant time. Example: push 3, push 1, push 2 → getMin() = 1; pop, pop → getMin() = 3.',
    concept:
      'Augmenting each stack entry with a summary of everything beneath it (here, the minimum so far) lets queries about the whole stack be answered from the top alone.',
    intuition:
      'The minimum only changes when an element is pushed or popped, and a stack only ever removes the newest element. So the minimum at each height is fixed once that element is pushed: store it alongside the value. Popping then automatically restores the previous minimum.',
    solutions: [
      {
        title: 'Scan for the minimum',
        idea: 'Store values in a vector and compute getMin by scanning all of them. push, pop and top are O(1), but getMin is O(n). Since the minimum below any element never changes while that element is on the stack, it can be recorded at push time instead.',
        code: `class MinStack {
    vector<int> st;
public:
    MinStack() {}

    void push(int val) {
        st.push_back(val);
    }

    void pop() {
        st.pop_back();
    }

    int top() {
        return st.back();
    }

    int getMin() {
        return *min_element(st.begin(), st.end());
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Stack of (value, min so far)',
        idea: 'Each entry stores its value and the minimum of itself and everything below it. push computes the new minimum from the current top, pop just removes the entry, and getMin reads the top\'s stored minimum. Every operation is O(1).',
        code: `class MinStack {
    stack<pair<int, int>> st;
public:
    MinStack() {}

    void push(int val) {
        int mn = st.empty() ? val : min(val, st.top().second);
        st.push({val, mn});
    }

    void pop() {
        st.pop();
    }

    int top() {
        return st.top().first;
    }

    int getMin() {
        return st.top().second;
    }
};`,
        time: 'O(1)',
        space: 'O(n)',
      },
    ],
    technique: 'Stack storing the running minimum with each value',
    techniqueDistractors: ['Min-heap alongside the stack', 'Sorted multiset of current values', 'Monotonic decreasing stack only'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(log n) time, O(n) space', 'O(1) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'int mn = st.empty() ? val : max(val, st.top().second);',
        'int mn = st.empty() ? val : min(val, st.top().first);',
        'int mn = st.empty() ? 0 : min(val, st.top().second);',
      ],
      why: 'The new minimum is the smaller of the new value and the minimum stored with the current top (not the top\'s own value), or just the value when the stack is empty.',
    },
  },
  {
    id: 'evaluate-reverse-polish-notation',
    num: 150,
    title: 'Evaluate Reverse Polish Notation',
    url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
    difficulty: 'medium',
    pattern: 'stack',
    blind75: false,
    summary:
      'Evaluate an arithmetic expression given as tokens in postfix order (operators after their operands), using +, -, * and integer division that truncates toward zero. Example: ["2", "1", "+", "3", "*"] → 9.',
    concept:
      'Postfix expressions are evaluated with an operand stack: numbers are pushed, and each operator consumes the two most recent values and pushes its result.',
    intuition:
      'In postfix, an operator always applies to the two values produced immediately before it, which are exactly the two most recent unconsumed results. Rescanning for the first operator and splicing the list works but is quadratic; a stack keeps those pending results at hand. The top is the right operand and the one below it the left, which matters for - and /.',
    solutions: [
      {
        title: 'Reduce the first operator repeatedly',
        idea: 'Find the leftmost operator, combine the two tokens before it, replace all three with the result, and repeat until one token remains. Each reduction rescans and erases from the middle of the list, so it is O(n²). Noticing that the operands are always the most recent unconsumed values leads to a stack.',
        code: `class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        vector<string> t = tokens;
        while (t.size() > 1) {
            size_t i = 0;
            while (!isOp(t[i])) i++;
            long long a = stoll(t[i - 2]), b = stoll(t[i - 1]);
            t[i - 2] = to_string(apply(a, b, t[i][0]));
            t.erase(t.begin() + i - 1, t.begin() + i + 1);
        }
        return stoi(t[0]);
    }

private:
    static bool isOp(const string& s) {
        return s.size() == 1 && string("+-*/").find(s[0]) != string::npos;
    }

    static long long apply(long long a, long long b, char op) {
        if (op == '+') return a + b;
        if (op == '-') return a - b;
        if (op == '*') return a * b;
        return a / b;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Operand stack',
        idea: 'Scan the tokens once. Push numbers. On an operator, pop the right operand first, then the left, apply the operator and push the result. The single value left on the stack is the answer.',
        code: `class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        stack<int> st;
        for (const string& t : tokens) {
            if (t == "+" || t == "-" || t == "*" || t == "/") {
                int b = st.top();
                st.pop();
                int a = st.top();
                st.pop();
                st.push(apply(a, b, t[0]));
            } else {
                st.push(stoi(t));
            }
        }
        return st.top();
    }

private:
    static int apply(int a, int b, char op) {
        if (op == '+') return a + b;
        if (op == '-') return a - b;
        if (op == '*') return a * b;
        return a / b;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Operand stack, pop right then left',
    techniqueDistractors: ['Recursive descent from the first token', 'Two stacks for operators and operands', 'Queue of pending operands'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n) time, O(1) space', 'O(n log n) time, O(n) space'],
    keyLine: {
      line: 10,
      distractors: ['st.push(apply(b, a, t[0]));', 'st.push(apply(a, b, t[1]));', 'st.push(apply(a, a, t[0]));'],
      why: 'The value popped first (b) was pushed last, so it is the right operand; a - b and a / b depend on that order.',
    },
  },
  {
    id: 'generate-parentheses',
    num: 22,
    title: 'Generate Parentheses',
    url: 'https://leetcode.com/problems/generate-parentheses/',
    difficulty: 'medium',
    pattern: 'stack',
    blind75: false,
    summary:
      'Given n, list every string of n pairs of parentheses that is correctly balanced. Example: n = 2 → ["(())", "()()"].',
    concept:
      'Backtracking with pruning: build the answer one character at a time and only take steps that can still lead to a valid result.',
    intuition:
      'A prefix can be extended to a balanced string exactly when it never has more closers than openers and uses at most n openers. So instead of generating all 2²ⁿ strings and filtering, add "(" while fewer than n are open and ")" only while closers trail openers. Every leaf of that search is then a valid answer.',
    solutions: [
      {
        title: 'Generate all, then filter',
        idea: 'Recursively build every string of length 2n over { "(", ")" } and keep those whose running balance never goes negative and ends at zero. That explores 2²ⁿ strings, most of them invalid. Checking the balance while building lets whole invalid branches be cut early.',
        code: `class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> res;
        string cur;
        build(2 * n, cur, res);
        return res;
    }

private:
    void build(int len, string& cur, vector<string>& res) {
        if ((int)cur.size() == len) {
            if (valid(cur)) res.push_back(cur);
            return;
        }
        for (char c : {'(', ')'}) {
            cur.push_back(c);
            build(len, cur, res);
            cur.pop_back();
        }
    }

    bool valid(const string& s) {
        int bal = 0;
        for (char c : s) {
            bal += c == '(' ? 1 : -1;
            if (bal < 0) return false;
        }
        return bal == 0;
    }
};`,
        time: 'O(2²ⁿ·n)',
        space: 'O(n)',
      },
      {
        title: 'Backtracking on open/close counts',
        idea: 'Track how many "(" and ")" have been used. Add "(" while open < n, and ")" while close < open. Every completed string of length 2n is balanced, so no filtering is needed and the work is proportional to the number of answers (the Catalan number, about 4ⁿ/√n) times their length.',
        code: `class Solution {
public:
    vector<string> generateParenthesis(int n) {
        vector<string> res;
        string cur;
        backtrack(n, 0, 0, cur, res);
        return res;
    }

private:
    void backtrack(int n, int open, int close, string& cur, vector<string>& res) {
        if ((int)cur.size() == 2 * n) {
            res.push_back(cur);
            return;
        }
        if (open < n) {
            cur.push_back('(');
            backtrack(n, open + 1, close, cur, res);
            cur.pop_back();
        }
        if (close < open) {
            cur.push_back(')');
            backtrack(n, open, close + 1, cur, res);
            cur.pop_back();
        }
    }
};`,
        time: 'O(4ⁿ/√n)',
        space: 'O(n)',
      },
    ],
    technique: 'Backtracking with open/close count pruning',
    techniqueDistractors: ['Monotonic stack of open brackets', 'Bottom-up DP over string length', 'BFS over partial strings by length'],
    complexityDistractors: ['O(2²ⁿ·n) time, O(n) space', 'O(n²) time, O(n) space', 'O(2ⁿ) time, O(1) space'],
    keyLine: {
      line: 20,
      distractors: ['if (close < n) {', 'if (close <= open) {', 'if (open < close) {'],
      why: 'A closer is only safe while there is an unmatched opener, i.e. strictly fewer closers than openers so far.',
    },
  },
  {
    id: 'daily-temperatures',
    num: 739,
    title: 'Daily Temperatures',
    url: 'https://leetcode.com/problems/daily-temperatures/',
    difficulty: 'medium',
    pattern: 'stack',
    blind75: false,
    summary:
      'For each day in a list of temperatures, report how many days you must wait for a strictly warmer day, or 0 if none comes. Example: [73, 74, 75, 71, 69, 72, 76, 73] → [1, 1, 4, 2, 1, 1, 0, 0].',
    concept:
      'A monotonic stack answers "next greater element" for every position in one pass: each index is pushed once and popped once, when its answer arrives.',
    intuition:
      'Scanning forward from every day is quadratic. Flip it around: keep the days still waiting for a warmer day on a stack. Their temperatures are non-increasing from bottom to top, because a warmer day would already have resolved the ones below it. When today is warmer than the top, today is that day\'s answer; pop and repeat, then push today.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For each day, scan forward until a warmer day appears. Simple, but a long cooling streak makes it O(n²). Many days are waiting for the same warmer day, which suggests resolving them together as it arrives.',
        code: `class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> res(n, 0);
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (temperatures[j] > temperatures[i]) {
                    res[i] = j - i;
                    break;
                }
            }
        }
        return res;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Monotonic stack of indices',
        idea: 'Keep indices of unresolved days on a stack, with temperatures non-increasing toward the top. For each new day, pop every index whose temperature is strictly lower and record the distance, then push the new index. Each index is pushed and popped at most once.',
        code: `class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        int n = temperatures.size();
        vector<int> res(n, 0);
        stack<int> st;
        for (int i = 0; i < n; i++) {
            while (!st.empty() && temperatures[i] > temperatures[st.top()]) {
                res[st.top()] = i - st.top();
                st.pop();
            }
            st.push(i);
        }
        return res;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Monotonic decreasing stack of indices',
    techniqueDistractors: ['Monotonic increasing deque of values', 'Sliding window maximum', 'Binary search on sorted temperatures'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: [
        'while (!st.empty() && temperatures[i] >= temperatures[st.top()]) {',
        'while (!st.empty() && temperatures[i] < temperatures[st.top()]) {',
        'if (!st.empty() && temperatures[i] > temperatures[st.top()]) {',
      ],
      why: 'Today resolves every waiting day that is strictly cooler, possibly several, so it must be a while loop with a strict comparison.',
    },
  },
  {
    id: 'car-fleet',
    num: 853,
    title: 'Car Fleet',
    url: 'https://leetcode.com/problems/car-fleet/',
    difficulty: 'medium',
    pattern: 'stack',
    blind75: false,
    summary:
      'Cars at distinct positions drive toward a target at their own speeds; a faster car that catches a slower one ahead slows down and travels with it as one fleet. Count how many fleets arrive. Example: target = 12, position = [10, 8, 0, 5, 3], speed = [2, 4, 1, 1, 3] → 3.',
    concept:
      'Sorting by position and comparing arrival times turns a simulation into a single sweep, where each car either starts a new fleet or merges into the one ahead (a monotonic stack of arrival times).',
    intuition:
      'Each car would arrive alone at time (target - position) / speed. Going from the car closest to the target backwards, a car joins the fleet ahead if it would arrive no later than that fleet, because it catches up before or at the target. The fleet ahead arrives at the slowest time seen so far, so a car starts a new fleet exactly when its time beats that maximum.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'A car leads its own fleet unless some car ahead of it would arrive at the same time or later. Check every pair: O(n²). Sorting by position means "cars ahead" become a prefix of the scan, whose answer can be summarised.',
        code: `class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        int fleets = 0;
        for (int i = 0; i < n; i++) {
            double ti = (double)(target - position[i]) / speed[i];
            bool caught = false;
            for (int j = 0; j < n; j++) {
                double tj = (double)(target - position[j]) / speed[j];
                if (position[j] > position[i] && tj >= ti) caught = true;
            }
            if (!caught) fleets++;
        }
        return fleets;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Sort + stack of arrival times',
        idea: 'Sort cars by position, closest to the target first, and push each arrival time onto a stack. If the new time is no greater than the time below it, the car merges into that fleet, so pop it. The stack size is the fleet count. Only the top of the stack is ever compared, so the stack can shrink to one number.',
        code: `class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        vector<pair<int, int>> cars(n);
        for (int i = 0; i < n; i++) cars[i] = {position[i], speed[i]};
        sort(cars.rbegin(), cars.rend());
        vector<double> st;
        for (auto& [pos, spd] : cars) {
            st.push_back((double)(target - pos) / spd);
            if (st.size() >= 2 && st.back() <= st[st.size() - 2]) st.pop_back();
        }
        return st.size();
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
      {
        title: 'Sort + slowest arrival so far',
        idea: 'Same sweep from the front car backwards, but only remember the arrival time of the fleet directly ahead (the slowest time so far). A car that would arrive strictly later starts a new fleet and becomes the new slowest time; otherwise it merges.',
        code: `class Solution {
public:
    int carFleet(int target, vector<int>& position, vector<int>& speed) {
        int n = position.size();
        vector<pair<int, int>> cars(n);
        for (int i = 0; i < n; i++) cars[i] = {position[i], speed[i]};
        sort(cars.rbegin(), cars.rend());
        int fleets = 0;
        double slowest = 0;
        for (auto& [pos, spd] : cars) {
            double t = (double)(target - pos) / spd;
            if (t > slowest) {
                fleets++;
                slowest = t;
            }
        }
        return fleets;
    }
};`,
        time: 'O(n log n)',
        space: 'O(n)',
      },
    ],
    technique: 'Sort by position, sweep arrival times from the front',
    techniqueDistractors: ['Simulate the cars step by step', 'Min-heap of arrival times', 'Two pointers over sorted speeds'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 11,
      distractors: ['if (t >= slowest) {', 'if (t < slowest) {', 'if (pos > slowest) {'],
      why: 'Only a car that would arrive strictly later than the fleet ahead never catches it; an equal time means it catches up exactly at the target and joins that fleet.',
    },
  },
  {
    id: 'largest-rectangle-in-histogram',
    num: 84,
    title: 'Largest Rectangle in Histogram',
    url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
    difficulty: 'hard',
    pattern: 'stack',
    blind75: false,
    summary:
      'Given bar heights of a histogram where every bar has width 1, find the area of the largest rectangle that fits inside it. Example: [2, 1, 5, 6, 2, 3] → 10 (height 5 across the bars 5 and 6).',
    concept:
      'A monotonic increasing stack finds, for every bar, the nearest smaller bar on each side, which bounds the widest rectangle using that bar\'s height.',
    intuition:
      'The best rectangle has the height of some bar and stretches until a shorter bar blocks it on each side. Keep indices of bars with increasing heights on a stack. When a shorter bar arrives, the bar on top can extend no further right; its left limit is the index now below it on the stack. So its area is known at the moment it is popped, and every bar is pushed and popped once.',
    solutions: [
      {
        title: 'Brute force',
        idea: 'For every starting bar, extend right while tracking the minimum height and the area min × width. That checks every range, O(n²). The key waste is recomputing limits: each bar\'s rectangle is fixed by its nearest shorter neighbours, which a stack can find in one pass.',
        code: `class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size(), best = 0;
        for (int i = 0; i < n; i++) {
            int minH = INT_MAX;
            for (int j = i; j < n; j++) {
                minH = min(minH, heights[j]);
                best = max(best, minH * (j - i + 1));
            }
        }
        return best;
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
      {
        title: 'Monotonic increasing stack',
        idea: 'Scan with a stack of indices whose heights increase toward the top, plus a sentinel height 0 at the end to flush it. When the current bar is not taller than the top, pop the top: the current index is its right limit and the new top (or -1) its left limit, so its width is i - left - 1. Each index is pushed and popped once.',
        code: `class Solution {
public:
    int largestRectangleArea(vector<int>& heights) {
        int n = heights.size(), best = 0;
        stack<int> st;
        for (int i = 0; i <= n; i++) {
            int h = i == n ? 0 : heights[i];
            while (!st.empty() && heights[st.top()] >= h) {
                int height = heights[st.top()];
                st.pop();
                int left = st.empty() ? -1 : st.top();
                best = max(best, height * (i - left - 1));
            }
            st.push(i);
        }
        return best;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Monotonic increasing stack of indices',
    techniqueDistractors: ['Two pointers shrinking from both ends', 'Divide and conquer on the minimum', 'Monotonic decreasing stack of heights'],
    complexityDistractors: ['O(n²) time, O(1) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 11,
      distractors: [
        'best = max(best, height * (i - left));',
        'best = max(best, height * (i - left + 1));',
        'best = max(best, h * (i - left - 1));',
      ],
      why: 'The popped bar spans the open interval between the shorter bar at left and the shorter bar at i, which holds i - left - 1 bars, all at least its height.',
    },
  },
];
