import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'single-number',
    num: 136,
    title: 'Single Number',
    url: 'https://leetcode.com/problems/single-number/',
    difficulty: 'easy',
    pattern: 'bit-manipulation',
    blind75: false,
    summary:
      'Every value in a non-empty integer array occurs exactly twice except one, which occurs once. Find that lone value using linear time and constant extra space. Example: [4, 1, 2, 1, 2] → 4.',
    concept:
      'XOR is associative and commutative, x ^ x = 0 and x ^ 0 = x, so XOR-ing a whole collection cancels every value that appears an even number of times.',
    intuition:
      'Sorting pairs up equal values and a hash set tracks which values are still unmatched, but both pay in time or memory. XOR does the pairing for free: order does not matter, each pair cancels to 0, and only the unpaired value survives in a single accumulator.',
    solutions: [
      {
        title: 'Sorting',
        idea: 'After sorting, pairs sit next to each other, so step through in twos and return the first position where the pair breaks (or the last element). The sort costs O(n log n) and reorders the input.',
        code: `class Solution {
public:
    int singleNumber(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        for (size_t i = 0; i + 1 < nums.size(); i += 2)
            if (nums[i] != nums[i + 1]) return nums[i];
        return nums.back();
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Hash set',
        idea: 'Insert a value the first time it is seen and erase it the second time; the one value left in the set is the answer. Linear time, but the set can hold up to n/2 values, which breaks the constant-space requirement.',
        code: `class Solution {
public:
    int singleNumber(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums) {
            if (seen.count(x)) seen.erase(x);
            else seen.insert(x);
        }
        return *seen.begin();
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'XOR everything',
        idea: 'XOR all the numbers into one accumulator. Each duplicated value cancels itself out regardless of where its two copies are, leaving exactly the single value.',
        code: `class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int result = 0;
        for (int x : nums) result ^= x;
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'XOR all values so pairs cancel',
    techniqueDistractors: ['Hash map of value frequencies', 'Sort and compare neighbours', 'Sum minus twice the distinct sum'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 4,
      distractors: ['for (int x : nums) result |= x;', 'for (int x : nums) result &= x;', 'for (int x : nums) result += x;'],
      why: 'Only XOR satisfies x ^ x = 0, so every duplicated value cancels and the accumulator ends up holding the unpaired one.',
    },
  },
  {
    id: 'number-of-1-bits',
    num: 191,
    title: 'Number of 1 Bits',
    url: 'https://leetcode.com/problems/number-of-1-bits/',
    difficulty: 'easy',
    pattern: 'bit-manipulation',
    blind75: true,
    summary:
      'Given a positive integer, count how many 1s appear in its binary representation (its Hamming weight). Example: 11 is 1011 in binary → 3.',
    concept:
      'n & (n - 1) clears the lowest set bit of n, because subtracting 1 flips that bit to 0 and turns every lower 0 into 1.',
    intuition:
      'Testing all 32 positions spends time on zero bits too. Since n & (n - 1) removes exactly one set bit per step, looping until n becomes 0 runs once per 1 bit and never looks at the zeros.',
    solutions: [
      {
        title: 'Check every bit',
        idea: 'Shift n right by i for each of the 32 positions and test the lowest bit with & 1. Always 32 iterations, even when only one bit is set.',
        code: `class Solution {
public:
    int hammingWeight(int n) {
        int count = 0;
        for (int i = 0; i < 32; i++)
            if ((n >> i) & 1) count++;
        return count;
    }
};`,
        time: 'O(1)',
        space: 'O(1)',
      },
      {
        title: 'Clear the lowest set bit',
        idea: 'Repeatedly apply n &= n - 1, which strips the lowest 1 bit, and count the steps until n is 0. The loop runs k times, where k is the number of set bits.',
        code: `class Solution {
public:
    int hammingWeight(int n) {
        int count = 0;
        while (n) {
            n &= n - 1;
            count++;
        }
        return count;
    }
};`,
        time: 'O(k)',
        space: 'O(1)',
      },
    ],
    technique: 'Clear lowest set bit with n & (n - 1)',
    techniqueDistractors: ['XOR with a rotating one-bit mask', 'Lookup table of 4-bit popcounts', 'Divide by two and count remainders'],
    complexityDistractors: ['O(32·n) time, O(1) space', 'O(k) time, O(k) space', 'O(log k) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: ['n &= n + 1;', 'n |= n - 1;', 'n ^= n - 1;'],
      why: 'Subtracting 1 flips the lowest set bit and every zero below it, so AND-ing with the original clears exactly that one bit.',
    },
  },
  {
    id: 'counting-bits',
    num: 338,
    title: 'Counting Bits',
    url: 'https://leetcode.com/problems/counting-bits/',
    difficulty: 'easy',
    pattern: 'bit-manipulation',
    blind75: true,
    summary:
      'For a non-negative integer n, return an array of length n + 1 whose i-th entry is the number of 1 bits in i. Example: n = 5 → [0, 1, 1, 2, 1, 2].',
    concept:
      'Bit counts satisfy a recurrence: i >> 1 has the same bits as i minus its lowest one, so bits(i) = bits(i >> 1) + (i & 1). That turns the problem into a one-line DP.',
    intuition:
      'Counting each number from scratch repeats work, since i and i >> 1 share all but one bit. Because i >> 1 < i, its answer is already in the array when i is reached, so each entry costs O(1).',
    solutions: [
      {
        title: 'Popcount each number',
        idea: 'For every i from 0 to n, count its set bits with the x &= x - 1 trick. Each count takes up to log i steps, so the total is O(n log n) and nothing is reused between numbers.',
        code: `class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> ans(n + 1);
        for (int i = 0; i <= n; i++) {
            int x = i;
            while (x) {
                x &= x - 1;
                ans[i]++;
            }
        }
        return ans;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'DP on the shifted value',
        idea: 'Dropping the lowest bit (i >> 1) gives a smaller number whose count is already known; add 1 back if the dropped bit was set. One O(1) step per entry.',
        code: `class Solution {
public:
    vector<int> countBits(int n) {
        vector<int> ans(n + 1, 0);
        for (int i = 1; i <= n; i++)
            ans[i] = ans[i >> 1] + (i & 1);
        return ans;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'DP: bits(i) = bits(i >> 1) + (i & 1)',
    techniqueDistractors: ['DP: bits(i) = bits(i - 1) + 1', 'Popcount every i with a 32-bit loop', 'Gray-code walk from 0 to n'],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n²) time, O(1) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'ans[i] = ans[i >> 1] + 1;',
        'ans[i] = ans[i - 1] + (i & 1);',
        'ans[i] = ans[i & (i - 1)] + (i & 1);',
      ],
      why: 'i >> 1 is i with its lowest bit removed and is already computed; adding i & 1 restores that bit if it was a 1.',
    },
  },
  {
    id: 'reverse-bits',
    num: 190,
    title: 'Reverse Bits',
    url: 'https://leetcode.com/problems/reverse-bits/',
    difficulty: 'easy',
    pattern: 'bit-manipulation',
    blind75: true,
    summary:
      'Reverse the order of the 32 bits of an unsigned integer, so bit 0 becomes bit 31 and so on. Example: 1 (only bit 0 set) → 2147483648 (only bit 31 set).',
    concept:
      'Shifts and masks let you read a number one bit at a time from the bottom (n & 1, n >>= 1) and build another one from the top (result << 1 | bit).',
    intuition:
      'Going through a string of 0s and 1s works but allocates and parses text. Popping the lowest bit of n and pushing it onto the low end of result reverses the order directly, just like reversing digits of a decimal number, in 32 fixed steps.',
    solutions: [
      {
        title: 'Binary string',
        idea: 'Write n as a 32-character bitset string, reverse the string and parse it back. Constant size, but it round-trips through text for something the CPU can do with shifts.',
        code: `class Solution {
public:
    uint32_t reverseBits(uint32_t n) {
        string bits = bitset<32>(n).to_string();
        reverse(bits.begin(), bits.end());
        return (uint32_t)bitset<32>(bits).to_ulong();
    }
};`,
        time: 'O(1)',
        space: 'O(1)',
      },
      {
        title: 'Shift bit by bit',
        idea: 'Repeat 32 times: shift result left to make room, OR in the lowest bit of n, then shift n right. The first bit read ends up as the highest bit written. (A further trick swaps halves, bytes, nibbles, pairs and single bits with masks in five steps, but it is the same O(1).)',
        code: `class Solution {
public:
    uint32_t reverseBits(uint32_t n) {
        uint32_t result = 0;
        for (int i = 0; i < 32; i++) {
            result = (result << 1) | (n & 1);
            n >>= 1;
        }
        return result;
    }
};`,
        time: 'O(1)',
        space: 'O(1)',
      },
    ],
    technique: 'Pop low bit of n, push onto result',
    techniqueDistractors: ['XOR n with its two\'s complement', 'Count set bits and rebuild from top', 'Rotate n left by sixteen bits'],
    complexityDistractors: ['O(n) time, O(1) space', 'O(1) time, O(n) space', 'O(log n) time, O(log n) space'],
    keyLine: {
      line: 5,
      distractors: [
        'result = (result >> 1) | (n & 1);',
        'result = (result << 1) | (n >> 1);',
        'result = (result << 1) & (n & 1);',
      ],
      why: 'Shifting result left makes room at the bottom, and OR-ing in n & 1 appends the bit just read, so bits come out in reverse order.',
    },
  },
  {
    id: 'missing-number',
    num: 268,
    title: 'Missing Number',
    url: 'https://leetcode.com/problems/missing-number/',
    difficulty: 'easy',
    pattern: 'bit-manipulation',
    blind75: true,
    summary:
      'An array holds n distinct numbers taken from the range 0..n, so exactly one number in that range is absent. Return it. Example: [3, 0, 1] → 2.',
    concept:
      'XOR-ing a set of values with a superset cancels everything they share, leaving only the difference. Pairing the indices 0..n with the array values isolates the missing one.',
    intuition:
      'Sorting or a hash set answers "which number is not here?" directly, at a cost in time or memory. If you XOR every number 0..n together with every array value, each present number appears twice and cancels, so the single leftover is the missing one, with no extra storage and no overflow risk.',
    solutions: [
      {
        title: 'Sorting',
        idea: 'After sorting, nums[i] should equal i; the first index where it does not is the answer, or n if every index matches. The sort costs O(n log n).',
        code: `class Solution {
public:
    int missingNumber(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        for (int i = 0; i < (int)nums.size(); i++)
            if (nums[i] != i) return i;
        return nums.size();
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Hash set',
        idea: 'Put all values in a set, then check 0..n and return the first one not present. Linear time, but O(n) extra memory.',
        code: `class Solution {
public:
    int missingNumber(vector<int>& nums) {
        unordered_set<int> present(nums.begin(), nums.end());
        int n = nums.size();
        for (int i = 0; i <= n; i++)
            if (!present.count(i)) return i;
        return -1;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'XOR indices with values',
        idea: 'Start from n (the one index the loop never produces) and XOR in every index i and every value nums[i]. Present numbers appear twice and cancel; the missing number appears once and remains. Summing 0..n and subtracting works too, but XOR cannot overflow.',
        code: `class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int n = nums.size();
        int result = n;
        for (int i = 0; i < n; i++)
            result ^= i ^ nums[i];
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'XOR indices 0..n with all values',
    techniqueDistractors: ['Hash set of the values present', 'Binary search on the sorted array', 'Cyclic sort placing each value home'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n log n) time, O(1) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: ['result ^= nums[i];', 'result ^= i & nums[i];', 'result += i ^ nums[i];'],
      why: 'XOR-ing both the index and the value means every number in 0..n that is present cancels against its copy, leaving only the missing one.',
    },
  },
  {
    id: 'sum-of-two-integers',
    num: 371,
    title: 'Sum of Two Integers',
    url: 'https://leetcode.com/problems/sum-of-two-integers/',
    difficulty: 'medium',
    pattern: 'bit-manipulation',
    blind75: true,
    summary:
      'Add two integers without using the + or - operators. Example: a = 2, b = 3 → 5; a = -2, b = 3 → 1.',
    concept:
      'Binary addition splits into a sum without carries (a ^ b) and the carries themselves ((a & b) << 1). Adding those two again repeats until no carry is left.',
    intuition:
      'Simulating a full adder bit by bit works but needs 32 explicit steps and per-bit bookkeeping. Treating whole words at once, XOR adds every column in parallel and AND finds every column that overflows; each round pushes the carries one place left, so they disappear after at most 32 rounds. Doing the shift on an unsigned value avoids undefined behaviour when the carry reaches the sign bit.',
    solutions: [
      {
        title: 'Bit-by-bit full adder',
        idea: 'Walk the 32 bit positions, computing each sum bit as a ^ b ^ carry and the next carry from the majority of the three bits, exactly like a hardware ripple adder. Correct, including for negatives, but verbose and always 32 steps.',
        code: `class Solution {
public:
    int getSum(int a, int b) {
        unsigned int x = a, y = b, result = 0, carry = 0;
        for (int i = 0; i < 32; i++) {
            unsigned int bitA = (x >> i) & 1, bitB = (y >> i) & 1;
            result |= (bitA ^ bitB ^ carry) << i;
            carry = (bitA & bitB) | (carry & (bitA ^ bitB));
        }
        return (int)result;
    }
};`,
        time: 'O(1)',
        space: 'O(1)',
      },
      {
        title: 'XOR plus shifted carry',
        idea: 'Repeat while there is a carry: compute the carries as (a & b) << 1, replace a with the carry-less sum a ^ b, and make the carries the new b. Each round moves the carries left, so the loop ends within 32 rounds.',
        code: `class Solution {
public:
    int getSum(int a, int b) {
        while (b != 0) {
            unsigned int carry = (unsigned int)(a & b) << 1;
            a ^= b;
            b = (int)carry;
        }
        return a;
    }
};`,
        time: 'O(1)',
        space: 'O(1)',
      },
    ],
    technique: 'XOR for sum, AND-shift for carry, loop',
    techniqueDistractors: ['OR for sum, XOR-shift for carry', 'Repeated increment with ++ and --', 'Logarithm and exponent identity'],
    complexityDistractors: ['O(n) time, O(1) space', 'O(log n) time, O(log n) space', 'O(1) time, O(n) space'],
    keyLine: {
      line: 4,
      distractors: [
        'unsigned int carry = (unsigned int)(a | b) << 1;',
        'unsigned int carry = (unsigned int)(a ^ b) << 1;',
        'unsigned int carry = (unsigned int)(a & b) >> 1;',
      ],
      why: 'A carry is produced exactly where both bits are 1 (a & b), and it belongs in the next column up, hence the left shift.',
    },
  },
  {
    id: 'reverse-integer',
    num: 7,
    title: 'Reverse Integer',
    url: 'https://leetcode.com/problems/reverse-integer/',
    difficulty: 'medium',
    pattern: 'bit-manipulation',
    blind75: false,
    summary:
      'Reverse the decimal digits of a signed 32-bit integer, keeping its sign; if the result does not fit in 32 bits, return 0. Assume 64-bit integers are unavailable. Example: -123 → -321; 1534236469 → 0.',
    concept:
      'Pop digits with % 10 and / 10 and push them with result * 10 + digit, checking for overflow before the multiply instead of after it.',
    intuition:
      'Converting to a string and parsing into a 64-bit value makes overflow easy to spot, but the problem forbids wider types. The only moment the result can overflow is result * 10 + digit, so compare result with INT_MAX / 10 (and INT_MIN / 10) beforehand; if it is already past that bound, the next push must overflow.',
    solutions: [
      {
        title: 'String and 64-bit parse',
        idea: 'Strip the sign, reverse the digit string, parse it as a long long, reapply the sign and range-check. Simple, but it relies on a 64-bit type, which the problem rules out.',
        code: `class Solution {
public:
    int reverse(int x) {
        string s = to_string(x);
        bool negative = s[0] == '-';
        if (negative) s = s.substr(1);
        std::reverse(s.begin(), s.end());
        long long value = stoll(s);
        if (negative) value = -value;
        if (value < INT_MIN || value > INT_MAX) return 0;
        return (int)value;
    }
};`,
        time: 'O(log x)',
        space: 'O(log x)',
      },
      {
        title: 'Pop and push digits',
        idea: 'Take the last digit with x % 10 (negative for negative x in C++, so the sign carries through), drop it with x /= 10, and append it to result. Before appending, check that result * 10 + digit stays inside the int range.',
        code: `class Solution {
public:
    int reverse(int x) {
        int result = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;
            if (result > INT_MAX / 10 || (result == INT_MAX / 10 && digit > 7)) return 0;
            if (result < INT_MIN / 10 || (result == INT_MIN / 10 && digit < -8)) return 0;
            result = result * 10 + digit;
        }
        return result;
    }
};`,
        time: 'O(log x)',
        space: 'O(1)',
      },
    ],
    technique: 'Pop/push digits with pre-multiply overflow check',
    techniqueDistractors: ['Reverse digit string, parse as 64-bit', 'Catch overflow after multiplying by ten', 'Reverse the bits with shifts and masks'],
    complexityDistractors: ['O(log x) time, O(log x) space', 'O(x) time, O(1) space', 'O(1) time, O(log x) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (result * 10 + digit > INT_MAX) return 0;',
        'if (result > INT_MAX / 10 && digit > 7) return 0;',
        'if (result >= INT_MAX / 10) return 0;',
      ],
      why: 'result * 10 + digit overflows exactly when result is already above INT_MAX / 10, or equal to it with a last digit above 7, so the check must happen before the multiply.',
    },
  },
];
