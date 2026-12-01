import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'invert-binary-tree',
    num: 226,
    title: 'Invert Binary Tree',
    url: 'https://leetcode.com/problems/invert-binary-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: true,
    summary:
      'Mirror a binary tree so every node\'s left and right children trade places, and return the root. Example: [4, 2, 7, 1, 3, 6, 9] → [4, 7, 2, 9, 6, 3, 1].',
    concept:
      'Recursive tree transformations: solve the problem for both subtrees, then combine the results at the current node.',
    intuition:
      'A mirrored tree is a root whose left child is the mirror of the old right subtree, and vice versa. That definition is itself the recursion, so each node is visited once; any traversal order works because every node just swaps its own two pointers.',
    solutions: [
      {
        title: 'BFS with a queue',
        idea: 'Visit nodes level by level and swap each node\'s children as it is dequeued. Linear time, but the queue can hold a whole level, up to about n/2 nodes, and the code is longer than the recursive definition.',
        code: `class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            swap(node->left, node->right);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        return root;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Recursive DFS',
        idea: 'Invert the right subtree and hang it on the left, and hang the inverted (saved) left subtree on the right. The stack only holds one root-to-leaf path, O(h).',
        code: `class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        TreeNode* left = invertTree(root->left);
        root->left = invertTree(root->right);
        root->right = left;
        return root;
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'Recursive DFS swapping child subtrees',
    techniqueDistractors: ['In-order traversal into an array', 'Two pointers on level-order array', 'Rotate each node left then right'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n log n) time, O(h) space', 'O(h) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'root->left = invertTree(root->left);',
        'root->left = root->right;',
        'root->right = invertTree(root->right);',
      ],
      why: 'The new left child must be the old right subtree, itself inverted; the old left was saved first so it is not overwritten.',
    },
  },
  {
    id: 'maximum-depth-of-binary-tree',
    num: 104,
    title: 'Maximum Depth of Binary Tree',
    url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: true,
    summary:
      'Return the number of nodes on the longest path from the root down to any leaf. Example: [3, 9, 20, null, null, 15, 7] → 3.',
    concept:
      'Post-order DFS: a node\'s answer is computed from its children\'s answers, here depth = 1 + max(left depth, right depth).',
    intuition:
      'You can count levels with BFS, but depth has a direct recursive definition: an empty tree has depth 0, and any other tree is one level deeper than its deeper subtree. Each node is visited once, and the recursion uses stack space proportional to the height instead of the widest level.',
    solutions: [
      {
        title: 'BFS level count',
        idea: 'Process the tree one level at a time with a queue, incrementing a counter per level. Linear time, but the queue holds an entire level, which can be O(n) for a bushy tree.',
        code: `class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return 0;
        queue<TreeNode*> q;
        q.push(root);
        int depth = 0;
        while (!q.empty()) {
            depth++;
            for (int i = q.size(); i > 0; i--) {
                TreeNode* node = q.front();
                q.pop();
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
        }
        return depth;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Recursive DFS',
        idea: 'Return 0 for an empty tree, otherwise 1 plus the larger of the two subtree depths.',
        code: `class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return 0;
        return 1 + max(maxDepth(root->left), maxDepth(root->right));
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'Post-order DFS: 1 + max(child depths)',
    techniqueDistractors: ['Pre-order DFS: 1 + min(child depths)', 'Binary search on the tree height', 'Count nodes and take log base 2'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(log n) time, O(1) space', 'O(n²) time, O(h) space'],
    keyLine: {
      line: 4,
      distractors: [
        'return max(maxDepth(root->left), maxDepth(root->right));',
        'return 1 + min(maxDepth(root->left), maxDepth(root->right));',
        'return 1 + maxDepth(root->left) + maxDepth(root->right);',
      ],
      why: 'The current node adds one level on top of whichever subtree goes deeper, so it is 1 plus the maximum, not the minimum or the sum.',
    },
  },
  {
    id: 'diameter-of-binary-tree',
    num: 543,
    title: 'Diameter of Binary Tree',
    url: 'https://leetcode.com/problems/diameter-of-binary-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: false,
    summary:
      'Find the number of edges on the longest path between any two nodes of a binary tree; the path does not have to pass through the root. Example: [1, 2, 3, 4, 5] → 3 (the path 4 → 2 → 1 → 3).',
    concept:
      'A DFS can return one value to its parent (the height) while updating a global answer from both children (the best path that bends at this node).',
    intuition:
      'Every path has a highest node where it bends, and its length there is height(left) + height(right). Computing heights separately for each candidate node repeats work; instead, the same post-order DFS that returns heights can check left + right at every node on the way back up.',
    solutions: [
      {
        title: 'Height at every node',
        idea: 'For each node, compute the heights of its two subtrees from scratch and take the larger of that sum and the diameters of the subtrees. Heights are recomputed for every ancestor, which is O(n²) on a skewed tree.',
        code: `class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {
        if (!root) return 0;
        int through = height(root->left) + height(root->right);
        return max({through, diameterOfBinaryTree(root->left), diameterOfBinaryTree(root->right)});
    }

private:
    int height(TreeNode* node) {
        if (!node) return 0;
        return 1 + max(height(node->left), height(node->right));
    }
};`,
        time: 'O(n²)',
        space: 'O(h)',
      },
      {
        title: 'Single DFS returning height',
        idea: 'One post-order DFS returns each subtree\'s height and, at every node, updates the best diameter with left height + right height. Each node is processed once.',
        code: `class Solution {
public:
    int diameterOfBinaryTree(TreeNode* root) {
        int best = 0;
        height(root, best);
        return best;
    }

private:
    int height(TreeNode* node, int& best) {
        if (!node) return 0;
        int left = height(node->left, best);
        int right = height(node->right, best);
        best = max(best, left + right);
        return 1 + max(left, right);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'DFS returns height, tracks left + right',
    techniqueDistractors: ['BFS from root to farthest leaf', 'DFS returns size, tracks max size', 'Twice the maximum depth minus one'],
    complexityDistractors: ['O(n²) time, O(h) space', 'O(n) time, O(n²) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 13,
      distractors: [
        'best = max(best, left + right + 1);',
        'best = max(left, right);',
        'best = max(best, max(left, right));',
      ],
      why: 'The longest path bending at this node goes down both sides, left + right edges; heights count edges to the bottom, so no extra +1 is needed.',
    },
  },
  {
    id: 'balanced-binary-tree',
    num: 110,
    title: 'Balanced Binary Tree',
    url: 'https://leetcode.com/problems/balanced-binary-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: false,
    summary:
      'Decide whether a binary tree is height-balanced: at every node, the heights of the left and right subtrees differ by at most 1. Example: [3, 9, 20, null, null, 15, 7] → true; [1, 2, 2, 3, 3, null, null, 4, 4] → false.',
    concept:
      'Bottom-up DFS that returns a height and uses a sentinel (-1) to signal failure, so validity and height travel together in one pass.',
    intuition:
      'Checking each node top-down calls a height function that walks the whole subtree again, so deep nodes are measured many times. Computing heights bottom-up gives each node its children\'s heights for free; as soon as any subtree is unbalanced, returning -1 short-circuits everything above it.',
    solutions: [
      {
        title: 'Top-down height checks',
        idea: 'At each node, compute both subtree heights from scratch, compare them, then recurse into both children. Heights are recomputed for every ancestor, so a skewed tree costs O(n²).',
        code: `class Solution {
public:
    bool isBalanced(TreeNode* root) {
        if (!root) return true;
        if (abs(height(root->left) - height(root->right)) > 1) return false;
        return isBalanced(root->left) && isBalanced(root->right);
    }

private:
    int height(TreeNode* node) {
        if (!node) return 0;
        return 1 + max(height(node->left), height(node->right));
    }
};`,
        time: 'O(n²)',
        space: 'O(h)',
      },
      {
        title: 'Bottom-up with -1 sentinel',
        idea: 'A single post-order DFS returns the height of a balanced subtree, or -1 if it is unbalanced anywhere. Each node compares its children\'s heights once and propagates -1 upward immediately.',
        code: `class Solution {
public:
    bool isBalanced(TreeNode* root) {
        return check(root) != -1;
    }

private:
    int check(TreeNode* node) {
        if (!node) return 0;
        int left = check(node->left);
        if (left == -1) return -1;
        int right = check(node->right);
        if (right == -1) return -1;
        if (abs(left - right) > 1) return -1;
        return 1 + max(left, right);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'Post-order height DFS with -1 sentinel',
    techniqueDistractors: ['Compare min depth with max depth', 'Level-order BFS counting each level', 'In-order traversal checking sortedness'],
    complexityDistractors: ['O(n²) time, O(h) space', 'O(n log n) time, O(h) space', 'O(n) time, O(n²) space'],
    keyLine: {
      line: 13,
      distractors: [
        'if (abs(left - right) > 2) return -1;',
        'if (left - right > 1) return -1;',
        'if (abs(left - right) > 0) return -1;',
      ],
      why: 'Balanced means the two heights differ by at most 1 in either direction, so the absolute difference must exceed 1 to fail.',
    },
  },
  {
    id: 'same-tree',
    num: 100,
    title: 'Same Tree',
    url: 'https://leetcode.com/problems/same-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: true,
    summary:
      'Given the roots of two binary trees, return true if they have identical shape and identical values at every position. Example: [1, 2, 3] and [1, 2, 3] → true; [1, 2] and [1, null, 2] → false.',
    concept:
      'Simultaneous recursion over two trees: compare the current pair of nodes, then recurse on matching children.',
    intuition:
      'Serialising both trees with null markers and comparing strings works, but always walks and stores both whole trees. Two trees are equal exactly when both roots are null, or both exist with equal values and equal left and right subtrees, so a paired recursion can stop at the first mismatch and needs no extra storage beyond the call stack.',
    solutions: [
      {
        title: 'Serialise and compare',
        idea: 'Write each tree as a pre-order string with a marker for every null child (so shape is captured), then compare the strings. Linear, but builds two O(n) strings and never stops early.',
        code: `class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        string a, b;
        serialize(p, a);
        serialize(q, b);
        return a == b;
    }

private:
    void serialize(TreeNode* node, string& out) {
        if (!node) {
            out += "#,";
            return;
        }
        out += to_string(node->val) + ",";
        serialize(node->left, out);
        serialize(node->right, out);
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Paired recursion',
        idea: 'If both nodes are null they match; if only one is null or the values differ they do not; otherwise both left subtrees and both right subtrees must match.',
        code: `class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        if (!p && !q) return true;
        if (!p || !q || p->val != q->val) return false;
        return isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'Paired DFS comparing nodes and children',
    techniqueDistractors: ['Compare in-order traversals only', 'Hash each subtree, compare roots only', 'BFS on one tree, binary search other'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(h) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 5,
      distractors: [
        'return isSameTree(p->left, q->right) && isSameTree(p->right, q->left);',
        'return isSameTree(p->left, q->left) || isSameTree(p->right, q->right);',
        'return isSameTree(p->left, q->left);',
      ],
      why: 'Equal trees need the left subtrees to match each other and the right subtrees to match each other, both at once.',
    },
  },
  {
    id: 'subtree-of-another-tree',
    num: 572,
    title: 'Subtree of Another Tree',
    url: 'https://leetcode.com/problems/subtree-of-another-tree/',
    difficulty: 'easy',
    pattern: 'trees',
    blind75: true,
    summary:
      'Return true if some node of the tree root has a subtree (that node plus all its descendants) identical in shape and values to subRoot. Example: root = [3, 4, 5, 1, 2], subRoot = [4, 1, 2] → true.',
    concept:
      'Tree matching reduces to sequence matching: a pre-order serialisation with explicit null markers identifies a tree uniquely, and every subtree is a contiguous block of it.',
    intuition:
      'Running Same Tree from every node of root is simple but costs O(m·n). Serialise both trees in pre-order with a token for every null; because such an encoding is self-delimiting, subRoot is a subtree exactly when its sequence appears as a contiguous run in root\'s sequence, which KMP finds in linear time.',
    solutions: [
      {
        title: 'Same-tree check at every node',
        idea: 'Walk root; at each node run the paired "same tree" recursion against subRoot. Each check can walk all of subRoot, so the total is O(m·n) for m and n nodes.',
        code: `class Solution {
public:
    bool isSubtree(TreeNode* root, TreeNode* subRoot) {
        if (!root) return false;
        if (same(root, subRoot)) return true;
        return isSubtree(root->left, subRoot) || isSubtree(root->right, subRoot);
    }

private:
    bool same(TreeNode* a, TreeNode* b) {
        if (!a && !b) return true;
        if (!a || !b || a->val != b->val) return false;
        return same(a->left, b->left) && same(a->right, b->right);
    }
};`,
        time: 'O(m·n)',
        space: 'O(m + n)',
      },
      {
        title: 'Serialise + KMP',
        idea: 'Serialise both trees in pre-order into integer sequences, using a sentinel for null children, then search for subRoot\'s sequence inside root\'s with the KMP failure function so the scan never backs up.',
        code: `class Solution {
public:
    bool isSubtree(TreeNode* root, TreeNode* subRoot) {
        vector<int> text, pattern;
        serialize(root, text);
        serialize(subRoot, pattern);
        vector<size_t> fail(pattern.size(), 0);
        for (size_t i = 1, k = 0; i < pattern.size(); i++) {
            while (k > 0 && pattern[i] != pattern[k]) k = fail[k - 1];
            if (pattern[i] == pattern[k]) k++;
            fail[i] = k;
        }
        for (size_t i = 0, k = 0; i < text.size(); i++) {
            while (k > 0 && text[i] != pattern[k]) k = fail[k - 1];
            if (text[i] == pattern[k]) k++;
            if (k == pattern.size()) return true;
        }
        return false;
    }

private:
    static constexpr int NIL = INT_MIN;

    void serialize(TreeNode* node, vector<int>& out) {
        if (!node) {
            out.push_back(NIL);
            return;
        }
        out.push_back(node->val);
        serialize(node->left, out);
        serialize(node->right, out);
    }
};`,
        time: 'O(m + n)',
        space: 'O(m + n)',
      },
    ],
    technique: 'Pre-order serialisation with nulls + KMP',
    techniqueDistractors: ['In-order serialisation + substring search', 'BFS from root comparing level sizes', 'Hash set of every subtree\'s node sum'],
    complexityDistractors: ['O(m·n) time, O(m + n) space', 'O(m + n) time, O(1) space', 'O(m log n) time, O(n) space'],
    keyLine: {
      line: 13,
      distractors: [
        'while (k > 0 && text[i] != pattern[k]) k = 0;',
        'while (k > 0 && text[i] != pattern[k]) k = fail[k];',
        'while (k > 0 && text[i] == pattern[k]) k = fail[k - 1];',
      ],
      why: 'On a mismatch KMP falls back to the longest proper prefix of the matched part that is also its suffix, fail[k - 1], so no possible match is skipped and i never moves backwards.',
    },
  },
  {
    id: 'lowest-common-ancestor-of-a-binary-search-tree',
    num: 235,
    title: 'Lowest Common Ancestor of a Binary Search Tree',
    url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: true,
    summary:
      'Given a binary search tree and two of its nodes p and q, return their lowest common ancestor: the deepest node that has both in its subtree (a node counts as its own descendant). Example: in [6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], p = 2, q = 8 → 6; p = 2, q = 4 → 2.',
    concept:
      'BST ordering tells you which side of a node any value lies on, so you can steer down a single path instead of exploring the whole tree.',
    intuition:
      'The general binary-tree LCA has to search both subtrees. In a BST, if p and q are both smaller than the current node they are both on the left, if both larger both on the right; the first node where they split (or that equals one of them) is the LCA. That walks one root-to-node path with no recursion.',
    solutions: [
      {
        title: 'General binary-tree LCA',
        idea: 'Recurse into both subtrees; a node is the LCA if p and q are found on different sides, or if it is p or q itself. Works for any binary tree but ignores the BST ordering, so it may visit all n nodes.',
        code: `class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (!root || root == p || root == q) return root;
        TreeNode* left = lowestCommonAncestor(root->left, p, q);
        TreeNode* right = lowestCommonAncestor(root->right, p, q);
        if (left && right) return root;
        return left ? left : right;
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
      {
        title: 'Walk down using BST order',
        idea: 'Starting at the root, move left while both values are smaller than the node, right while both are larger, and stop at the first node where they are not on the same side.',
        code: `class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        TreeNode* node = root;
        while (node) {
            if (p->val < node->val && q->val < node->val) node = node->left;
            else if (p->val > node->val && q->val > node->val) node = node->right;
            else return node;
        }
        return nullptr;
    }
};`,
        time: 'O(h)',
        space: 'O(1)',
      },
    ],
    technique: 'Iterative BST walk to the split point',
    techniqueDistractors: ['Store root-to-node paths, compare', 'Euler tour plus range-minimum query', 'Binary lifting with ancestor tables'],
    complexityDistractors: ['O(n) time, O(h) space', 'O(h) time, O(h) space', 'O(log n) time, O(n) space'],
    keyLine: {
      line: 5,
      distractors: [
        'if (p->val < node->val || q->val < node->val) node = node->left;',
        'if (p->val < node->val && q->val < node->val) node = node->right;',
        'if (p->val <= node->val && q->val <= node->val) node = node->left;',
      ],
      why: 'Only when both values are strictly smaller does the whole answer lie in the left subtree; if one equals the node or they fall on different sides, this node is the LCA.',
    },
  },
  {
    id: 'binary-tree-level-order-traversal',
    num: 102,
    title: 'Binary Tree Level Order Traversal',
    url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: true,
    summary:
      'Return the node values of a binary tree grouped by depth, each level listed left to right. Example: [3, 9, 20, null, null, 15, 7] → [[3], [9, 20], [15, 7]].',
    concept:
      'Breadth-first search with a queue visits nodes in order of distance from the root; snapshotting the queue size separates one level from the next.',
    intuition:
      'Collecting each depth with its own DFS revisits the upper levels once per level. A FIFO queue naturally finishes every node at depth d before any at depth d + 1, and the queue size at the start of a round is exactly the number of nodes in the current level, so one pass groups them.',
    solutions: [
      {
        title: 'One DFS per depth',
        idea: 'Compute the height, then for each depth d run a DFS that collects nodes exactly d steps from the root, left before right. Every pass re-walks the levels above d, which is O(n²) for a skewed tree.',
        code: `class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> result;
        int h = height(root);
        for (int d = 0; d < h; d++) {
            result.push_back({});
            collect(root, d, result.back());
        }
        return result;
    }

private:
    int height(TreeNode* node) {
        if (!node) return 0;
        return 1 + max(height(node->left), height(node->right));
    }

    void collect(TreeNode* node, int depth, vector<int>& level) {
        if (!node) return;
        if (depth == 0) {
            level.push_back(node->val);
            return;
        }
        collect(node->left, depth - 1, level);
        collect(node->right, depth - 1, level);
    }
};`,
        time: 'O(n²)',
        space: 'O(h)',
      },
      {
        title: 'BFS by level',
        idea: 'Push the root into a queue. Each round, record how many nodes the queue holds, pop exactly that many into one level list and push their children, which form the next level.',
        code: `class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> result;
        if (!root) return result;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int size = q.size();
            vector<int> level;
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front();
                q.pop();
                level.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            result.push_back(level);
        }
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'BFS with queue-size snapshot per level',
    techniqueDistractors: ['Pre-order DFS with an explicit stack', 'In-order traversal split by value', 'Two stacks alternating directions'],
    complexityDistractors: ['O(n²) time, O(h) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['int size = q.size() - 1;', 'int size = level.size();', 'int size = result.size();'],
      why: 'At the start of a round the queue holds exactly the current level; fixing that count before children are pushed stops the next level leaking into this one.',
    },
  },
  {
    id: 'binary-tree-right-side-view',
    num: 199,
    title: 'Binary Tree Right Side View',
    url: 'https://leetcode.com/problems/binary-tree-right-side-view/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: false,
    summary:
      'Imagine looking at a binary tree from its right side and return the values you can see, top to bottom: the rightmost node of each level. Example: [1, 2, 3, null, 5, null, 4] → [1, 3, 4].',
    concept:
      'Per-level questions can be answered by BFS, or by a DFS that carries the depth and uses the size of the answer so far to detect the first visit to a new level.',
    intuition:
      'BFS by level works: take the last node of each round. But if a DFS visits the right child before the left, the first node it reaches at each depth is the rightmost one; "first time at this depth" is simply depth == result.size(). That needs only the recursion stack, not a queue holding a whole level.',
    solutions: [
      {
        title: 'BFS, last node per level',
        idea: 'Process the tree level by level and append the last node popped in each round. Linear time, but the queue can hold about n/2 nodes for a wide tree.',
        code: `class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> result;
        if (!root) return result;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front();
                q.pop();
                if (i == size - 1) result.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
        }
        return result;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Right-first DFS',
        idea: 'Recurse right child before left, passing the depth. When the depth equals the number of values collected so far, this is the first (rightmost) node at that depth, so record it.',
        code: `class Solution {
public:
    vector<int> rightSideView(TreeNode* root) {
        vector<int> result;
        dfs(root, 0, result);
        return result;
    }

private:
    void dfs(TreeNode* node, int depth, vector<int>& result) {
        if (!node) return;
        if (depth == (int)result.size()) result.push_back(node->val);
        dfs(node->right, depth + 1, result);
        dfs(node->left, depth + 1, result);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'Right-first DFS, record first node per depth',
    techniqueDistractors: ['Follow right pointers from the root only', 'Left-first DFS, record first per depth', 'In-order traversal, keep last per depth'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(h) time, O(1) space', 'O(n log n) time, O(h) space'],
    keyLine: {
      line: 11,
      distractors: [
        'if (depth < (int)result.size()) result.push_back(node->val);',
        'if (depth == (int)result.size() - 1) result.push_back(node->val);',
        'if (depth > (int)result.size()) result.push_back(node->val);',
      ],
      why: 'result has one entry per depth already seen, so depth == result.size() means this is the first node reached at a new depth, which right-first order makes the rightmost.',
    },
  },
  {
    id: 'count-good-nodes-in-binary-tree',
    num: 1448,
    title: 'Count Good Nodes in Binary Tree',
    url: 'https://leetcode.com/problems/count-good-nodes-in-binary-tree/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: false,
    summary:
      'A node is good if no node on the path from the root down to it has a larger value. Count the good nodes. Example: [3, 1, 4, 3, null, 1, 5] → 4 (3, 4, the lower 3 and 5).',
    concept:
      'Pass state down a DFS: each call receives a summary of its root-to-node path, here just the maximum value seen so far.',
    intuition:
      'Keeping the whole path and scanning it at every node costs O(h) per node. A node is good exactly when its value is at least the path maximum, and that maximum is the only thing about the path that matters, so passing it down as a parameter makes each check O(1).',
    solutions: [
      {
        title: 'Carry the whole path',
        idea: 'DFS with a vector holding the values on the current root-to-node path; at each node scan the path for a larger value, then push, recurse and pop. Each check costs O(h), so the total is O(n·h).',
        code: `class Solution {
public:
    int goodNodes(TreeNode* root) {
        vector<int> path;
        return dfs(root, path);
    }

private:
    int dfs(TreeNode* node, vector<int>& path) {
        if (!node) return 0;
        bool good = true;
        for (int v : path)
            if (v > node->val) good = false;
        path.push_back(node->val);
        int count = good + dfs(node->left, path) + dfs(node->right, path);
        path.pop_back();
        return count;
    }
};`,
        time: 'O(n·h)',
        space: 'O(h)',
      },
      {
        title: 'DFS carrying the path maximum',
        idea: 'Pass the maximum value on the path so far into each call. The node is good if its value is at least that maximum; children receive the updated maximum.',
        code: `class Solution {
public:
    int goodNodes(TreeNode* root) {
        return dfs(root, INT_MIN);
    }

private:
    int dfs(TreeNode* node, int maxSoFar) {
        if (!node) return 0;
        int good = node->val >= maxSoFar ? 1 : 0;
        int nextMax = max(maxSoFar, node->val);
        return good + dfs(node->left, nextMax) + dfs(node->right, nextMax);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'DFS passing the running path maximum',
    techniqueDistractors: ['BFS comparing each node with parent', 'In-order traversal with a min-heap', 'Post-order DFS returning subtree max'],
    complexityDistractors: ['O(n·h) time, O(h) space', 'O(n log n) time, O(n) space', 'O(n) time, O(n²) space'],
    keyLine: {
      line: 9,
      distractors: [
        'int good = node->val > maxSoFar ? 1 : 0;',
        'int good = node->val <= maxSoFar ? 1 : 0;',
        'int good = node->val >= 0 ? 1 : 0;',
      ],
      why: 'A node is good when nothing above it is larger, so a value equal to the path maximum still counts; strict > would miss ties.',
    },
  },
  {
    id: 'validate-binary-search-tree',
    num: 98,
    title: 'Validate Binary Search Tree',
    url: 'https://leetcode.com/problems/validate-binary-search-tree/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: true,
    summary:
      'Decide whether a binary tree is a valid BST: every value in a node\'s left subtree is strictly smaller than it and every value in its right subtree strictly larger. Example: [2, 1, 3] → true; [5, 1, 4, null, null, 3, 6] → false (3 sits in 5\'s right subtree).',
    concept:
      'Each node in a BST must fall inside an open interval set by its ancestors; passing (low, high) bounds down a DFS checks the global property locally.',
    intuition:
      'Comparing a node only with its children misses violations deeper down, and checking it against every descendant is O(n²). Going left tightens the upper bound to the parent\'s value and going right tightens the lower bound, so each node only needs one comparison against the interval it inherits.',
    solutions: [
      {
        title: 'Check against every descendant',
        idea: 'At each node, verify that all values in the left subtree are smaller and all in the right subtree are larger, then recurse. Each node is rechecked by all its ancestors, which is O(n²) on a skewed tree.',
        code: `class Solution {
public:
    bool isValidBST(TreeNode* root) {
        if (!root) return true;
        if (!allLess(root->left, root->val) || !allGreater(root->right, root->val)) return false;
        return isValidBST(root->left) && isValidBST(root->right);
    }

private:
    bool allLess(TreeNode* node, int bound) {
        if (!node) return true;
        return node->val < bound && allLess(node->left, bound) && allLess(node->right, bound);
    }

    bool allGreater(TreeNode* node, int bound) {
        if (!node) return true;
        return node->val > bound && allGreater(node->left, bound) && allGreater(node->right, bound);
    }
};`,
        time: 'O(n²)',
        space: 'O(h)',
      },
      {
        title: 'DFS with (low, high) bounds',
        idea: 'Pass an open interval down the recursion: the left child inherits (low, node->val) and the right child (node->val, high). The bounds are 64-bit so nodes holding INT_MIN or INT_MAX are still handled.',
        code: `class Solution {
public:
    bool isValidBST(TreeNode* root) {
        return valid(root, LLONG_MIN, LLONG_MAX);
    }

private:
    bool valid(TreeNode* node, long long low, long long high) {
        if (!node) return true;
        if (node->val <= low || node->val >= high) return false;
        return valid(node->left, low, node->val) && valid(node->right, node->val, high);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'DFS passing an open (low, high) range',
    techniqueDistractors: ['Compare each node with its children', 'BFS checking each level is sorted', 'Post-order DFS returning subtree sums'],
    complexityDistractors: ['O(n²) time, O(h) space', 'O(n log n) time, O(n) space', 'O(h) time, O(1) space'],
    keyLine: {
      line: 10,
      distractors: [
        'return valid(node->left, node->val, high) && valid(node->right, low, node->val);',
        'return valid(node->left, low, high) && valid(node->right, low, high);',
        'return valid(node->left, low, node->val) || valid(node->right, node->val, high);',
      ],
      why: 'Everything on the left must stay below this node (new upper bound) and everything on the right above it (new lower bound), and both sides must be valid.',
    },
  },
  {
    id: 'kth-smallest-element-in-a-bst',
    num: 230,
    title: 'Kth Smallest Element in a BST',
    url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: true,
    summary:
      'Given a BST and an integer k (1-indexed), return the k-th smallest value stored in it. Example: [3, 1, 4, null, 2], k = 1 → 1.',
    concept:
      'In-order traversal of a BST visits values in sorted order; an explicit stack lets you pause the traversal as soon as you have what you need.',
    intuition:
      'Collecting the whole in-order sequence into an array works but visits all n nodes. Since in-order produces values in ascending order, the k-th node it emits is the answer; an iterative traversal can stop right there, after descending the left spine (h nodes) and emitting k values.',
    solutions: [
      {
        title: 'In-order into an array',
        idea: 'Do a full recursive in-order traversal into a vector, which is sorted, and return element k - 1. Always visits every node and stores all n values.',
        code: `class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        vector<int> values;
        inorder(root, values);
        return values[k - 1];
    }

private:
    void inorder(TreeNode* node, vector<int>& values) {
        if (!node) return;
        inorder(node->left, values);
        values.push_back(node->val);
        inorder(node->right, values);
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Iterative in-order, stop at k',
        idea: 'Push the left spine onto a stack, pop the smallest remaining node, count it, then continue from its right child. Return as soon as the count reaches k.',
        code: `class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        stack<TreeNode*> st;
        TreeNode* node = root;
        while (true) {
            while (node) {
                st.push(node);
                node = node->left;
            }
            node = st.top();
            st.pop();
            if (--k == 0) return node->val;
            node = node->right;
        }
    }
};`,
        time: 'O(h + k)',
        space: 'O(h)',
      },
    ],
    technique: 'Iterative in-order with early stop at k',
    techniqueDistractors: ['Max-heap of size k over all values', 'Pre-order DFS counting nodes seen', 'Binary search on the root value'],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n log k) time, O(k) space', 'O(log n) time, O(1) space'],
    keyLine: {
      line: 12,
      distractors: [
        'if (k-- == 0) return node->val;',
        'if (--k == 1) return node->val;',
        'if (k == 0) return node->val;',
      ],
      why: 'Each pop emits the next smallest value; decrementing first means the pop that brings k to zero is exactly the k-th one.',
    },
  },
  {
    id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    num: 105,
    title: 'Construct Binary Tree from Preorder and Inorder Traversal',
    url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
    difficulty: 'medium',
    pattern: 'trees',
    blind75: true,
    summary:
      'Rebuild a binary tree with distinct values from its pre-order and in-order traversals and return its root. Example: preorder = [3, 9, 20, 15, 7], inorder = [9, 3, 15, 20, 7] → [3, 9, 20, null, null, 15, 7].',
    concept:
      'Pre-order gives roots in the order they are created; in-order splits the remaining values into the left and right subtrees around each root.',
    intuition:
      'The next pre-order value is always the root of the current subtree, and its position in the in-order array tells you how many values go left and right. Searching for that position linearly costs O(n) per node; precomputing a value → index map makes each split O(1), and consuming pre-order with a single moving pointer (left subtree first) avoids slicing arrays.',
    solutions: [
      {
        title: 'Recursion with linear search',
        idea: 'Take the next pre-order value as the root, scan the current in-order range for it, then build the left range and the right range recursively. The scan makes it O(n²) for a skewed tree.',
        code: `class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        int pre = 0;
        return build(preorder, inorder, pre, 0, (int)inorder.size() - 1);
    }

private:
    TreeNode* build(vector<int>& preorder, vector<int>& inorder, int& pre, int lo, int hi) {
        if (lo > hi) return nullptr;
        int rootVal = preorder[pre++];
        int mid = lo;
        while (inorder[mid] != rootVal) mid++;
        TreeNode* root = new TreeNode(rootVal);
        root->left = build(preorder, inorder, pre, lo, mid - 1);
        root->right = build(preorder, inorder, pre, mid + 1, hi);
        return root;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Hash map of in-order indices',
        idea: 'Map every value to its in-order index once. Then each recursive call takes the next pre-order value as root, looks up its index in O(1), and builds the left range before the right, matching pre-order.',
        code: `class Solution {
public:
    TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
        for (int i = 0; i < (int)inorder.size(); i++) index[inorder[i]] = i;
        pre = 0;
        return build(preorder, 0, (int)inorder.size() - 1);
    }

private:
    unordered_map<int, int> index;
    int pre = 0;

    TreeNode* build(vector<int>& preorder, int lo, int hi) {
        if (lo > hi) return nullptr;
        int rootVal = preorder[pre++];
        int mid = index[rootVal];
        TreeNode* root = new TreeNode(rootVal);
        root->left = build(preorder, lo, mid - 1);
        root->right = build(preorder, mid + 1, hi);
        return root;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Pre-order pointer + in-order index map',
    techniqueDistractors: ['Post-order pointer + sorted in-order', 'Insert pre-order values into a BST', 'BFS pairing each level of both arrays'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 17,
      distractors: [
        'root->left = build(preorder, lo, mid);',
        'root->left = build(preorder, mid + 1, hi);',
        'root->left = build(preorder, lo + 1, mid);',
      ],
      why: 'Values left of the root in in-order, lo..mid - 1, form the left subtree, and pre-order lists that whole subtree right after the root, so it must be built first.',
    },
  },
  {
    id: 'binary-tree-maximum-path-sum',
    num: 124,
    title: 'Binary Tree Maximum Path Sum',
    url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
    difficulty: 'hard',
    pattern: 'trees',
    blind75: true,
    summary:
      'A path is any sequence of connected nodes with no node repeated (it need not include the root). Return the largest possible sum of node values over all non-empty paths. Example: [-10, 9, 20, null, null, 15, 7] → 42 (15 → 20 → 7).',
    concept:
      'DFS that returns a one-sided "gain" to the parent while updating a global answer with the two-sided path that bends at the current node.',
    intuition:
      'Every path has a top node where it bends, with value node + best downward gain on the left + best downward gain on the right; a negative gain should simply be dropped (clamped to 0). Recomputing gains for each candidate top repeats work, but one post-order DFS can return each node\'s best downward gain and evaluate the bend there at the same time.',
    solutions: [
      {
        title: 'Recompute gains at every node',
        idea: 'For each node, compute the best downward path from each child with a separate recursion, combine them into the best path bending here, and compare with the answers from both subtrees. Gains are recomputed for every ancestor, O(n²) on a skewed tree.',
        code: `class Solution {
public:
    int maxPathSum(TreeNode* root) {
        if (!root) return INT_MIN;
        int through = root->val + max(0, gain(root->left)) + max(0, gain(root->right));
        return max({through, maxPathSum(root->left), maxPathSum(root->right)});
    }

private:
    int gain(TreeNode* node) {
        if (!node) return 0;
        return node->val + max({0, gain(node->left), gain(node->right)});
    }
};`,
        time: 'O(n²)',
        space: 'O(h)',
      },
      {
        title: 'Single DFS returning max gain',
        idea: 'Post-order DFS returns the best downward path starting at each node (node plus the better non-negative child gain). At each node, also update the global best with node + left gain + right gain, the best path that bends there.',
        code: `class Solution {
public:
    int maxPathSum(TreeNode* root) {
        int best = INT_MIN;
        gain(root, best);
        return best;
    }

private:
    int gain(TreeNode* node, int& best) {
        if (!node) return 0;
        int left = max(0, gain(node->left, best));
        int right = max(0, gain(node->right, best));
        best = max(best, node->val + left + right);
        return node->val + max(left, right);
    }
};`,
        time: 'O(n)',
        space: 'O(h)',
      },
    ],
    technique: 'DFS returns one-sided gain, tracks bend',
    techniqueDistractors: ['Kadane over the in-order sequence', 'BFS keeping best sum per level', 'DFS returns subtree sum, tracks max'],
    complexityDistractors: ['O(n²) time, O(h) space', 'O(n) time, O(n²) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 13,
      distractors: [
        'best = max(best, node->val + max(left, right));',
        'best = max(best, left + right);',
        'best = node->val + left + right;',
      ],
      why: 'A path may bend at this node and use both sides, so the candidate is node->val plus both clamped gains, kept only if it beats the best so far.',
    },
  },
  {
    id: 'serialize-and-deserialize-binary-tree',
    num: 297,
    title: 'Serialize and Deserialize Binary Tree',
    url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
    difficulty: 'hard',
    pattern: 'trees',
    blind75: true,
    summary:
      'Design a Codec with serialize, which turns a binary tree into a string, and deserialize, which rebuilds the identical tree from that string. Any format works as long as the round trip is exact. Example: [1, 2, 3, null, null, 4, 5] → some string → [1, 2, 3, null, null, 4, 5].',
    concept:
      'A traversal that records a marker for every null child is self-delimiting: it captures the shape as well as the values, so it can be parsed back in the same order.',
    intuition:
      'Pre-order or in-order values alone are ambiguous, but adding a null marker for each missing child pins down the shape. Level-order with markers works but needs a queue on both sides and paired reads per node; pre-order with markers can be read back by a recursion that mirrors the writer exactly: read a token, stop on a marker, otherwise build the left subtree then the right.',
    solutions: [
      {
        title: 'Level order with null markers',
        idea: 'Serialise with a BFS, writing "#" for each missing child. Deserialise with a second queue: the root comes first, and each dequeued node reads two tokens for its left and right children. Linear, but both directions need queue bookkeeping and the reader must stay in lockstep with the writer.',
        code: `class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            if (!node) {
                out += "#,";
                continue;
            }
            out += to_string(node->val) + ",";
            q.push(node->left);
            q.push(node->right);
        }
        return out;
    }

    TreeNode* deserialize(string data) {
        stringstream ss(data);
        string token;
        getline(ss, token, ',');
        if (token == "#") return nullptr;
        TreeNode* root = new TreeNode(stoi(token));
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            getline(ss, token, ',');
            if (token != "#") {
                node->left = new TreeNode(stoi(token));
                q.push(node->left);
            }
            getline(ss, token, ',');
            if (token != "#") {
                node->right = new TreeNode(stoi(token));
                q.push(node->right);
            }
        }
        return root;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Pre-order DFS with null markers',
        idea: 'Write each node\'s value, then its left and right subtrees, with "#" for null. Read it back with a recursion in the same order: a "#" token is a null child, anything else becomes a node whose left and right subtrees are read next. Same complexity, but the reader is a direct mirror of the writer.',
        code: `class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        write(root, out);
        return out;
    }

    TreeNode* deserialize(string data) {
        istringstream in(data);
        return read(in);
    }

private:
    void write(TreeNode* node, string& out) {
        if (!node) {
            out += "# ";
            return;
        }
        out += to_string(node->val) + " ";
        write(node->left, out);
        write(node->right, out);
    }

    TreeNode* read(istringstream& in) {
        string token;
        in >> token;
        if (token == "#") return nullptr;
        TreeNode* node = new TreeNode(stoi(token));
        node->left = read(in);
        node->right = read(in);
        return node;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
    ],
    technique: 'Pre-order DFS with explicit null markers',
    techniqueDistractors: ['In-order values only, no markers', 'Pre-order values only, no markers', 'Store each node\'s depth and value'],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(n) space', 'O(n) time, O(1) space'],
    keyLine: {
      line: 27,
      distractors: [
        'if (token.empty()) return nullptr;',
        'if (token != "#") return nullptr;',
        'if (token == "#") return new TreeNode(0);',
      ],
      why: 'The "#" marker written for every missing child is what encodes the shape; reading it as a null child ends that branch so the next token goes to the right place.',
    },
  },
];
