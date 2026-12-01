import type { Problem } from '../logic/types';

const MERGE_TWO = `    ListNode* mergeTwo(ListNode* a, ListNode* b) {
        ListNode dummy;
        ListNode* tail = &dummy;
        while (a && b) {
            if (a->val <= b->val) {
                tail->next = a;
                a = a->next;
            } else {
                tail->next = b;
                b = b->next;
            }
            tail = tail->next;
        }
        tail->next = a ? a : b;
        return dummy.next;
    }`;

const RANDOM_NODE = `class Node {
public:
    int val;
    Node* next;
    Node* random;

    Node(int _val) {
        val = _val;
        next = NULL;
        random = NULL;
    }
};`;

export const problems: Problem[] = [
  {
    id: 'reverse-linked-list',
    num: 206,
    title: 'Reverse Linked List',
    url: 'https://leetcode.com/problems/reverse-linked-list/',
    difficulty: 'easy',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Given the head of a singly linked list, reverse the direction of every link and return the new head. Example: 1 → 2 → 3 → 4 becomes 4 → 3 → 2 → 1.',
    concept:
      'In-place pointer reversal: walking a list while re-pointing each node at its predecessor, keeping just enough references not to lose the rest of the list.',
    intuition:
      'Reversing does not require moving any values: each node only needs its next pointer flipped to point backwards. The danger is losing the remainder of the list once a link is overwritten, so save curr->next before flipping and carry a prev pointer along. When curr runs off the end, prev is the old tail, which is the new head.',
    solutions: [
      {
        title: 'Copy values',
        idea: 'Read every value into an array, then walk the list again writing the values back in reverse order. Simple, but it needs O(n) extra memory and rewrites values instead of relinking nodes.',
        code: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        vector<int> vals;
        for (ListNode* p = head; p; p = p->next) vals.push_back(p->val);
        for (ListNode* p = head; p; p = p->next) {
            p->val = vals.back();
            vals.pop_back();
        }
        return head;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Recursion',
        idea: 'Reverse the rest of the list recursively; its old first node (head->next) is now its tail, so hang head after it and cut head->next. Elegant, but the call stack is n deep. Doing the same flips in a loop removes the stack.',
        code: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        if (!head || !head->next) return head;
        ListNode* newHead = reverseList(head->next);
        head->next->next = head;
        head->next = nullptr;
        return newHead;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Iterative three pointers',
        idea: 'Keep prev (the already-reversed part) and curr. At each step save curr->next, point curr back at prev, then advance both. When curr becomes null, prev is the new head.',
        code: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Iterative reversal with prev/curr pointers',
    techniqueDistractors: [
      'Fast and slow pointers to the middle',
      'Dummy head node with a tail pointer',
      'Stack of nodes popped in reverse order',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ['curr->next = next;', 'prev->next = curr;', 'curr->next = head;'],
      why: 'The flip itself: curr now points back at the reversed prefix. Its old successor is already saved in next, so nothing is lost.',
    },
  },
  {
    id: 'merge-two-sorted-lists',
    num: 21,
    title: 'Merge Two Sorted Lists',
    url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
    difficulty: 'easy',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Given two linked lists that are each sorted in ascending order, splice their nodes together into one sorted list and return its head. Example: 1 → 2 → 4 and 1 → 3 → 4 give 1 → 1 → 2 → 3 → 4 → 4.',
    concept:
      'The merge step of merge sort on linked lists, using a dummy head node so the first node needs no special case.',
    intuition:
      'The smallest remaining node is always at the front of one of the two lists, so repeatedly take the smaller front and append it to the result. A dummy node in front of the result means there is always a tail to append to. Once one list runs out, the other is already sorted and can be attached in one step.',
    solutions: [
      {
        title: 'Collect and sort',
        idea: 'Gather all nodes into an array, sort them by value and relink them in order. It ignores that the inputs are already sorted, paying O(n log n) for the sort plus O(n) memory.',
        code: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        vector<ListNode*> nodes;
        for (ListNode* p = list1; p; p = p->next) nodes.push_back(p);
        for (ListNode* p = list2; p; p = p->next) nodes.push_back(p);
        if (nodes.empty()) return nullptr;
        stable_sort(nodes.begin(), nodes.end(), [](ListNode* a, ListNode* b) { return a->val < b->val; });
        for (size_t i = 0; i + 1 < nodes.size(); i++) nodes[i]->next = nodes[i + 1];
        nodes.back()->next = nullptr;
        return nodes[0];
    }
};`,
        time: 'O((m+n) log(m+n))',
        space: 'O(m+n)',
      },
      {
        title: 'Recursion',
        idea: 'The smaller of the two heads is the head of the answer; its next is the merge of the remaining lists. Linear time, but recursion depth is m + n, which costs stack space. The same choice in a loop needs none.',
        code: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        if (!list1) return list2;
        if (!list2) return list1;
        if (list1->val <= list2->val) {
            list1->next = mergeTwoLists(list1->next, list2);
            return list1;
        }
        list2->next = mergeTwoLists(list1, list2->next);
        return list2;
    }
};`,
        time: 'O(m+n)',
        space: 'O(m+n)',
      },
      {
        title: 'Iterative with dummy head',
        idea: 'Start from a dummy node and keep a tail pointer. While both lists have nodes, attach the smaller front to tail and advance that list. Finally attach whichever list still has nodes.',
        code: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy;
        ListNode* tail = &dummy;
        while (list1 && list2) {
            if (list1->val <= list2->val) {
                tail->next = list1;
                list1 = list1->next;
            } else {
                tail->next = list2;
                list2 = list2->next;
            }
            tail = tail->next;
        }
        tail->next = list1 ? list1 : list2;
        return dummy.next;
    }
};`,
        time: 'O(m+n)',
        space: 'O(1)',
      },
    ],
    technique: 'Dummy head and tail pointer merge',
    techniqueDistractors: [
      'Fast and slow pointer traversal',
      'Min-heap of the list heads',
      'In-place reversal then merge',
    ],
    complexityDistractors: [
      'O(m+n) time, O(m+n) space',
      'O((m+n) log(m+n)) time, O(m+n) space',
      'O(m·n) time, O(1) space',
    ],
    keyLine: {
      line: 6,
      distractors: [
        'if (list1->val >= list2->val) {',
        'if (list1->val <= list2->next->val) {',
        'if (list1->next->val <= list2->val) {',
      ],
      why: 'Comparing the two current fronts picks the smallest remaining node, which is exactly the next node of the merged list.',
    },
  },
  {
    id: 'reorder-list',
    num: 143,
    title: 'Reorder List',
    url: 'https://leetcode.com/problems/reorder-list/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Rearrange a linked list in place so it alternates between nodes from the front and nodes from the back: first, last, second, second-to-last, and so on. Only links may change, not values. Example: 1 → 2 → 3 → 4 → 5 becomes 1 → 5 → 2 → 4 → 3.',
    concept:
      'Combining three linked-list primitives: fast/slow pointers to find the middle, in-place reversal, and interleaving two lists.',
    intuition:
      'The difficulty is that a singly linked list cannot be walked backwards from the end. But the back half, read backwards, is just the second half reversed. So split the list at the middle, reverse the second half, and the task becomes zipping two lists together one node at a time.',
    solutions: [
      {
        title: 'Array of nodes',
        idea: 'Store every node in an array to get random access, then relink with two indices moving inwards from both ends. Easy to get right, but it uses O(n) extra memory to simulate walking backwards.',
        code: `class Solution {
public:
    void reorderList(ListNode* head) {
        vector<ListNode*> nodes;
        for (ListNode* p = head; p; p = p->next) nodes.push_back(p);
        int i = 0, j = nodes.size() - 1;
        while (i < j) {
            nodes[i]->next = nodes[j];
            i++;
            if (i == j) break;
            nodes[j]->next = nodes[i];
            j--;
        }
        nodes[i]->next = nullptr;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Split, reverse, merge',
        idea: 'Use slow/fast pointers to find the end of the first half and cut the list there. Reverse the second half in place. Then interleave: take one node from the first half, one from the reversed second half, and repeat until the second half runs out.',
        code: `class Solution {
public:
    void reorderList(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head->next;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
        }
        ListNode* second = slow->next;
        slow->next = nullptr;
        ListNode* prev = nullptr;
        while (second) {
            ListNode* next = second->next;
            second->next = prev;
            prev = second;
            second = next;
        }
        ListNode* first = head;
        second = prev;
        while (second) {
            ListNode* tmp1 = first->next;
            ListNode* tmp2 = second->next;
            first->next = second;
            second->next = tmp1;
            first = tmp1;
            second = tmp2;
        }
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Find middle, reverse second half, interleave',
    techniqueDistractors: [
      'Recursion returning the matching tail node',
      'Dummy head with a single merging pass',
      'Stack of nodes popped while walking forward',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 24,
      distractors: ['second->next = tmp2;', 'second->next = first;', 'first->next = tmp1;'],
      why: 'After first points to the back node, that back node must point to the original next node of the first half (saved in tmp1), which keeps the alternation going.',
    },
  },
  {
    id: 'remove-nth-node-from-end-of-list',
    num: 19,
    title: 'Remove Nth Node From End of List',
    url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Delete the node that is n positions from the end of a linked list and return the head. Example: 1 → 2 → 3 → 4 → 5 with n = 2 gives 1 → 2 → 3 → 5.',
    concept:
      'Two pointers with a fixed gap: when the leading pointer reaches the end, the trailing one is a known distance from the end. A dummy node handles removing the head.',
    intuition:
      'Counting from the end is awkward in a singly linked list, but a gap is easy to maintain. Move one pointer n steps ahead, then move both together; when the leader falls off the end, the follower sits just before the node to remove. Starting the follower at a dummy node before head makes removing the head itself work without a special case.',
    solutions: [
      {
        title: 'Array of nodes',
        idea: 'Store all nodes in an array, then the node to delete is at index size - n and its predecessor right before it. Direct, but O(n) extra memory.',
        code: `class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        vector<ListNode*> nodes;
        for (ListNode* p = head; p; p = p->next) nodes.push_back(p);
        int idx = nodes.size() - n;
        if (idx == 0) return head->next;
        nodes[idx - 1]->next = nodes[idx]->next;
        return head;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Two passes',
        idea: 'First pass counts the length L; second pass walks L - n steps from a dummy node to reach the predecessor and unlinks the next node. Constant memory, but the list is traversed twice. A gap between two pointers finds the same spot in one pass.',
        code: `class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        int length = 0;
        for (ListNode* p = head; p; p = p->next) length++;
        ListNode dummy(0, head);
        ListNode* prev = &dummy;
        for (int i = 0; i < length - n; i++) prev = prev->next;
        prev->next = prev->next->next;
        return dummy.next;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
      {
        title: 'One pass with a gap',
        idea: 'Advance right n nodes from head, with left at a dummy node before head. Move both until right is null; left is now just before the target, so skip over it.',
        code: `class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0, head);
        ListNode* left = &dummy;
        ListNode* right = head;
        for (int i = 0; i < n; i++) right = right->next;
        while (right) {
            left = left->next;
            right = right->next;
        }
        left->next = left->next->next;
        return dummy.next;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Two pointers n apart from a dummy node',
    techniqueDistractors: [
      'Fast pointer moving twice as fast',
      'Reverse, delete, then reverse back',
      'Recursion counting nodes on unwind',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n·k) time, O(1) space'],
    keyLine: {
      line: 6,
      distractors: [
        'for (int i = 0; i <= n; i++) right = right->next;',
        'for (int i = 0; i < n - 1; i++) right = right->next;',
        'for (int i = 0; i < n; i++) left = left->next;',
      ],
      why: 'Since left starts one node before head, moving right exactly n nodes past head makes left stop on the predecessor of the nth node from the end.',
    },
  },
  {
    id: 'copy-list-with-random-pointer',
    num: 138,
    title: 'Copy List with Random Pointer',
    url: 'https://leetcode.com/problems/copy-list-with-random-pointer/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: false,
    summary:
      'Each node of a linked list has a next pointer and a random pointer to any node (or null). Build a deep copy whose next and random pointers point only at new nodes. Example: a list 7 → 13 where 13.random points to 7 copies to a new 7′ → 13′ with 13′.random pointing to 7′.',
    concept:
      'Mapping original nodes to their copies so pointers can be translated, either with a hash map or by weaving each copy directly after its original.',
    intuition:
      'The copy of node X\'s random target is hard to find because it may not exist yet. Creating all copies first and remembering original → copy solves that with a hash map. To avoid the map, place each copy right after its original: then copy(X) is X->next, so copy(X)->random is X->random->next, and the lists can be separated afterwards.',
    solutions: [
      {
        title: 'Hash map, two passes',
        idea: 'First pass creates a copy of every node and stores original → copy in a hash map. Second pass sets each copy\'s next and random by looking up the originals\' targets. Clear and linear, but the map costs O(n) extra space.',
        code: `${RANDOM_NODE}

class Solution {
public:
    Node* copyRandomList(Node* head) {
        unordered_map<Node*, Node*> copy;
        copy[nullptr] = nullptr;
        for (Node* cur = head; cur; cur = cur->next) copy[cur] = new Node(cur->val);
        for (Node* cur = head; cur; cur = cur->next) {
            copy[cur]->next = copy[cur->next];
            copy[cur]->random = copy[cur->random];
        }
        return copy[head];
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Interleaved copies',
        idea: 'Pass 1 inserts each copy directly after its original (A → A′ → B → B′). Pass 2 sets copy->random = original->random->next. Pass 3 unweaves the two lists, restoring the original. No extra structure beyond the output.',
        code: `${RANDOM_NODE}

class Solution {
public:
    Node* copyRandomList(Node* head) {
        if (!head) return nullptr;
        for (Node* cur = head; cur; cur = cur->next->next) {
            Node* copy = new Node(cur->val);
            copy->next = cur->next;
            cur->next = copy;
        }
        for (Node* cur = head; cur; cur = cur->next->next) {
            if (cur->random) cur->next->random = cur->random->next;
        }
        Node* newHead = head->next;
        for (Node* cur = head; cur; cur = cur->next) {
            Node* copy = cur->next;
            cur->next = copy->next;
            if (copy->next) copy->next = copy->next->next;
        }
        return newHead;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Interleave copies after originals',
    techniqueDistractors: [
      'Recursive DFS with a visited set',
      'Fast and slow pointer traversal',
      'Sort nodes by address then relink',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(n) space'],
    keyLine: {
      line: 23,
      distractors: [
        'if (cur->random) cur->next->random = cur->random;',
        'if (cur->random) cur->random = cur->next->random;',
        'if (cur->random) cur->next->random = cur->random->next->next;',
      ],
      why: 'Every original\'s copy sits right after it, so the copy of cur->random is cur->random->next, and cur\'s own copy is cur->next.',
    },
  },
  {
    id: 'add-two-numbers',
    num: 2,
    title: 'Add Two Numbers',
    url: 'https://leetcode.com/problems/add-two-numbers/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: false,
    summary:
      'Two non-negative integers are stored as linked lists of digits, least significant digit first. Return their sum in the same format. Example: 2 → 4 → 3 (342) plus 5 → 6 → 4 (465) gives 7 → 0 → 8 (807).',
    concept:
      'Grade-school addition with a carry, building the result list with a dummy head while walking both inputs in step.',
    intuition:
      'Converting the lists to integers overflows for long inputs, but no conversion is needed: digits are already stored lowest first, which is the order addition works in. Add digit by digit with a carry, treat a finished list as zeros, and keep going while either list or the carry remains, so a final carry produces one extra node.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'add(a, b, carry) makes a node for (a + b + carry) % 10 and recursively builds the rest with the new carry, stopping when both lists and the carry are exhausted. Correct, but the recursion depth equals the result length.',
        code: `class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        return add(l1, l2, 0);
    }

private:
    ListNode* add(ListNode* a, ListNode* b, int carry) {
        if (!a && !b && carry == 0) return nullptr;
        int sum = carry;
        if (a) sum += a->val;
        if (b) sum += b->val;
        ListNode* node = new ListNode(sum % 10);
        node->next = add(a ? a->next : nullptr, b ? b->next : nullptr, sum / 10);
        return node;
    }
};`,
        time: 'O(max(m, n))',
        space: 'O(max(m, n))',
      },
      {
        title: 'Iterative with carry',
        idea: 'Loop while either list has digits or a carry is pending. Add the available digits and the carry, append sum % 10 to the result through a dummy head, and keep sum / 10 as the next carry.',
        code: `class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode dummy;
        ListNode* tail = &dummy;
        int carry = 0;
        while (l1 || l2 || carry) {
            int sum = carry;
            if (l1) {
                sum += l1->val;
                l1 = l1->next;
            }
            if (l2) {
                sum += l2->val;
                l2 = l2->next;
            }
            carry = sum / 10;
            tail->next = new ListNode(sum % 10);
            tail = tail->next;
        }
        return dummy.next;
    }
};`,
        time: 'O(max(m, n))',
        space: 'O(1)',
      },
    ],
    technique: 'Digit-by-digit addition with carry',
    techniqueDistractors: [
      'Convert to integers, add, convert back',
      'Reverse both lists, then add digits',
      'Stack of digits popped from the end',
    ],
    complexityDistractors: [
      'O(max(m, n)) time, O(max(m, n)) space',
      'O(m·n) time, O(1) space',
      'O(m+n) time, O(m+n) space',
    ],
    keyLine: {
      line: 16,
      distractors: ['carry = sum % 10;', 'carry = sum > 10;', 'carry = sum - 10;'],
      why: 'A column sum is at most 19, and its tens digit (sum / 10) is what carries into the next column, while sum % 10 stays in this one.',
    },
  },
  {
    id: 'linked-list-cycle',
    num: 141,
    title: 'Linked List Cycle',
    url: 'https://leetcode.com/problems/linked-list-cycle/',
    difficulty: 'easy',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Return true if following next pointers from the head ever revisits a node (the list loops back on itself), and false if it reaches null. Example: 3 → 2 → 0 → -4 with -4 linking back to 2 → true.',
    concept:
      'Floyd\'s tortoise-and-hare cycle detection: two pointers at different speeds must meet inside a cycle.',
    intuition:
      'Remembering visited nodes works but costs memory. Instead, move one pointer one step and another two steps at a time. Without a cycle the fast one reaches null; with a cycle, once both are inside it the gap between them shrinks by one node per step, so they must land on the same node.',
    solutions: [
      {
        title: 'Hash set of visited nodes',
        idea: 'Walk the list, storing each node pointer in a set. Seeing a node twice means a cycle; reaching null means none. Linear time, but O(n) memory for the set.',
        code: `class Solution {
public:
    bool hasCycle(ListNode *head) {
        unordered_set<ListNode*> seen;
        for (ListNode* p = head; p; p = p->next) {
            if (!seen.insert(p).second) return true;
        }
        return false;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Fast and slow pointers',
        idea: 'Slow moves one node per step, fast moves two. If fast or fast->next becomes null, the list ends and has no cycle. Otherwise fast laps slow inside the cycle and they meet.',
        code: `class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) return true;
        }
        return false;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Floyd\'s fast and slow pointers',
    techniqueDistractors: [
      'Hash set of visited node pointers',
      'Reverse the list and compare heads',
      'Dummy head with a counting pass',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n log n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: ['fast = fast->next;', 'fast = slow->next->next;', 'slow = fast->next->next;'],
      why: 'Fast must gain exactly one node per step on slow; then inside a cycle the gap shrinks by one each step and has to hit zero.',
    },
  },
  {
    id: 'find-the-duplicate-number',
    num: 287,
    title: 'Find the Duplicate Number',
    url: 'https://leetcode.com/problems/find-the-duplicate-number/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: false,
    summary:
      'An array of n + 1 integers holds values from 1 to n, so at least one value repeats; exactly one value is repeated (possibly many times). Find it without modifying the array and using O(1) extra space. Example: [1, 3, 4, 2, 2] → 2.',
    concept:
      'Treating an array of indices as a linked list (i → nums[i]) and finding the start of its cycle with Floyd\'s algorithm.',
    intuition:
      'Read each value as a pointer to the next index: 0 → nums[0] → nums[nums[0]] … Because two indices point at the duplicate value, that node has two incoming edges, which is exactly the entry point of a cycle. Floyd\'s algorithm finds a meeting point inside the cycle, and then a pointer from the start and one from the meeting point, moving at the same speed, meet at the cycle entry.',
    solutions: [
      {
        title: 'Hash set',
        idea: 'Scan once and return the first value already in the set. Linear time, but it breaks the O(1) space requirement.',
        code: `class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums) {
            if (!seen.insert(x).second) return x;
        }
        return -1;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Binary search on the value',
        idea: 'For a candidate mid, count how many values are ≤ mid. Without a duplicate at or below mid that count is at most mid, so count > mid means the duplicate is in [1, mid]. O(1) space, but each probe rescans the array. Viewing the array as a linked list gives a linear-time answer.',
        code: `class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int lo = 1, hi = nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            int count = 0;
            for (int x : nums)
                if (x <= mid) count++;
            if (count > mid) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }
};`,
        time: 'O(n log n)',
        space: 'O(1)',
      },
      {
        title: 'Floyd\'s cycle detection',
        idea: 'Phase 1: slow = nums[slow], fast = nums[nums[fast]] until they meet inside the cycle. Phase 2: start a second slow pointer at index 0 and step both one at a time; they meet at the cycle entry, which is the duplicate value.',
        code: `class Solution {
public:
    int findDuplicate(vector<int>& nums) {
        int slow = 0, fast = 0;
        do {
            slow = nums[slow];
            fast = nums[nums[fast]];
        } while (slow != fast);
        int slow2 = 0;
        while (slow != slow2) {
            slow = nums[slow];
            slow2 = nums[slow2];
        }
        return slow;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Floyd\'s cycle start on index links',
    techniqueDistractors: [
      'Binary search on the value range',
      'Negative marking of visited indices',
      'Cyclic sort placing values at index',
    ],
    complexityDistractors: ['O(n log n) time, O(1) space', 'O(n) time, O(n) space', 'O(n²) time, O(1) space'],
    keyLine: {
      line: 8,
      distractors: ['int slow2 = nums[0];', 'int slow2 = fast;', 'int slow2 = nums[slow];'],
      why: 'The distance from the start to the cycle entry equals the distance from the meeting point to the entry (modulo the cycle length), so the second pointer must start at index 0 to meet slow exactly at the entry.',
    },
  },
  {
    id: 'lru-cache',
    num: 146,
    title: 'LRU Cache',
    url: 'https://leetcode.com/problems/lru-cache/',
    difficulty: 'medium',
    pattern: 'linked-list',
    blind75: false,
    summary:
      'Design a key-value cache with a fixed capacity where get and put both run in O(1). When inserting into a full cache, evict the least recently used key. Example: capacity 2; put(1,1), put(2,2), get(1) → 1, put(3,3) evicts key 2, so get(2) → -1.',
    concept:
      'A hash map for O(1) lookup combined with a doubly linked list that keeps keys in recency order, so moving or evicting a node is O(1).',
    intuition:
      'Recency order needs a structure where any element can be moved to the front and the oldest removed from the back in O(1): a doubly linked list. But finding a key\'s node in a list is O(n), so pair it with a hash map from key to list node. Every access splices that node to the front; eviction pops the back and erases its key from the map.',
    solutions: [
      {
        title: 'Vector in recency order',
        idea: 'Keep (key, value) pairs in a vector ordered from least to most recently used. get and put search linearly, erase the pair and append it at the end; eviction removes the front. Correct, but every operation is O(capacity).',
        code: `class LRUCache {
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        for (size_t i = 0; i < items.size(); i++) {
            if (items[i].first == key) {
                auto item = items[i];
                items.erase(items.begin() + i);
                items.push_back(item);
                return item.second;
            }
        }
        return -1;
    }

    void put(int key, int value) {
        for (size_t i = 0; i < items.size(); i++) {
            if (items[i].first == key) {
                items.erase(items.begin() + i);
                break;
            }
        }
        if ((int)items.size() == cap) items.erase(items.begin());
        items.push_back({key, value});
    }

private:
    int cap;
    vector<pair<int, int>> items;
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Hash map + doubly linked list',
        idea: 'A std::list holds (key, value) pairs with the most recent at the front; a hash map stores each key\'s list iterator. get splices the node to the front. put updates and splices an existing key, or evicts the back node (erasing its key from the map) when full, then pushes the new pair to the front.',
        code: `class LRUCache {
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        order.splice(order.begin(), order, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = value;
            order.splice(order.begin(), order, it->second);
            return;
        }
        if ((int)order.size() == cap) {
            pos.erase(order.back().first);
            order.pop_back();
        }
        order.emplace_front(key, value);
        pos[key] = order.begin();
    }

private:
    int cap;
    list<pair<int, int>> order;
    unordered_map<int, list<pair<int, int>>::iterator> pos;
};`,
        time: 'O(1)',
        space: 'O(n)',
      },
    ],
    technique: 'Hash map to doubly linked list nodes',
    techniqueDistractors: [
      'Min-heap keyed by last access time',
      'Circular buffer with a write index',
      'Balanced BST ordered by key value',
    ],
    complexityDistractors: ['O(n) time, O(n) space', 'O(log n) time, O(n) space', 'O(1) time, O(1) space'],
    keyLine: {
      line: 19,
      distractors: ['pos.erase(order.front().first);', 'pos.erase(key);', 'pos.erase(order.back().second);'],
      why: 'The back of the list is the least recently used entry; its key must leave the map before the node is popped, or the map would hold a dangling iterator.',
    },
  },
  {
    id: 'merge-k-sorted-lists',
    num: 23,
    title: 'Merge k Sorted Lists',
    url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
    difficulty: 'hard',
    pattern: 'linked-list',
    blind75: true,
    summary:
      'Given k linked lists, each sorted ascending, merge them all into one sorted list. Example: [1 → 4 → 5, 1 → 3 → 4, 2 → 6] gives 1 → 1 → 2 → 3 → 4 → 4 → 5 → 6.',
    concept:
      'Generalising the two-list merge: either pick the smallest of k heads with a min-heap, or merge lists in pairs like merge sort so each node is touched log k times.',
    intuition:
      'Merging the lists one after another re-walks the growing result every time, so early nodes are copied about k times. Merging in pairs (1+2, 3+4, …, then the results in pairs) halves the number of lists each round, so there are only log k rounds and each node is moved once per round. A min-heap of the current heads reaches the same O(N log k) but needs O(k) extra memory.',
    solutions: [
      {
        title: 'Merge one by one',
        idea: 'Fold the lists into the result one at a time with the two-list merge. Simple, but the result grows each time and gets re-walked by every later merge, giving O(N·k) for N total nodes.',
        code: `class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        ListNode* result = nullptr;
        for (ListNode* l : lists) result = mergeTwo(result, l);
        return result;
    }

private:
${MERGE_TWO}
};`,
        time: 'O(N·k)',
        space: 'O(1)',
      },
      {
        title: 'Min-heap of heads',
        idea: 'Push every non-empty head into a min-heap. Repeatedly pop the smallest node, append it to the result and push its successor. Each of the N nodes costs one O(log k) heap operation, but the heap uses O(k) memory.',
        code: `class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
        for (ListNode* l : lists)
            if (l) pq.push(l);
        ListNode dummy;
        ListNode* tail = &dummy;
        while (!pq.empty()) {
            ListNode* node = pq.top();
            pq.pop();
            tail->next = node;
            tail = node;
            if (node->next) pq.push(node->next);
        }
        return dummy.next;
    }
};`,
        time: 'O(N log k)',
        space: 'O(k)',
      },
      {
        title: 'Pairwise divide and conquer',
        idea: 'Merge lists[i] with lists[i + step] for step = 1, 2, 4, …, storing the result in lists[i]. Each round halves the number of lists, so after log k rounds lists[0] holds everything. Iterative, so no heap and no recursion stack.',
        code: `class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        if (lists.empty()) return nullptr;
        int k = lists.size();
        for (int step = 1; step < k; step *= 2) {
            for (int i = 0; i + step < k; i += 2 * step) {
                lists[i] = mergeTwo(lists[i], lists[i + step]);
            }
        }
        return lists[0];
    }

private:
${MERGE_TWO}
};`,
        time: 'O(N log k)',
        space: 'O(1)',
      },
    ],
    technique: 'Pairwise merging in log k rounds',
    techniqueDistractors: [
      'Sequential merge into one result',
      'Collect all values and sort them',
      'Two pointers from both list ends',
    ],
    complexityDistractors: ['O(N·k) time, O(1) space', 'O(N log k) time, O(k) space', 'O(N log N) time, O(N) space'],
    keyLine: {
      line: 7,
      distractors: [
        'lists[i] = mergeTwo(lists[i], lists[i + 1]);',
        'lists[i + step] = mergeTwo(lists[i], lists[i + step]);',
        'lists[i] = mergeTwo(lists[i], lists[step]);',
      ],
      why: 'In the round with gap step, the surviving lists sit at multiples of 2·step apart, so lists[i] pairs with lists[i + step] and the result stays at index i for the next round.',
    },
  },
  {
    id: 'reverse-nodes-in-k-group',
    num: 25,
    title: 'Reverse Nodes in k-Group',
    url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/',
    difficulty: 'hard',
    pattern: 'linked-list',
    blind75: false,
    summary:
      'Reverse the nodes of a linked list k at a time, leaving a final group with fewer than k nodes in its original order. Only links may change. Example: 1 → 2 → 3 → 4 → 5 with k = 2 gives 2 → 1 → 4 → 3 → 5.',
    concept:
      'In-place reversal of a bounded sublist and stitching it back between the node before it and the node after it, using a dummy head.',
    intuition:
      'Each group is an ordinary reversal, with two extra concerns: checking that k nodes exist before touching anything, and reconnecting the reversed group to its neighbours. Starting the reversal with prev set to the node after the group makes the old first node point onward automatically; then the node before the group is pointed at the old kth node, and the old first node becomes the "before" node for the next group.',
    solutions: [
      {
        title: 'Recursion',
        idea: 'Check that k nodes exist; if not, return head unchanged. Otherwise reverse the rest of the list recursively, then reverse the current k nodes onto that result. Clean, but it uses O(n/k) stack frames.',
        code: `class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode* node = head;
        for (int i = 0; i < k; i++) {
            if (!node) return head;
            node = node->next;
        }
        ListNode* prev = reverseKGroup(node, k);
        ListNode* curr = head;
        for (int i = 0; i < k; i++) {
            ListNode* next = curr->next;
            curr->next = prev;
            prev = curr;
            curr = next;
        }
        return prev;
    }
};`,
        time: 'O(n)',
        space: 'O(n/k)',
      },
      {
        title: 'Iterative with dummy head',
        idea: 'groupPrev starts at a dummy node. Find the kth node after it; stop if there are fewer than k. Reverse the group with prev starting at the node after the group, then link groupPrev to the old kth node and move groupPrev to the old first node.',
        code: `class Solution {
public:
    ListNode* reverseKGroup(ListNode* head, int k) {
        ListNode dummy(0, head);
        ListNode* groupPrev = &dummy;
        while (true) {
            ListNode* kth = groupPrev;
            for (int i = 0; i < k && kth; i++) kth = kth->next;
            if (!kth) break;
            ListNode* groupNext = kth->next;
            ListNode* prev = groupNext;
            ListNode* curr = groupPrev->next;
            while (curr != groupNext) {
                ListNode* next = curr->next;
                curr->next = prev;
                prev = curr;
                curr = next;
            }
            ListNode* oldFirst = groupPrev->next;
            groupPrev->next = kth;
            groupPrev = oldFirst;
        }
        return dummy.next;
    }
};`,
        time: 'O(n)',
        space: 'O(1)',
      },
    ],
    technique: 'Group-wise in-place reversal with dummy head',
    techniqueDistractors: [
      'Stack of k nodes popped per group',
      'Fast and slow pointers k apart',
      'Copy values and reverse in an array',
    ],
    complexityDistractors: ['O(n) time, O(n/k) space', 'O(n·k) time, O(1) space', 'O(n) time, O(k) space'],
    keyLine: {
      line: 10,
      distractors: ['ListNode* prev = nullptr;', 'ListNode* prev = groupPrev;', 'ListNode* prev = kth;'],
      why: 'Seeding prev with the node after the group means the group\'s first node, once flipped, points to the rest of the list, so the reversed group stays connected on its right side.',
    },
  },
];
