import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'implement-trie-prefix-tree',
    num: 208,
    title: 'Implement Trie (Prefix Tree)',
    url: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
    difficulty: 'medium',
    pattern: 'tries',
    blind75: true,
    summary:
      'Build a structure over lowercase words supporting insert(word), search(word) for an exact match, and startsWith(prefix) for whether any stored word begins with the prefix. Example: insert "apple"; search("app") → false, startsWith("app") → true.',
    concept:
      'A trie stores strings as paths from a root, one character per edge, so words sharing a prefix share nodes and a node flag marks where a complete word ends.',
    intuition:
      'A hash set answers exact lookups but knows nothing about prefixes, so startsWith must inspect every word. In a trie, walking the prefix\'s characters from the root either falls off (no word has that prefix) or lands on a node; the walk costs O(L) no matter how many words are stored. search is the same walk plus a check that the final node ends a word.',
    solutions: [
      {
        title: 'Hash set of words',
        idea: 'Store whole words in an unordered_set. insert and search are O(L), but startsWith has to compare the prefix against every stored word, O(n·L). Sharing prefixes in a tree lets a prefix query follow one path instead.',
        code: `class Trie {
    unordered_set<string> words;
public:
    Trie() {}

    void insert(string word) {
        words.insert(word);
    }

    bool search(string word) {
        return words.count(word) > 0;
    }

    bool startsWith(string prefix) {
        for (const string& w : words)
            if (w.compare(0, prefix.size(), prefix) == 0) return true;
        return false;
    }
};`,
        time: 'O(n·L)',
        space: 'O(n·L)',
      },
      {
        title: 'Trie with child arrays',
        idea: 'Each node has 26 child pointers and an end-of-word flag. insert walks the word, creating missing children, and marks the last node. A shared find walks a string and returns the node it reaches or nullptr; search requires that node to be marked, startsWith only requires it to exist. Every operation is O(L).',
        code: `class Trie {
    struct Node {
        Node* child[26] = {};
        bool end = false;
    };
    Node* root = new Node();

    Node* find(const string& s) {
        Node* cur = root;
        for (char c : s) {
            if (!cur->child[c - 'a']) return nullptr;
            cur = cur->child[c - 'a'];
        }
        return cur;
    }
public:
    Trie() {}

    void insert(string word) {
        Node* cur = root;
        for (char c : word) {
            if (!cur->child[c - 'a']) cur->child[c - 'a'] = new Node();
            cur = cur->child[c - 'a'];
        }
        cur->end = true;
    }

    bool search(string word) {
        Node* node = find(word);
        return node && node->end;
    }

    bool startsWith(string prefix) {
        return find(prefix) != nullptr;
    }
};`,
        time: 'O(L)',
        space: 'O(n·L)',
      },
    ],
    technique: 'Prefix tree with end-of-word flags',
    techniqueDistractors: [
      'Hash set of every stored prefix',
      'Sorted word list with binary search',
      'Rolling hash of each word prefix',
    ],
    complexityDistractors: ['O(n·L) time, O(n·L) space', 'O(L log n) time, O(n·L) space', 'O(L) time, O(1) space'],
    keyLine: {
      line: 29,
      distractors: ['return node != nullptr;', 'return node || node->end;', 'return node && !node->end;'],
      why: 'Reaching a node only proves some word has this prefix; an exact match also needs that node to be flagged as the end of an inserted word.',
    },
  },
  {
    id: 'design-add-and-search-words-data-structure',
    num: 211,
    title: 'Design Add and Search Words Data Structure',
    url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/',
    difficulty: 'medium',
    pattern: 'tries',
    blind75: true,
    summary:
      'Design a dictionary with addWord(word) and search(pattern), where the pattern may contain "." standing for any single letter and must match a whole stored word. Example: add "bad", "dad"; search(".ad") → true, search("b..") → true, search("ba") → false.',
    concept:
      'A trie searched by DFS: a literal character follows one edge, while a wildcard branches into every existing child.',
    intuition:
      'Comparing the pattern with every stored word repeats work for words with shared prefixes. In a trie, the words sharing a prefix share a path, so a literal character prunes all but one branch at once. A "." simply tries each child, and the search succeeds only if some path ends exactly at a word-end node when the pattern runs out.',
    solutions: [
      {
        title: 'Compare against every word',
        idea: 'Keep a list of words; for a search, compare the pattern character by character with every word of the same length, treating "." as a match. Each search is O(n·L) even when the pattern has no wildcards, because shared prefixes are rechecked for every word.',
        code: `class WordDictionary {
    vector<string> words;
public:
    WordDictionary() {}

    void addWord(string word) {
        words.push_back(word);
    }

    bool search(string word) {
        for (const string& w : words) {
            if (w.size() != word.size()) continue;
            bool ok = true;
            for (size_t i = 0; i < w.size() && ok; i++)
                ok = word[i] == '.' || word[i] == w[i];
            if (ok) return true;
        }
        return false;
    }
};`,
        time: 'O(n·L)',
        space: 'O(n·L)',
      },
      {
        title: 'Trie with wildcard DFS',
        idea: 'addWord inserts into a trie as usual. search runs dfs(i, node): at the end of the pattern, succeed if node ends a word; for a letter, descend into that child if it exists; for ".", try every non-null child. addWord and wildcard-free searches cost O(L); each "." can branch, and in the worst case a search visits the whole trie.',
        code: `class WordDictionary {
    struct Node {
        Node* child[26] = {};
        bool end = false;
    };
    Node* root = new Node();

    bool dfs(const string& word, int i, Node* node) {
        if (i == (int)word.size()) return node->end;
        if (word[i] != '.') {
            Node* next = node->child[word[i] - 'a'];
            return next && dfs(word, i + 1, next);
        }
        for (Node* next : node->child)
            if (next && dfs(word, i + 1, next)) return true;
        return false;
    }
public:
    WordDictionary() {}

    void addWord(string word) {
        Node* cur = root;
        for (char c : word) {
            if (!cur->child[c - 'a']) cur->child[c - 'a'] = new Node();
            cur = cur->child[c - 'a'];
        }
        cur->end = true;
    }

    bool search(string word) {
        return dfs(word, 0, root);
    }
};`,
        time: 'O(L)',
        space: 'O(n·L)',
      },
    ],
    technique: 'Trie with DFS branching on wildcards',
    techniqueDistractors: [
      'Hash set of words with regex matching',
      'Buckets of words grouped by length',
      'Suffix array with binary search',
    ],
    complexityDistractors: ['O(n·L) time, O(n·L) space', 'O(26·L) time, O(1) space', 'O(L log n) time, O(n) space'],
    keyLine: {
      line: 14,
      distractors: [
        'if (next && dfs(word, i, next)) return true;',
        'if (next || dfs(word, i + 1, next)) return true;',
        'if (next && !dfs(word, i + 1, next)) return true;',
      ],
      why: 'A wildcard matches any letter, so the search succeeds if the rest of the pattern, from i + 1, matches below any existing child.',
    },
  },
  {
    id: 'word-search-ii',
    num: 212,
    title: 'Word Search II',
    url: 'https://leetcode.com/problems/word-search-ii/',
    difficulty: 'hard',
    pattern: 'tries',
    blind75: true,
    summary:
      'Given a letter grid and a list of words, return every word that can be traced through horizontally or vertically adjacent cells without reusing a cell within one word. Example: grid [["o","a"],["e","t"]], words ["oat", "tao", "eat"] → ["oat", "tao"] ("eat" fails because e and a only touch diagonally).',
    concept:
      'Backtracking over a grid guided by a trie of all target words, so one DFS searches for every word at once and abandons paths that are no word\'s prefix.',
    intuition:
      'Searching for each word separately repeats the same grid exploration for words with common prefixes. Putting all words into a trie and walking it in lockstep with the DFS lets a single traversal look for all of them: the current path is alive only while it matches a trie node, and reaching a node that ends a word reports that word. Clearing the word at that node stops it being reported twice.',
    solutions: [
      {
        title: 'Word Search per word',
        idea: 'For each word, try a backtracking DFS from every cell, marking cells in use and restoring them on the way back. Correct, but the grid is re-explored from scratch for each of the w words, even when many share prefixes.',
        code: `class Solution {
    bool dfs(vector<vector<char>>& board, const string& word, int i, int r, int c) {
        if (i == (int)word.size()) return true;
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size() || board[r][c] != word[i]) return false;
        char saved = board[r][c];
        board[r][c] = '#';
        bool found = dfs(board, word, i + 1, r + 1, c) || dfs(board, word, i + 1, r - 1, c) ||
                     dfs(board, word, i + 1, r, c + 1) || dfs(board, word, i + 1, r, c - 1);
        board[r][c] = saved;
        return found;
    }
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        vector<string> res;
        for (const string& w : words) {
            bool found = false;
            for (int r = 0; r < (int)board.size() && !found; r++)
                for (int c = 0; c < (int)board[0].size() && !found; c++)
                    found = dfs(board, w, 0, r, c);
            if (found) res.push_back(w);
        }
        return res;
    }
};`,
        time: 'O(w·m·n·4ᴸ)',
        space: 'O(L)',
      },
      {
        title: 'Trie-guided backtracking',
        idea: 'Insert every word into a trie whose end nodes point at the word. DFS from each cell, carrying the trie node for the path so far: stop if the cell is in use or the node has no child for its letter; otherwise step into that child, record and clear its word if it has one, mark the cell, recurse in four directions and restore it. One traversal serves all words.',
        code: `class Solution {
    struct Node {
        Node* child[26] = {};
        string* word = nullptr;
    };

    void dfs(vector<vector<char>>& board, int r, int c, Node* parent, vector<string>& res) {
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size()) return;
        char ch = board[r][c];
        if (ch == '#' || !parent->child[ch - 'a']) return;
        Node* node = parent->child[ch - 'a'];
        if (node->word) {
            res.push_back(*node->word);
            node->word = nullptr;
        }
        board[r][c] = '#';
        dfs(board, r + 1, c, node, res);
        dfs(board, r - 1, c, node, res);
        dfs(board, r, c + 1, node, res);
        dfs(board, r, c - 1, node, res);
        board[r][c] = ch;
    }
public:
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        Node* root = new Node();
        for (string& w : words) {
            Node* cur = root;
            for (char c : w) {
                if (!cur->child[c - 'a']) cur->child[c - 'a'] = new Node();
                cur = cur->child[c - 'a'];
            }
            cur->word = &w;
        }
        vector<string> res;
        for (int r = 0; r < (int)board.size(); r++)
            for (int c = 0; c < (int)board[0].size(); c++)
                dfs(board, r, c, root, res);
        return res;
    }
};`,
        time: 'O(m·n·4ᴸ)',
        space: 'O(w·L)',
      },
    ],
    technique: 'Backtracking DFS guided by a trie of words',
    techniqueDistractors: [
      'BFS from each cell with a word hash set',
      'Dynamic programming over grid paths',
      'Union-find over adjacent letter cells',
    ],
    complexityDistractors: ['O(w·m·n·4ᴸ) time, O(L) space', 'O(m·n·L) time, O(w·L) space', 'O(m·n·4ᴸ) time, O(1) space'],
    keyLine: {
      line: 9,
      distractors: [
        "if (ch == '#' && !parent->child[ch - 'a']) return;",
        "if (ch == '#' || parent->child[ch - 'a']) return;",
        "if (ch != '#' || !parent->child[ch - 'a']) return;",
      ],
      why: 'The path must stop if the cell is already used on this path or if no word continues with this letter; that second check is the trie pruning that makes one search serve all words.',
    },
  },
];
