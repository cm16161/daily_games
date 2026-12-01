import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'rotate-image',
    num: 48,
    title: 'Rotate Image',
    url: 'https://leetcode.com/problems/rotate-image/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: true,
    summary:
      'Rotate an n × n matrix 90° clockwise, modifying it in place. Example: [[1,2,3],[4,5,6],[7,8,9]] → [[7,4,1],[8,5,2],[9,6,3]].',
    concept:
      'A rotation can be split into two simple in-place reflections: a transpose (swap across the main diagonal) followed by reversing each row.',
    intuition:
      'Clockwise rotation sends (i, j) to (j, n - 1 - i). Transposing sends (i, j) to (j, i), and reversing each row then sends (j, i) to (j, n - 1 - i), which is exactly the rotation. Both steps are plain swaps, so no extra matrix is needed.',
    solutions: [
      {
        title: 'Copy into a new matrix',
        idea: 'Write each element (i, j) to (j, n - 1 - i) of a fresh matrix, then copy it back. Easy to get right, but it uses O(n²) extra space when the problem asks for in-place. Decomposing the rotation into two reflections lets every move be a swap.',
        code: `class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        vector<vector<int>> rotated(n, vector<int>(n));
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                rotated[j][n - 1 - i] = matrix[i][j];
        matrix = rotated;
    }
};`,
        time: 'O(n²)',
        space: 'O(n²)',
      },
      {
        title: 'Transpose, then reverse rows',
        idea: 'Swap matrix[i][j] with matrix[j][i] for every j > i to transpose, then reverse each row. Each element moves a constant number of times, all in place.',
        code: `class Solution {
public:
    void rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                swap(matrix[i][j], matrix[j][i]);
        for (auto& row : matrix) reverse(row.begin(), row.end());
    }
};`,
        time: 'O(n²)',
        space: 'O(1)',
      },
    ],
    technique: 'Transpose then reverse each row',
    techniqueDistractors: [
      'Reverse each row then each column',
      'Rotate via a copy and swap back',
      'Swap opposite corners of the matrix',
    ],
    complexityDistractors: ['O(n²) time, O(n²) space', 'O(n) time, O(1) space', 'O(n² log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'swap(matrix[i][j], matrix[n - 1 - j][i]);',
        'swap(matrix[i][j], matrix[j][n - 1 - i]);',
        'swap(matrix[i][j], matrix[i][n - 1 - j]);',
      ],
      why: 'Swapping (i, j) with (j, i) for j > i transposes the matrix; the row reversal that follows completes the clockwise rotation.',
    },
  },
  {
    id: 'spiral-matrix',
    num: 54,
    title: 'Spiral Matrix',
    url: 'https://leetcode.com/problems/spiral-matrix/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: true,
    summary:
      'Return all elements of an m × n matrix in clockwise spiral order, starting at the top-left. Example: [[1,2,3],[4,5,6],[7,8,9]] → [1,2,3,6,9,8,7,4,5].',
    concept:
      'Simulation with shrinking boundaries: four indices mark the unvisited rectangle, and each side of the spiral consumes one of them.',
    intuition:
      'A spiral is a sequence of shrinking rectangles. Walk the top row, right column, bottom row and left column of the current rectangle, moving the matching boundary inward after each. The only trap is a single remaining row or column: check the boundaries again before walking back along the bottom or up the left so it is not visited twice.',
    solutions: [
      {
        title: 'Direction turning with a visited grid',
        idea: 'Walk right, down, left, up, turning clockwise whenever the next cell is outside the grid or already visited. Simple to reason about, but the visited grid costs O(m·n) extra space. The visited cells always form a frame around a rectangle, so four boundary indices carry the same information.',
        code: `class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<vector<bool>> seen(m, vector<bool>(n, false));
        int dr[4] = {0, 1, 0, -1}, dc[4] = {1, 0, -1, 0};
        vector<int> out;
        int r = 0, c = 0, d = 0;
        for (int k = 0; k < m * n; k++) {
            out.push_back(matrix[r][c]);
            seen[r][c] = true;
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || seen[nr][nc]) {
                d = (d + 1) % 4;
                nr = r + dr[d];
                nc = c + dc[d];
            }
            r = nr;
            c = nc;
        }
        return out;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
      {
        title: 'Shrinking boundaries',
        idea: 'Keep top, bottom, left and right. Walk the top row and move top down, walk the right column and move right in, then, only if rows and columns remain, walk the bottom row backwards and the left column upwards.',
        code: `class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        vector<int> out;
        int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.push_back(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.push_back(matrix[r][right]);
            right--;
            if (top <= bottom) {
                for (int c = right; c >= left; c--) out.push_back(matrix[bottom][c]);
                bottom--;
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) out.push_back(matrix[r][left]);
                left++;
            }
        }
        return out;
    }
};`,
        time: 'O(m·n)',
        space: 'O(1)',
      },
    ],
    technique: 'Simulation with four shrinking boundaries',
    techniqueDistractors: [
      'Transpose then read rows in order',
      'BFS from the top-left corner',
      'Recursion on diagonal layers only',
    ],
    complexityDistractors: ['O(m·n) time, O(m·n) space', 'O(m + n) time, O(1) space', 'O(m·n·log(m·n)) time, O(1) space'],
    keyLine: {
      line: 10,
      distractors: ['if (top < bottom) {', 'if (top > bottom) {', 'if (top <= right) {'],
      why: 'After the top row is consumed there may be no rows left; walking the bottom row only when top <= bottom stops a single remaining row from being output twice.',
    },
  },
  {
    id: 'set-matrix-zeroes',
    num: 73,
    title: 'Set Matrix Zeroes',
    url: 'https://leetcode.com/problems/set-matrix-zeroes/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: true,
    summary:
      'Whenever a cell of the matrix is 0, set its entire row and column to 0, in place and based only on the original zeros. Example: [[1,1,1],[1,0,1],[1,1,1]] → [[1,0,1],[0,0,0],[1,0,1]].',
    concept:
      'Reusing part of the input as scratch space: the first row and first column store which columns and rows must be cleared.',
    intuition:
      'Zeroing as you go destroys information, so you first need to know which rows and columns contain a zero. That takes m + n flags, and the matrix\'s own first column and first row can hold them. Only row 0 needs a separate flag, because matrix[0][0] already serves as the marker for column 0.',
    solutions: [
      {
        title: 'Copy the matrix',
        idea: 'Scan a copy for zeros and clear the corresponding row and column in the original. The copy keeps new zeros from spreading, but it costs O(m·n) space and each zero re-clears a whole row and column. Only one flag per row and per column is really needed.',
        code: `class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        vector<vector<int>> original = matrix;
        int m = matrix.size(), n = matrix[0].size();
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (original[i][j] != 0) continue;
                for (int k = 0; k < n; k++) matrix[i][k] = 0;
                for (int k = 0; k < m; k++) matrix[k][j] = 0;
            }
        }
    }
};`,
        time: 'O(m·n·(m + n))',
        space: 'O(m·n)',
      },
      {
        title: 'Row and column flags',
        idea: 'One pass records which rows and columns contain a zero; a second pass zeroes every cell whose row or column is flagged. Linear time, but O(m + n) extra space, and the matrix\'s first row and column could hold these flags.',
        code: `class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        vector<bool> zeroRow(m, false), zeroCol(n, false);
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) zeroRow[i] = zeroCol[j] = true;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (zeroRow[i] || zeroCol[j]) matrix[i][j] = 0;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m + n)',
      },
      {
        title: 'First row and column as markers',
        idea: 'Remember separately whether row 0 has a zero. Then, for rows below it, mark a zero at (i, j) by zeroing matrix[i][0] and matrix[0][j]. Clear rows 1..m - 1 using the markers, scanning each row right to left so its own marker in column 0 is changed last. Finally clear row 0 if needed.',
        code: `class Solution {
public:
    void setZeroes(vector<vector<int>>& matrix) {
        int m = matrix.size(), n = matrix[0].size();
        bool firstRowZero = false;
        for (int j = 0; j < n; j++)
            if (matrix[0][j] == 0) firstRowZero = true;
        for (int i = 1; i < m; i++)
            for (int j = 0; j < n; j++)
                if (matrix[i][j] == 0) {
                    matrix[i][0] = 0;
                    matrix[0][j] = 0;
                }
        for (int i = 1; i < m; i++)
            for (int j = n - 1; j >= 0; j--)
                if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;
        if (firstRowZero)
            for (int j = 0; j < n; j++) matrix[0][j] = 0;
    }
};`,
        time: 'O(m·n)',
        space: 'O(1)',
      },
    ],
    technique: 'First row and column as in-place zero markers',
    techniqueDistractors: [
      'Hash sets of zero rows and columns',
      'Mark zeros with a sentinel value first',
      'BFS spreading zeros from each zero cell',
    ],
    complexityDistractors: ['O(m·n) time, O(m + n) space', 'O(m·n·(m + n)) time, O(1) space', 'O(m·n) time, O(m·n) space'],
    keyLine: {
      line: 15,
      distractors: [
        'if (matrix[i][0] == 0 && matrix[0][j] == 0) matrix[i][j] = 0;',
        'if (matrix[i][j] == 0 || matrix[0][j] == 0) matrix[i][j] = 0;',
        'if (matrix[i][0] == 0 || matrix[0][j] == 0) matrix[0][j] = 0;',
      ],
      why: 'A cell must be cleared if its row is marked (matrix[i][0]) or its column is marked (matrix[0][j]); either marker alone is enough.',
    },
  },
  {
    id: 'happy-number',
    num: 202,
    title: 'Happy Number',
    url: 'https://leetcode.com/problems/happy-number/',
    difficulty: 'easy',
    pattern: 'math-geometry',
    blind75: false,
    summary:
      'Repeatedly replace a positive integer by the sum of the squares of its digits. It is happy if this eventually reaches 1, and unhappy if it loops forever without reaching 1. Example: 19 → 82 → 68 → 100 → 1, so true; 2 → false.',
    concept:
      'Cycle detection in a sequence defined by a function, where Floyd\'s fast and slow pointers replace a set of seen values.',
    intuition:
      'The digit-square sum of any number with d digits is at most 81·d, so values quickly drop into a small range and the sequence must eventually repeat. It either reaches 1 (which maps to itself) or enters a cycle. Detecting that cycle is the linked-list cycle problem: a pointer moving two steps meets one moving one step inside any loop.',
    solutions: [
      {
        title: 'Hash set of seen values',
        idea: 'Generate the sequence, storing each value in a set; stop when you reach 1 (happy) or see a value again (cycle). Works well, but the set costs extra memory, and a cycle can be detected without remembering anything.',
        code: `class Solution {
public:
    bool isHappy(int n) {
        unordered_set<int> seen;
        while (n != 1 && seen.insert(n).second) n = next(n);
        return n == 1;
    }

private:
    int next(int n) {
        int sum = 0;
        while (n > 0) {
            int d = n % 10;
            sum += d * d;
            n /= 10;
        }
        return sum;
    }
};`,
        time: 'O(log n)',
        space: 'O(log n)',
      },
      {
        title: "Floyd's cycle detection",
        idea: 'Advance slow by one step and fast by two. If fast reaches 1 the number is happy; if the two meet first, the sequence is stuck in a cycle that does not contain 1.',
        code: `class Solution {
public:
    bool isHappy(int n) {
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {
            slow = next(slow);
            fast = next(next(fast));
        }
        return fast == 1;
    }

private:
    int next(int n) {
        int sum = 0;
        while (n > 0) {
            int d = n % 10;
            sum += d * d;
            n /= 10;
        }
        return sum;
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
    ],
    technique: "Floyd's fast/slow cycle detection",
    techniqueDistractors: ['Binary search on the digit sum', 'Memoised recursion on digits', 'Sieve of happy numbers up to n'],
    complexityDistractors: ['O(log n) time, O(log n) space', 'O(n) time, O(1) space', 'O(n) time, O(n) space'],
    keyLine: {
      line: 6,
      distractors: ['fast = next(fast);', 'fast = next(slow);', 'fast = next(next(slow));'],
      why: 'Fast moves two steps per round while slow moves one, so inside any cycle the gap shrinks by one each round and they must meet.',
    },
  },
  {
    id: 'plus-one',
    num: 66,
    title: 'Plus One',
    url: 'https://leetcode.com/problems/plus-one/',
    difficulty: 'easy',
    pattern: 'math-geometry',
    blind75: false,
    summary:
      'A large non-negative integer is given as an array of its decimal digits, most significant first. Return the digits of that integer plus one. Example: [1, 2, 9] → [1, 3, 0]; [9, 9] → [1, 0, 0].',
    concept:
      'Digit-by-digit addition with a carry, which works for numbers far too large for any built-in integer type.',
    intuition:
      'Adding one only changes the trailing run of 9s and the digit just before it. Every trailing 9 becomes 0 and passes the carry left; the first digit below 9 just increases and the carry stops there. Only when every digit is 9 does the number grow by one digit, to 1 followed by zeros.',
    solutions: [
      {
        title: 'Full carry propagation',
        idea: 'Run schoolbook addition: start with a carry of 1 and walk from the last digit, writing (digit + carry) % 10 and carrying (digit + carry) / 10, inserting a leading 1 if a carry remains. Always linear, but it keeps walking after the carry has died, when nothing else can change.',
        code: `class Solution {
public:
    vector<int> plusOne(vector<int>& digits) {
        int carry = 1;
        for (int i = digits.size() - 1; i >= 0; i--) {
            int sum = digits[i] + carry;
            digits[i] = sum % 10;
            carry = sum / 10;
        }
        if (carry) digits.insert(digits.begin(), carry);
        return digits;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Stop at the first non-9',
        idea: 'Walk from the end: a digit below 9 is incremented and the result returned immediately; a 9 becomes 0 and the loop continues. If the loop finishes, every digit was 9, so prepend a 1.',
        code: `class Solution {
public:
    vector<int> plusOne(vector<int>& digits) {
        for (int i = digits.size() - 1; i >= 0; i--) {
            if (digits[i] < 9) {
                digits[i]++;
                return digits;
            }
            digits[i] = 0;
        }
        digits.insert(digits.begin(), 1);
        return digits;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Reverse scan with an early-exit carry',
    techniqueDistractors: [
      'Convert to a long long and add one',
      'Recursion from the most significant digit',
      'Reverse the array, add, then reverse back',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(1) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 4,
      distractors: ['if (digits[i] <= 9) {', 'if (digits[i] > 9) {', 'if (digits[i] != 0) {'],
      why: 'A digit below 9 can absorb the carry without overflowing, so incrementing it finishes the addition; a 9 must roll over to 0 and pass the carry left.',
    },
  },
  {
    id: 'powx-n',
    num: 50,
    title: 'Pow(x, n)',
    url: 'https://leetcode.com/problems/powx-n/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: false,
    summary:
      'Compute x raised to the integer power n, where n may be negative or as large as ±2³¹. Example: x = 2.0, n = 10 → 1024.0; x = 2.0, n = -2 → 0.25.',
    concept:
      'Exponentiation by squaring: write the exponent in binary and multiply together the matching powers x, x², x⁴, x⁸, ….',
    intuition:
      'Multiplying x by itself n times is too slow for n near 2³¹. But x^n = (x²)^(n/2) for even n, so squaring halves the exponent each step. Reading n\'s bits from the lowest, multiply the result by the current power whenever the bit is 1, then square the power. A negative exponent becomes 1/x with -n, done in 64 bits because -(-2³¹) overflows an int.',
    solutions: [
      {
        title: 'Repeated multiplication',
        idea: 'Handle a negative n by inverting x, then multiply x into the result |n| times. Correct but O(n), which is about two billion multiplications in the worst case. Squaring lets each step cover twice as much exponent.',
        code: `class Solution {
public:
    double myPow(double x, int n) {
        long long e = n;
        if (e < 0) {
            x = 1 / x;
            e = -e;
        }
        double result = 1;
        for (long long i = 0; i < e; i++) result *= x;
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'Recursive halving',
        idea: 'Compute half = x^(e/2) once and return half·half, times an extra x if e is odd. Only O(log n) multiplications, but the recursion uses O(log n) stack, which an iterative loop over the bits avoids.',
        code: `class Solution {
public:
    double myPow(double x, int n) {
        long long e = n;
        if (e < 0) {
            x = 1 / x;
            e = -e;
        }
        return power(x, e);
    }

private:
    double power(double x, long long e) {
        if (e == 0) return 1;
        double half = power(x, e / 2);
        return e % 2 == 0 ? half * half : half * half * x;
    }
};`,
        time: 'O(log n)',
        space: 'O(log n)',
      },
      {
        title: 'Iterative binary exponentiation',
        idea: 'Walk the bits of e from the lowest: when the bit is set, multiply result by the current power of x; then square x and shift e right. After about 31 steps every bit has been used.',
        code: `class Solution {
public:
    double myPow(double x, int n) {
        long long e = n;
        if (e < 0) {
            x = 1 / x;
            e = -e;
        }
        double result = 1;
        while (e > 0) {
            if (e & 1) result *= x;
            x *= x;
            e >>= 1;
        }
        return result;
    }
};`,
        time: 'O(log n)',
        space: 'O(1)',
      },
    ],
    technique: 'Binary exponentiation (repeated squaring)',
    techniqueDistractors: ['Repeated multiplication in a loop', 'Newton\'s method on the logarithm', 'Binary search on the result'],
    complexityDistractors: ['O(log n) time, O(log n) space', 'O(n) time, O(1) space', 'O(√n) time, O(1) space'],
    keyLine: {
      line: 10,
      distractors: ['if (e & 1) result *= result;', 'if (e & 1) x *= result;', 'if (e % 2 == 0) result *= x;'],
      why: 'At each step x holds the original base raised to the current bit\'s place value, so that power belongs in the product exactly when the bit of e is set.',
    },
  },
  {
    id: 'multiply-strings',
    num: 43,
    title: 'Multiply Strings',
    url: 'https://leetcode.com/problems/multiply-strings/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: false,
    summary:
      'Multiply two non-negative integers given as decimal strings and return the product as a string, without converting them to built-in number types. Example: "123" × "456" → "56088".',
    concept:
      'Long multiplication by place value: the product of digit i of one number and digit j of the other lands at position i + j + 1 of an (m + n)-digit result.',
    intuition:
      'Schoolbook multiplication builds one shifted partial product per digit and then adds them, which means many big additions. Instead note that num1[i]·num2[j] always contributes to the same two result positions: the units go to i + j + 1 and the carry to i + j. Accumulate every digit product straight into one array of m + n slots, carrying as you go, then strip leading zeros.',
    solutions: [
      {
        title: 'Partial products and string addition',
        idea: 'For each digit of num2 from the right, multiply num1 by that digit, append zeros for its place, and add it into a running total with string addition. Correct, but every step re-adds the whole running total, and the intermediate strings are rebuilt each time. Accumulating digit products by position avoids the separate additions.',
        code: `class Solution {
public:
    string multiply(string num1, string num2) {
        if (num1 == "0" || num2 == "0") return "0";
        string total = "0";
        for (int j = num2.size() - 1, shift = 0; j >= 0; j--, shift++) {
            string partial = times(num1, num2[j] - '0') + string(shift, '0');
            total = add(total, partial);
        }
        return total;
    }

private:
    string times(const string& a, int d) {
        string out;
        int carry = 0;
        for (int i = a.size() - 1; i >= 0; i--) {
            int v = (a[i] - '0') * d + carry;
            out += char('0' + v % 10);
            carry = v / 10;
        }
        if (carry) out += char('0' + carry);
        reverse(out.begin(), out.end());
        return out;
    }

    string add(const string& a, const string& b) {
        string out;
        int i = a.size() - 1, j = b.size() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry) {
            int v = carry;
            if (i >= 0) v += a[i--] - '0';
            if (j >= 0) v += b[j--] - '0';
            out += char('0' + v % 10);
            carry = v / 10;
        }
        reverse(out.begin(), out.end());
        return out;
    }
};`,
        time: 'O(n·(m + n))',
        space: 'O(m + n)',
      },
      {
        title: 'Position array',
        idea: 'Allocate m + n slots. For every pair of digits from the right, add their product to slot i + j + 1, keep the units digit there and push the tens into slot i + j. Then join the slots, skipping leading zeros.',
        code: `class Solution {
public:
    string multiply(string num1, string num2) {
        int m = num1.size(), n = num2.size();
        vector<int> pos(m + n, 0);
        for (int i = m - 1; i >= 0; i--) {
            for (int j = n - 1; j >= 0; j--) {
                int sum = (num1[i] - '0') * (num2[j] - '0') + pos[i + j + 1];
                pos[i + j + 1] = sum % 10;
                pos[i + j] += sum / 10;
            }
        }
        string out;
        for (int d : pos)
            if (!(out.empty() && d == 0)) out += char('0' + d);
        return out.empty() ? "0" : out;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m + n)',
      },
    ],
    technique: 'Digit products accumulated by position i + j',
    techniqueDistractors: [
      'Karatsuba divide-and-conquer split',
      'Convert to long long and multiply',
      'Repeated addition of num1, num2 times',
    ],
    complexityDistractors: ['O(n·(m + n)) time, O(m + n) space', 'O(m + n) time, O(1) space', 'O(m·n) time, O(m·n) space'],
    keyLine: {
      line: 7,
      distractors: [
        "int sum = (num1[i] - '0') * (num2[j] - '0') + pos[i + j];",
        "int sum = (num1[i] - '0') * (num2[j] - '0');",
        "int sum = (num1[i] - '0') + (num2[j] - '0') + pos[i + j + 1];",
      ],
      why: 'The product of digits i and j belongs at position i + j + 1, so it must be added to whatever has already accumulated there before splitting into a digit and a carry.',
    },
  },
  {
    id: 'detect-squares',
    num: 2013,
    title: 'Detect Squares',
    url: 'https://leetcode.com/problems/detect-squares/',
    difficulty: 'medium',
    pattern: 'math-geometry',
    blind75: false,
    summary:
      'Design a structure that stores points (duplicates allowed) and, for a query point, counts the ways to pick three stored points that form an axis-aligned square of positive area with it. Example: after adding [3,10], [11,2] and [3,2], count([11,10]) → 1.',
    concept:
      'Counting geometric shapes by fixing one defining element: the diagonal corner determines the whole square, and a hash map of point counts answers the rest in O(1).',
    intuition:
      'An axis-aligned square through the query (x, y) is fixed once you choose its diagonal corner (px, py), which needs |px - x| = |py - y| ≠ 0. The other two corners are then forced: (x, py) and (px, y). So loop over distinct stored points as diagonal candidates and multiply the counts of the three corners, since duplicates give independent choices.',
    solutions: [
      {
        title: 'List of points, rescanned',
        idea: 'Store every point in a list. For a query, treat each stored point as the diagonal corner and rescan the whole list to count the two remaining corners. Correct, but each query is O(n²) because corner lookups are linear scans. A count map makes each lookup O(1).',
        code: `class DetectSquares {
public:
    DetectSquares() {}

    void add(vector<int> point) {
        points.push_back({point[0], point[1]});
    }

    int count(vector<int> point) {
        int x = point[0], y = point[1], total = 0;
        for (auto& [px, py] : points) {
            if (abs(px - x) != abs(py - y) || px == x) continue;
            int a = 0, b = 0;
            for (auto& [qx, qy] : points) {
                if (qx == x && qy == py) a++;
                if (qx == px && qy == y) b++;
            }
            total += a * b;
        }
        return total;
    }

private:
    vector<pair<int, int>> points;
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Point counts + diagonal enumeration',
        idea: 'Keep a hash map from point to count and a list of distinct points. add is O(1). count loops over distinct points, keeps those that form a diagonal with the query, and adds the product of the three corner counts.',
        code: `class DetectSquares {
public:
    DetectSquares() {}

    void add(vector<int> point) {
        if (cnt[key(point[0], point[1])]++ == 0) points.push_back({point[0], point[1]});
    }

    int count(vector<int> point) {
        int x = point[0], y = point[1], total = 0;
        for (auto& [px, py] : points) {
            if (abs(px - x) != abs(py - y) || px == x) continue;
            total += at(px, py) * at(x, py) * at(px, y);
        }
        return total;
    }

private:
    unordered_map<int, int> cnt;
    vector<pair<int, int>> points;

    static int key(int x, int y) { return x * 1001 + y; }

    int at(int x, int y) {
        auto it = cnt.find(key(x, y));
        return it == cnt.end() ? 0 : it->second;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Point-count hash map, enumerate diagonal corners',
    techniqueDistractors: [
      'Sort points and binary search for corners',
      'Enumerate all triples of stored points',
      'K-d tree range query around the point',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(1) time, O(n) space', 'O(n log n) time, O(n) space'],
    keyLine: {
      line: 12,
      distractors: [
        'total += at(px, py) * at(x, y) * at(px, y);',
        'total += at(px, py) + at(x, py) + at(px, y);',
        'total += at(x, py) * at(px, y);',
      ],
      why: 'With the diagonal corner fixed, the other corners are (x, py) and (px, y); each copy of each corner is an independent choice, so the counts multiply.',
    },
  },
];
