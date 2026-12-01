import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'number-of-islands',
    num: 200,
    title: 'Number of Islands',
    url: 'https://leetcode.com/problems/number-of-islands/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'Given a grid of "1" (land) and "0" (water), count the islands, where an island is a group of land cells joined horizontally or vertically. Example: [["1","1","0"],["0","0","0"],["0","1","1"]] → 2.',
    concept:
      'Counting connected components in an implicit grid graph with flood fill: each unvisited land cell starts a new component, and a DFS marks the whole component as visited.',
    intuition:
      'Every island is discovered exactly once if, the first time we meet one of its cells, we immediately visit and mark all cells connected to it. Then later land cells of the same island are already marked and skipped. Overwriting visited land with water uses the grid itself as the visited set, and every cell is processed a constant number of times.',
    solutions: [
      {
        title: 'Union-find',
        idea: 'Treat each land cell as a set and start the count at the number of land cells. For each land cell, union it with its land neighbours to the right and below; every union that merges two different sets lowers the count by one. Correct and incremental, but it needs a parent array the size of the grid and the find overhead, while a single flood fill per island is simpler.',
        code: `class Solution {
    vector<int> parent;
    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
public:
    int numIslands(vector<vector<char>>& grid) {
        int m = grid.size(), n = grid[0].size(), count = 0;
        parent.resize(m * n);
        iota(parent.begin(), parent.end(), 0);
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] != '1') continue;
                count++;
                int dr[2] = {1, 0}, dc[2] = {0, 1};
                for (int d = 0; d < 2; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < m && nc < n && grid[nr][nc] == '1') {
                        int a = find(r * n + c), b = find(nr * n + nc);
                        if (a != b) {
                            parent[a] = b;
                            count--;
                        }
                    }
                }
            }
        return count;
    }
};`,
        time: 'O(m·n·log(m·n))',
        space: 'O(m·n)',
      },
      {
        title: 'DFS flood fill',
        idea: 'Scan the grid. On each "1", count a new island and sink it: a DFS that turns the cell into "0" and recurses into its four neighbours, stopping at water or the edge. Each cell is sunk at most once.',
        code: `class Solution {
    void sink(vector<vector<char>>& grid, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)grid.size() || c >= (int)grid[0].size() || grid[r][c] != '1') return;
        grid[r][c] = '0';
        sink(grid, r + 1, c);
        sink(grid, r - 1, c);
        sink(grid, r, c + 1);
        sink(grid, r, c - 1);
    }
public:
    int numIslands(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                if (grid[r][c] == '1') {
                    count++;
                    sink(grid, r, c);
                }
        return count;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'DFS flood fill counting components',
    techniqueDistractors: [
      'Dynamic programming over grid rows',
      'Two-pointer sweep along each row',
      'Topological sort of land cells',
    ],
    complexityDistractors: ['O((m·n)²) time, O(1) space', 'O(m·n) time, O(1) space', 'O(m·n·log(m·n)) time, O(m·n) space'],
    keyLine: {
      line: 3,
      distractors: ["grid[r][c] = '1';", "grid[c][r] = '0';", "grid[r][c] == '0';"],
      why: 'Sinking the cell before recursing marks it visited, so the DFS never loops back to it and later scans do not count the same island again.',
    },
  },
  {
    id: 'max-area-of-island',
    num: 695,
    title: 'Max Area of Island',
    url: 'https://leetcode.com/problems/max-area-of-island/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'Given a 0/1 grid where 1 is land, return the number of cells in the largest group of land connected horizontally or vertically, or 0 if there is no land. Example: [[1,1,0],[0,1,0],[0,0,1]] → 3.',
    concept:
      'Flood fill that returns a value: a DFS over a connected component can aggregate (here, count) the cells it visits.',
    intuition:
      'The area of an island is 1 for the current cell plus the areas reachable from each of its neighbours, provided every cell is counted once. Marking a cell as water the moment it is visited guarantees that, and also means each island is measured only once across the whole scan, so the total work is linear in the grid size.',
    solutions: [
      {
        title: 'BFS from every land cell',
        idea: 'For each land cell, run a fresh BFS with its own visited matrix to measure its island, and keep the maximum. Every cell of an island re-measures the same island, so a grid that is one big island costs O((m·n)²). Marking cells globally, so each island is measured once, removes the repetition.',
        code: `class Solution {
public:
    int maxAreaOfIsland(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size(), best = 0;
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (!grid[r][c]) continue;
                vector<vector<bool>> seen(m, vector<bool>(n, false));
                queue<pair<int, int>> q;
                q.push({r, c});
                seen[r][c] = true;
                int area = 0;
                while (!q.empty()) {
                    auto [cr, cc] = q.front();
                    q.pop();
                    area++;
                    for (int d = 0; d < 4; d++) {
                        int nr = cr + dr[d], nc = cc + dc[d];
                        if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] && !seen[nr][nc]) {
                            seen[nr][nc] = true;
                            q.push({nr, nc});
                        }
                    }
                }
                best = max(best, area);
            }
        return best;
    }
};`,
        time: 'O((m·n)²)',
        space: 'O(m·n)',
      },
      {
        title: 'DFS returning area',
        idea: 'area(r, c) returns 0 for water or out-of-bounds cells; otherwise it sets the cell to 0 and returns 1 plus the areas of its four neighbours. Calling it from every cell and taking the maximum visits each cell once overall.',
        code: `class Solution {
    int area(vector<vector<int>>& grid, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)grid.size() || c >= (int)grid[0].size() || !grid[r][c]) return 0;
        grid[r][c] = 0;
        return 1 + area(grid, r + 1, c) + area(grid, r - 1, c) + area(grid, r, c + 1) + area(grid, r, c - 1);
    }
public:
    int maxAreaOfIsland(vector<vector<int>>& grid) {
        int best = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                best = max(best, area(grid, r, c));
        return best;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'DFS flood fill summing component size',
    techniqueDistractors: [
      'Prefix sums over grid rectangles',
      'Largest-rectangle stack on each row',
      'Dijkstra from the top-left cell',
    ],
    complexityDistractors: ['O((m·n)²) time, O(m·n) space', 'O(m·n) time, O(1) space', 'O(m·n·log(m·n)) time, O(m·n) space'],
    keyLine: {
      line: 4,
      distractors: [
        'return area(grid, r + 1, c) + area(grid, r - 1, c) + area(grid, r, c + 1) + area(grid, r, c - 1);',
        'return 1 + max({area(grid, r + 1, c), area(grid, r - 1, c), area(grid, r, c + 1), area(grid, r, c - 1)});',
        'return 1 + area(grid, r + 1, c) + area(grid, r, c + 1);',
      ],
      why: 'An island\'s area is this cell plus everything reachable in all four directions; marking the cell first ensures nothing is counted twice.',
    },
  },
  {
    id: 'clone-graph',
    num: 133,
    title: 'Clone Graph',
    url: 'https://leetcode.com/problems/clone-graph/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'Given a reference to one node of a connected undirected graph, where each node has a value and a list of neighbours, return a deep copy of the whole graph. Example: the square 1–2–3–4–1 → a new, separate square with the same values and links.',
    concept:
      'Graph traversal with a map from original nodes to their copies, which doubles as the visited set and lets edges to already-copied nodes be wired up correctly.',
    intuition:
      'Copying a node requires copies of its neighbours, which in a cyclic graph may lead back to the node itself. Recording each copy in a map before exploring its neighbours breaks the cycle: when the traversal meets an original node again, it reuses the existing copy instead of creating another one or recursing forever.',
    solutions: [
      {
        title: 'BFS with a copy map',
        idea: 'Create the start node\'s copy and push the original onto a queue. For each dequeued node, create copies of any neighbours not yet in the map (and enqueue them), then append each neighbour\'s copy to the current copy\'s list. Iterative and linear; the recursive DFS expresses the same idea more directly.',
        code: `class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() {
        val = 0;
        neighbors = vector<Node*>();
    }
    Node(int _val) {
        val = _val;
        neighbors = vector<Node*>();
    }
    Node(int _val, vector<Node*> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
};

class Solution {
public:
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        unordered_map<Node*, Node*> copies;
        copies[node] = new Node(node->val);
        queue<Node*> q;
        q.push(node);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            for (Node* nb : cur->neighbors) {
                if (!copies.count(nb)) {
                    copies[nb] = new Node(nb->val);
                    q.push(nb);
                }
                copies[cur]->neighbors.push_back(copies[nb]);
            }
        }
        return copies[node];
    }
};`,
        time: 'O(V + E)',
        space: 'O(V)',
      },
      {
        title: 'DFS with a copy map',
        idea: 'cloneGraph(node) returns the existing copy if the node was seen; otherwise it creates the copy, stores it in the map, and then fills its neighbour list with cloneGraph of each neighbour. Storing before recursing is what makes cycles terminate.',
        code: `class Node {
public:
    int val;
    vector<Node*> neighbors;
    Node() {
        val = 0;
        neighbors = vector<Node*>();
    }
    Node(int _val) {
        val = _val;
        neighbors = vector<Node*>();
    }
    Node(int _val, vector<Node*> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
};

class Solution {
    unordered_map<Node*, Node*> copies;
public:
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        if (copies.count(node)) return copies[node];
        Node* copy = new Node(node->val);
        copies[node] = copy;
        for (Node* nb : node->neighbors) copy->neighbors.push_back(cloneGraph(nb));
        return copy;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V)',
      },
    ],
    technique: 'DFS with an original-to-copy hash map',
    techniqueDistractors: [
      'Topological sort, then copy in order',
      'Union-find grouping of equal values',
      'Copy nodes by value into an array',
    ],
    complexityDistractors: ['O(V²) time, O(V) space', 'O(V + E) time, O(1) space', 'O(V·E) time, O(V + E) space'],
    keyLine: {
      line: 25,
      distractors: ['copies[copy] = node;', 'copies[node] = node;', 'copies[node] = new Node(node->val);'],
      why: 'The copy must be registered before visiting neighbours, so a cycle that leads back here finds and reuses this exact copy.',
    },
  },
  {
    id: 'walls-and-gates',
    num: 286,
    title: 'Walls and Gates',
    url: 'https://leetcode.com/problems/walls-and-gates/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'A grid holds −1 (wall), 0 (gate) and 2147483647 (empty room). Fill each empty room in place with its step distance to the nearest gate, leaving unreachable rooms unchanged. Example: [[INF, −1], [0, INF]] → [[1, −1], [0, 1]].',
    concept:
      'Multi-source BFS: start a single breadth-first search from all sources at once, so each cell is first reached by its nearest source.',
    intuition:
      'Searching from each gate separately repeats work wherever the gates\' regions overlap. If all gates are enqueued together at distance 0, the BFS expands in rings of equal distance from the set of gates, so the first time a room is reached is via its closest gate. Each room is then assigned once and never revisited.',
    solutions: [
      {
        title: 'BFS from each gate',
        idea: 'Run a separate BFS from every gate, writing distance + 1 into a neighbour only when that improves its current value, and continuing from cells that improved. Correct, but with g gates the grid may be swept g times. Starting all gates in one queue settles every room on first contact.',
        code: `class Solution {
public:
    void wallsAndGates(vector<vector<int>>& rooms) {
        int m = rooms.size(), n = rooms[0].size();
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (rooms[r][c] != 0) continue;
                queue<pair<int, int>> q;
                q.push({r, c});
                while (!q.empty()) {
                    auto [cr, cc] = q.front();
                    q.pop();
                    for (int d = 0; d < 4; d++) {
                        int nr = cr + dr[d], nc = cc + dc[d];
                        if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue;
                        if (rooms[nr][nc] <= rooms[cr][cc] + 1) continue;
                        rooms[nr][nc] = rooms[cr][cc] + 1;
                        q.push({nr, nc});
                    }
                }
            }
    }
};`,
        time: 'O(g·m·n)',
        space: 'O(m·n)',
      },
      {
        title: 'Multi-source BFS',
        idea: 'Enqueue every gate first. Pop cells in BFS order; for each neighbour that is still an empty room (INT_MAX), set it to the current cell\'s distance + 1 and enqueue it. Walls and already-filled rooms are skipped, so each cell is enqueued at most once.',
        code: `class Solution {
public:
    void wallsAndGates(vector<vector<int>>& rooms) {
        int m = rooms.size(), n = rooms[0].size();
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        queue<pair<int, int>> q;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (rooms[r][c] == 0) q.push({r, c});
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= m || nc >= n || rooms[nr][nc] != INT_MAX) continue;
                rooms[nr][nc] = rooms[r][c] + 1;
                q.push({nr, nc});
            }
        }
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'Multi-source BFS from all gates',
    techniqueDistractors: [
      'DFS from each empty room to a gate',
      'Dijkstra from each gate separately',
      'Row-then-column DP distance sweep',
    ],
    complexityDistractors: ['O(g·m·n) time, O(m·n) space', 'O((m·n)²) time, O(1) space', 'O(m·n) time, O(1) space'],
    keyLine: {
      line: 14,
      distractors: [
        'if (nr < 0 || nc < 0 || nr >= m || nc >= n || rooms[nr][nc] == INT_MAX) continue;',
        'if (nr < 0 || nc < 0 || nr >= m || nc >= n || rooms[nr][nc] != 0) continue;',
        'if (nr < 0 || nc < 0 || nr >= m || nc >= n || rooms[nr][nc] < 0) continue;',
      ],
      why: 'Only rooms still holding INT_MAX are unvisited; in BFS order the first visit is the shortest, so walls, gates and already-filled rooms must all be skipped.',
    },
  },
  {
    id: 'rotting-oranges',
    num: 994,
    title: 'Rotting Oranges',
    url: 'https://leetcode.com/problems/rotting-oranges/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'In a grid of empty cells (0), fresh oranges (1) and rotten oranges (2), every minute each rotten orange rots its fresh horizontal and vertical neighbours. Return the minutes until no fresh orange remains, or −1 if some never rot. Example: [[2,1,1],[1,1,0],[0,1,1]] → 4.',
    concept:
      'Level-by-level multi-source BFS, where each BFS level corresponds to one time step of a simultaneous spreading process.',
    intuition:
      'All rotten oranges spread at the same time, which is exactly a BFS started from every rotten orange at once: the oranges rotted in minute k form BFS level k. Processing the queue one full level at a time counts the minutes. Tracking the number of fresh oranges answers the −1 case without a final grid scan and stops the clock as soon as the last one rots.',
    solutions: [
      {
        title: 'Simulate minute by minute',
        idea: 'Each minute, scan the whole grid and rot (in a copy) every fresh neighbour of a rotten orange; stop when nothing changes, then check whether any fresh orange is left. Up to m·n minutes, each scanning the full grid, is O((m·n)²). Only the oranges rotted in the previous minute can spread, which a BFS queue tracks for free.',
        code: `class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size(), minutes = 0;
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        while (true) {
            vector<vector<int>> next = grid;
            bool changed = false;
            for (int r = 0; r < m; r++)
                for (int c = 0; c < n; c++) {
                    if (grid[r][c] != 2) continue;
                    for (int d = 0; d < 4; d++) {
                        int nr = r + dr[d], nc = c + dc[d];
                        if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] == 1) {
                            next[nr][nc] = 2;
                            changed = true;
                        }
                    }
                }
            if (!changed) break;
            grid = next;
            minutes++;
        }
        for (auto& row : grid)
            for (int v : row)
                if (v == 1) return -1;
        return minutes;
    }
};`,
        time: 'O((m·n)²)',
        space: 'O(m·n)',
      },
      {
        title: 'Multi-source BFS by levels',
        idea: 'Enqueue every rotten orange and count the fresh ones. While fresh oranges remain and the queue is non-empty, process exactly one level: rot each fresh neighbour, decrement the fresh count and enqueue it; then add a minute. Return the minutes if nothing fresh is left, otherwise −1.',
        code: `class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int m = grid.size(), n = grid[0].size(), fresh = 0, minutes = 0;
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        queue<pair<int, int>> q;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) q.push({r, c});
                if (grid[r][c] == 1) fresh++;
            }
        while (!q.empty() && fresh > 0) {
            for (int size = q.size(); size > 0; size--) {
                auto [r, c] = q.front();
                q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = r + dr[d], nc = c + dc[d];
                    if (nr < 0 || nc < 0 || nr >= m || nc >= n || grid[nr][nc] != 1) continue;
                    grid[nr][nc] = 2;
                    fresh--;
                    q.push({nr, nc});
                }
            }
            minutes++;
        }
        return fresh == 0 ? minutes : -1;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'Level-order multi-source BFS',
    techniqueDistractors: [
      'DFS from each rotten orange separately',
      'Union-find of connected fresh oranges',
      'Dijkstra from the first rotten orange',
    ],
    complexityDistractors: ['O((m·n)²) time, O(m·n) space', 'O(m·n) time, O(1) space', 'O(m·n·log(m·n)) time, O(m·n) space'],
    keyLine: {
      line: 11,
      distractors: ['while (!q.empty()) {', 'while (!q.empty() || fresh > 0) {', 'while (fresh > 0) {'],
      why: 'A minute only passes while there are rotten oranges left to spread and fresh oranges left to rot; looping on the queue alone would count one extra minute for the last level.',
    },
  },
  {
    id: 'pacific-atlantic-water-flow',
    num: 417,
    title: 'Pacific Atlantic Water Flow',
    url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'Water on a height grid flows to a neighbouring cell of equal or lower height. The Pacific touches the top and left edges, the Atlantic the bottom and right. Return every cell from which water can reach both oceans. Example: [[1,2],[2,1]] → [[0,1],[1,0]].',
    concept:
      'Reverse the direction of search: instead of asking where each cell can flow, start from the targets (the ocean borders) and find every cell that can reach them by walking uphill.',
    intuition:
      'Running a downhill search from every cell repeats the same exploration many times. But "water from X reaches the ocean" is the same as "X is reachable from the ocean border moving to equal or higher cells". So run one uphill DFS from all Pacific border cells and one from all Atlantic border cells; the answer is the cells marked by both. Each search visits every cell at most once.',
    solutions: [
      {
        title: 'Downhill DFS from every cell',
        idea: 'For each cell, run a DFS that moves to neighbours of equal or lower height, noting whether it touches a Pacific edge and an Atlantic edge. Each search can explore the whole grid, giving O((m·n)²). Flowing downhill from a cell is the reverse of climbing uphill from the ocean, so two searches from the borders suffice.',
        code: `class Solution {
    int m, n;
    void dfs(vector<vector<int>>& h, int r, int c, vector<vector<bool>>& seen, bool& pac, bool& atl) {
        seen[r][c] = true;
        if (r == 0 || c == 0) pac = true;
        if (r == m - 1 || c == n - 1) atl = true;
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nc >= 0 && nr < m && nc < n && !seen[nr][nc] && h[nr][nc] <= h[r][c])
                dfs(h, nr, nc, seen, pac, atl);
        }
    }
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        m = heights.size();
        n = heights[0].size();
        vector<vector<int>> res;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                vector<vector<bool>> seen(m, vector<bool>(n, false));
                bool pac = false, atl = false;
                dfs(heights, r, c, seen, pac, atl);
                if (pac && atl) res.push_back({r, c});
            }
        return res;
    }
};`,
        time: 'O((m·n)²)',
        space: 'O(m·n)',
      },
      {
        title: 'Uphill DFS from both oceans',
        idea: 'Keep one reachability grid per ocean. Start a DFS from every border cell of that ocean, stepping only to unmarked neighbours whose height is at least the current one. A cell is in the answer when both grids mark it.',
        code: `class Solution {
    int m, n;
    void dfs(vector<vector<int>>& h, int r, int c, vector<vector<bool>>& reach) {
        reach[r][c] = true;
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nc >= 0 && nr < m && nc < n && !reach[nr][nc] && h[nr][nc] >= h[r][c])
                dfs(h, nr, nc, reach);
        }
    }
public:
    vector<vector<int>> pacificAtlantic(vector<vector<int>>& heights) {
        m = heights.size();
        n = heights[0].size();
        vector<vector<bool>> pac(m, vector<bool>(n, false)), atl(m, vector<bool>(n, false));
        for (int r = 0; r < m; r++) {
            dfs(heights, r, 0, pac);
            dfs(heights, r, n - 1, atl);
        }
        for (int c = 0; c < n; c++) {
            dfs(heights, 0, c, pac);
            dfs(heights, m - 1, c, atl);
        }
        vector<vector<int>> res;
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (pac[r][c] && atl[r][c]) res.push_back({r, c});
        return res;
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'Reverse DFS uphill from each ocean border',
    techniqueDistractors: [
      'Downhill BFS from every cell',
      'Dijkstra on heights from each corner',
      'Sort cells by height and sweep once',
    ],
    complexityDistractors: ['O((m·n)²) time, O(m·n) space', 'O(m·n·log(m·n)) time, O(m·n) space', 'O(m·n) time, O(1) space'],
    keyLine: {
      line: 7,
      distractors: [
        'if (nr >= 0 && nc >= 0 && nr < m && nc < n && !reach[nr][nc] && h[nr][nc] <= h[r][c])',
        'if (nr >= 0 && nc >= 0 && nr < m && nc < n && !reach[nr][nc] && h[nr][nc] > h[r][c])',
        'if (nr >= 0 && nc >= 0 && nr < m && nc < n && reach[nr][nc] && h[nr][nc] >= h[r][c])',
      ],
      why: 'Searching from the ocean reverses the flow, so we may only step to cells at least as high; water from there could flow back down to us. Equal heights count because water flows across level ground.',
    },
  },
  {
    id: 'surrounded-regions',
    num: 130,
    title: 'Surrounded Regions',
    url: 'https://leetcode.com/problems/surrounded-regions/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'In a board of "X" and "O", flip to "X" every region of "O" cells (connected horizontally or vertically) that does not touch the board\'s edge, in place. Example: [["X","X","X"],["X","O","X"],["X","X","O"]] → the centre "O" flips, the corner "O" stays.',
    concept:
      'Complement thinking with flood fill: rather than proving each region is enclosed, mark the regions that escape (those connected to the border) and flip everything else.',
    intuition:
      'A region survives exactly when one of its cells lies on the border. So flood fill from every border "O", temporarily marking those cells as safe. Any "O" left unmarked afterwards cannot reach the border and must be captured. One final pass flips unmarked "O" to "X" and restores the safe cells.',
    solutions: [
      {
        title: 'Escape check per cell',
        idea: 'For each "O", BFS through connected "O" cells with a fresh visited matrix and stop as soon as a border cell is reached; record the cell for flipping if the search never escapes. Flips are applied after all checks. Each search can cover the whole board, giving O((m·n)²). Working backwards from the border visits each cell once.',
        code: `class Solution {
public:
    void solve(vector<vector<char>>& board) {
        int m = board.size(), n = board[0].size();
        int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        vector<vector<bool>> flip(m, vector<bool>(n, false));
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (board[r][c] != 'O') continue;
                vector<vector<bool>> seen(m, vector<bool>(n, false));
                queue<pair<int, int>> q;
                q.push({r, c});
                seen[r][c] = true;
                bool escapes = false;
                while (!q.empty() && !escapes) {
                    auto [cr, cc] = q.front();
                    q.pop();
                    if (cr == 0 || cc == 0 || cr == m - 1 || cc == n - 1) escapes = true;
                    for (int d = 0; d < 4; d++) {
                        int nr = cr + dr[d], nc = cc + dc[d];
                        if (nr >= 0 && nc >= 0 && nr < m && nc < n && board[nr][nc] == 'O' && !seen[nr][nc]) {
                            seen[nr][nc] = true;
                            q.push({nr, nc});
                        }
                    }
                }
                flip[r][c] = !escapes;
            }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (flip[r][c]) board[r][c] = 'X';
    }
};`,
        time: 'O((m·n)²)',
        space: 'O(m·n)',
      },
      {
        title: 'Flood fill from the border',
        idea: 'DFS from every "O" on the four edges, turning each reachable "O" into a temporary "T". Then sweep the board once: "T" becomes "O" again (it touches the border) and every other cell becomes "X", which captures the enclosed "O" cells and leaves existing "X" unchanged.',
        code: `class Solution {
    void keep(vector<vector<char>>& board, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size() || board[r][c] != 'O') return;
        board[r][c] = 'T';
        keep(board, r + 1, c);
        keep(board, r - 1, c);
        keep(board, r, c + 1);
        keep(board, r, c - 1);
    }
public:
    void solve(vector<vector<char>>& board) {
        int m = board.size(), n = board[0].size();
        for (int r = 0; r < m; r++) {
            keep(board, r, 0);
            keep(board, r, n - 1);
        }
        for (int c = 0; c < n; c++) {
            keep(board, 0, c);
            keep(board, m - 1, c);
        }
        for (auto& row : board)
            for (char& ch : row)
                ch = ch == 'T' ? 'O' : 'X';
    }
};`,
        time: 'O(m·n)',
        space: 'O(m·n)',
      },
    ],
    technique: 'Flood fill from border cells, flip the rest',
    techniqueDistractors: [
      'Flood fill each region from its top cell',
      'Union-find with a virtual interior node',
      'Row-by-row scan flipping enclosed runs',
    ],
    complexityDistractors: ['O((m·n)²) time, O(m·n) space', 'O(m·n) time, O(1) space', 'O(m·n·log(m·n)) time, O(m·n) space'],
    keyLine: {
      line: 22,
      distractors: ["ch = ch == 'O' ? 'X' : 'O';", "ch = ch == 'T' ? 'X' : 'O';", "ch = ch == 'O' ? 'O' : 'X';"],
      why: 'Cells marked "T" are connected to the border and stay "O"; every remaining "O" is enclosed and becomes "X", and existing "X" cells are unchanged.',
    },
  },
  {
    id: 'course-schedule',
    num: 207,
    title: 'Course Schedule',
    url: 'https://leetcode.com/problems/course-schedule/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'There are numCourses courses and a list of pairs [a, b] meaning b must be taken before a. Decide whether all courses can be completed. Example: 2 courses, [[1, 0]] → true; [[1, 0], [0, 1]] → false.',
    concept:
      'Cycle detection in a directed graph via topological sort: all courses can be finished exactly when the prerequisite graph is acyclic.',
    intuition:
      'A course with no unmet prerequisites can be taken now, and taking it may free up other courses. Repeatedly taking available courses (Kahn\'s algorithm) either takes every course, or gets stuck with some left over, which happens exactly when those remaining courses depend on each other in a cycle. Tracking in-degrees makes "available" an O(1) check.',
    solutions: [
      {
        title: 'DFS three-colour cycle check',
        idea: 'Build edges b → a. DFS from every course, colouring a node "visiting" on entry and "done" on exit; reaching a "visiting" node again means a back edge, i.e. a cycle. Linear time, but recursion can go as deep as the number of courses. Kahn\'s algorithm reaches the same answer iteratively by peeling off courses whose prerequisites are all met.',
        code: `class Solution {
    vector<vector<int>> adj;
    vector<int> state;
    bool hasCycle(int u) {
        if (state[u] == 1) return true;
        if (state[u] == 2) return false;
        state[u] = 1;
        for (int v : adj[u])
            if (hasCycle(v)) return true;
        state[u] = 2;
        return false;
    }
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        adj.assign(numCourses, {});
        state.assign(numCourses, 0);
        for (auto& p : prerequisites) adj[p[1]].push_back(p[0]);
        for (int u = 0; u < numCourses; u++)
            if (hasCycle(u)) return false;
        return true;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V + E)',
      },
      {
        title: 'Kahn\'s algorithm',
        idea: 'Count each course\'s in-degree (number of prerequisites) and queue every course with in-degree 0. Taking a course decrements the in-degree of everything that depends on it; any that reach 0 join the queue. All courses can be finished if every course is eventually taken.',
        code: `class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        vector<int> indegree(numCourses, 0);
        for (auto& p : prerequisites) {
            adj[p[1]].push_back(p[0]);
            indegree[p[0]]++;
        }
        queue<int> q;
        for (int u = 0; u < numCourses; u++)
            if (indegree[u] == 0) q.push(u);
        int taken = 0;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            taken++;
            for (int v : adj[u])
                if (--indegree[v] == 0) q.push(v);
        }
        return taken == numCourses;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V + E)',
      },
    ],
    technique: 'Topological sort by in-degree (Kahn\'s)',
    techniqueDistractors: [
      'Union-find over prerequisite pairs',
      'Dijkstra from the first course',
      'Greedy by course number order',
    ],
    complexityDistractors: ['O(V·E) time, O(V) space', 'O(V²) time, O(V²) space', 'O(E log E) time, O(V + E) space'],
    keyLine: {
      line: 18,
      distractors: [
        'if (indegree[v]-- == 0) q.push(v);',
        'if (--indegree[u] == 0) q.push(v);',
        'if (--indegree[v] > 0) q.push(v);',
      ],
      why: 'Taking u satisfies one prerequisite of each dependent v; v becomes available exactly when its remaining count drops to zero.',
    },
  },
  {
    id: 'course-schedule-ii',
    num: 210,
    title: 'Course Schedule II',
    url: 'https://leetcode.com/problems/course-schedule-ii/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'With numCourses courses and pairs [a, b] meaning b comes before a, return any order in which all courses can be taken, or an empty list if it is impossible. Example: 4 courses, [[1,0],[2,0],[3,1],[3,2]] → [0, 1, 2, 3] (or [0, 2, 1, 3]).',
    concept:
      'Topological ordering of a directed acyclic graph: a linear order in which every edge points forward.',
    intuition:
      'A course can go next in the order once all its prerequisites are already placed. Kahn\'s algorithm places courses in exactly that way: start with every course that has no prerequisites, and each time one is placed, decrement its dependents\' in-degrees and queue those reaching zero. If a cycle exists, its courses never reach in-degree zero, so the order comes out short.',
    solutions: [
      {
        title: 'DFS post-order',
        idea: 'DFS from every course along edges b → a with three colours. A course is appended to the list only after all courses depending on it are finished, so the reversed post-order is a valid schedule; hitting a "visiting" node means a cycle. Correct and linear, but it needs the final reversal and recursion; Kahn\'s algorithm emits the order directly.',
        code: `class Solution {
    vector<vector<int>> adj;
    vector<int> state, order;
    bool dfs(int u) {
        if (state[u] == 1) return false;
        if (state[u] == 2) return true;
        state[u] = 1;
        for (int v : adj[u])
            if (!dfs(v)) return false;
        state[u] = 2;
        order.push_back(u);
        return true;
    }
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        adj.assign(numCourses, {});
        state.assign(numCourses, 0);
        for (auto& p : prerequisites) adj[p[1]].push_back(p[0]);
        for (int u = 0; u < numCourses; u++)
            if (!dfs(u)) return {};
        reverse(order.begin(), order.end());
        return order;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V + E)',
      },
      {
        title: 'Kahn\'s algorithm',
        idea: 'Compute in-degrees and queue the courses with none. Pop a course, append it to the order, and decrement each dependent\'s in-degree, queueing those that reach 0. If fewer than numCourses courses were placed, a cycle blocked the rest, so return an empty list.',
        code: `class Solution {
public:
    vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> adj(numCourses);
        vector<int> indegree(numCourses, 0), order;
        for (auto& p : prerequisites) {
            adj[p[1]].push_back(p[0]);
            indegree[p[0]]++;
        }
        queue<int> q;
        for (int u = 0; u < numCourses; u++)
            if (indegree[u] == 0) q.push(u);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            for (int v : adj[u])
                if (--indegree[v] == 0) q.push(v);
        }
        if ((int)order.size() < numCourses) return {};
        return order;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V + E)',
      },
    ],
    technique: 'Kahn\'s topological sort emitting the order',
    techniqueDistractors: [
      'Sort courses by prerequisite count',
      'Union-find merging dependent courses',
      'BFS from course 0 in level order',
    ],
    complexityDistractors: ['O(V·E) time, O(V) space', 'O(V log V + E) time, O(V) space', 'O(V²) time, O(V + E) space'],
    keyLine: {
      line: 19,
      distractors: [
        'if ((int)order.size() > numCourses) return {};',
        'if (order.empty()) return {};',
        'if (!q.empty()) return {};',
      ],
      why: 'Courses on a cycle never reach in-degree zero and are never placed, so a short order is the signal that no valid schedule exists.',
    },
  },
  {
    id: 'graph-valid-tree',
    num: 261,
    title: 'Graph Valid Tree',
    url: 'https://leetcode.com/problems/graph-valid-tree/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'Given n nodes labelled 0 to n − 1 and a list of undirected edges, decide whether the edges form a valid tree: connected and without cycles. Example: n = 5, [[0,1],[0,2],[0,3],[1,4]] → true; adding [2,3] → false.',
    concept:
      'A graph on n nodes is a tree exactly when it has n − 1 edges and no cycle (equivalently, n − 1 edges and connected); union-find detects cycles as edges arrive.',
    intuition:
      'With exactly n − 1 edges, "acyclic" and "connected" imply each other, so only one needs checking. Union-find checks acyclicity edge by edge: if both endpoints of a new edge are already in the same set, that edge closes a cycle. If no edge does, the n − 1 merges join all n nodes into one tree.',
    solutions: [
      {
        title: 'Edge count plus DFS',
        idea: 'Reject unless there are exactly n − 1 edges. Build an adjacency list and walk from node 0 with an explicit stack, counting distinct nodes reached; the graph is a tree if all n are reached. Linear, but it builds the whole adjacency list before answering, whereas union-find can reject the first cycle-closing edge on the spot.',
        code: `class Solution {
public:
    bool validTree(int n, vector<vector<int>>& edges) {
        if ((int)edges.size() != n - 1) return false;
        vector<vector<int>> adj(n);
        for (auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        vector<bool> seen(n, false);
        stack<int> st;
        st.push(0);
        seen[0] = true;
        int visited = 0;
        while (!st.empty()) {
            int u = st.top();
            st.pop();
            visited++;
            for (int v : adj[u])
                if (!seen[v]) {
                    seen[v] = true;
                    st.push(v);
                }
        }
        return visited == n;
    }
};`,
        time: 'O(n)',
        space: 'O(n)',
      },
      {
        title: 'Edge count plus union-find',
        idea: 'Reject unless there are exactly n − 1 edges. Then union the endpoints of each edge; if they already share a root, the edge closes a cycle. Union by size with path halving keeps each operation nearly constant.',
        code: `class Solution {
    vector<int> parent, sz;
    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
public:
    bool validTree(int n, vector<vector<int>>& edges) {
        if ((int)edges.size() != n - 1) return false;
        parent.resize(n);
        iota(parent.begin(), parent.end(), 0);
        sz.assign(n, 1);
        for (auto& e : edges)
            if (!unite(e[0], e[1])) return false;
        return true;
    }
};`,
        time: 'O(n·α(n))',
        space: 'O(n)',
      },
    ],
    technique: 'Edge count n − 1 plus union-find cycle check',
    techniqueDistractors: [
      'Topological sort of the undirected edges',
      'Check every node has degree at most two',
      'Minimum spanning tree weight comparison',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n·α(n)) time, O(n²) space'],
    keyLine: {
      line: 17,
      distractors: [
        'if ((int)edges.size() != n) return false;',
        'if ((int)edges.size() > n - 1) return false;',
        'if ((int)edges.size() != n - 1) return true;',
      ],
      why: 'A tree on n nodes has exactly n − 1 edges: fewer cannot connect everything and more must create a cycle, so with this check, acyclic implies connected.',
    },
  },
  {
    id: 'number-of-connected-components-in-an-undirected-graph',
    num: 323,
    title: 'Number of Connected Components in an Undirected Graph',
    url: 'https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: true,
    summary:
      'Given n nodes labelled 0 to n − 1 and a list of undirected edges, return how many connected components the graph has. Example: n = 5, [[0,1],[1,2],[3,4]] → 2.',
    concept:
      'Union-find (disjoint set union) maintains components under edge insertions, with each successful merge reducing the component count by one.',
    intuition:
      'Start with n separate components, one per node. Each edge either joins two different components, reducing the count by one, or lies inside an existing component and changes nothing. Union-find answers "same component?" and merges in near-constant time, so a single pass over the edges gives the count without building an adjacency list.',
    solutions: [
      {
        title: 'DFS over an adjacency list',
        idea: 'Build an adjacency list, then DFS from each unvisited node, counting how many DFS launches are needed. Linear, but it must materialise the whole adjacency list first; union-find counts directly from the edge list.',
        code: `class Solution {
    vector<vector<int>> adj;
    vector<bool> seen;
    void dfs(int u) {
        seen[u] = true;
        for (int v : adj[u])
            if (!seen[v]) dfs(v);
    }
public:
    int countComponents(int n, vector<vector<int>>& edges) {
        adj.assign(n, {});
        seen.assign(n, false);
        for (auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        int components = 0;
        for (int u = 0; u < n; u++)
            if (!seen[u]) {
                components++;
                dfs(u);
            }
        return components;
    }
};`,
        time: 'O(V + E)',
        space: 'O(V + E)',
      },
      {
        title: 'Union-find',
        idea: 'Start the count at n. For each edge, unite its endpoints; whenever they were in different sets, a merge happened and the count drops by one. Union by size and path halving keep each operation nearly O(1).',
        code: `class Solution {
    vector<int> parent, sz;
    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
public:
    int countComponents(int n, vector<vector<int>>& edges) {
        parent.resize(n);
        iota(parent.begin(), parent.end(), 0);
        sz.assign(n, 1);
        int components = n;
        for (auto& e : edges)
            if (unite(e[0], e[1])) components--;
        return components;
    }
};`,
        time: 'O(V + E·α(V))',
        space: 'O(V)',
      },
    ],
    technique: 'Union-find counting successful merges',
    techniqueDistractors: [
      'Topological sort counting source nodes',
      'Count nodes with degree zero',
      'Floyd–Warshall reachability matrix',
    ],
    complexityDistractors: ['O(V²) time, O(V²) space', 'O(V·E) time, O(V) space', 'O(E log E) time, O(E) space'],
    keyLine: {
      line: 22,
      distractors: [
        'if (!unite(e[0], e[1])) components--;',
        'if (find(e[0]) == find(e[1])) components--;',
        'if (unite(e[0], e[1])) components++;',
      ],
      why: 'Only an edge that joins two different sets reduces the number of components; an edge inside a set changes nothing.',
    },
  },
  {
    id: 'redundant-connection',
    num: 684,
    title: 'Redundant Connection',
    url: 'https://leetcode.com/problems/redundant-connection/',
    difficulty: 'medium',
    pattern: 'graphs',
    blind75: false,
    summary:
      'A tree on nodes 1 to n had one extra edge added, giving n edges. Return an edge whose removal leaves a tree; if several qualify, return the one that appears last in the input. Example: [[1,2],[1,3],[2,3]] → [2,3].',
    concept:
      'Union-find cycle detection: processing edges in order, the first edge whose endpoints are already connected is the one that closes the cycle.',
    intuition:
      'The extra edge creates exactly one cycle, and any edge on that cycle could be removed. Scanning edges in input order, all edges before the cycle\'s last-listed edge form a forest, and that last edge is the first one connecting two already-connected nodes, which is precisely the answer the tie-break asks for. Union-find tells whether two nodes are already connected in near-constant time.',
    solutions: [
      {
        title: 'DFS connectivity check per edge',
        idea: 'Add edges one at a time. Before adding [u, v], DFS in the graph built so far to see whether u already reaches v; if it does, this edge closes the cycle. Each check can traverse the whole graph, giving O(n²). Union-find answers the same connectivity question incrementally.',
        code: `class Solution {
    bool connected(vector<vector<int>>& adj, int u, int target, vector<bool>& seen) {
        if (u == target) return true;
        seen[u] = true;
        for (int v : adj[u])
            if (!seen[v] && connected(adj, v, target, seen)) return true;
        return false;
    }
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        int n = edges.size();
        vector<vector<int>> adj(n + 1);
        for (auto& e : edges) {
            vector<bool> seen(n + 1, false);
            if (connected(adj, e[0], e[1], seen)) return e;
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        return {};
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
      {
        title: 'Union-find',
        idea: 'Unite the endpoints of each edge in order. The first edge whose endpoints already share a root closes the cycle and is returned. Union by size with path halving makes each step nearly O(1).',
        code: `class Solution {
    vector<int> parent, sz;
    int find(int x) {
        while (parent[x] != x) x = parent[x] = parent[parent[x]];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
public:
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        int n = edges.size();
        parent.resize(n + 1);
        iota(parent.begin(), parent.end(), 0);
        sz.assign(n + 1, 1);
        for (auto& e : edges)
            if (!unite(e[0], e[1])) return e;
        return {};
    }
};`,
        time: 'O(n·α(n))',
        space: 'O(n)',
      },
    ],
    technique: 'Union-find, first edge joining a set to itself',
    techniqueDistractors: [
      'Topological sort to find leftover edges',
      'Remove the edge with the largest node',
      'Kruskal\'s MST keeping the heaviest edge',
    ],
    complexityDistractors: ['O(n²) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n·α(n)) time, O(n²) space'],
    keyLine: {
      line: 9,
      distractors: ['if (a != b) return false;', 'if (a == b) return true;', 'if (sz[a] == sz[b]) return false;'],
      why: 'Two nodes with the same root are already connected, so the edge between them cannot be merged and is the one that closes the cycle.',
    },
  },
  {
    id: 'word-ladder',
    num: 127,
    title: 'Word Ladder',
    url: 'https://leetcode.com/problems/word-ladder/',
    difficulty: 'hard',
    pattern: 'graphs',
    blind75: false,
    summary:
      'Transform beginWord into endWord by changing one letter at a time, where every intermediate word must be in wordList. Return the number of words in the shortest such sequence (including both ends), or 0 if impossible. Example: "hit" → "cog" with [hot, dot, dog, lot, log, cog] → 5 (hit, hot, dot, dog, cog).',
    concept:
      'Shortest path in an unweighted implicit graph using BFS, where neighbours are generated on the fly instead of stored as edges.',
    intuition:
      'Words are nodes and one-letter changes are edges, so the answer is a BFS distance. Finding neighbours by comparing against every word costs O(n·L) per word. Instead, generate all L·26 one-letter variants of the current word and look each up in a hash set of unvisited words; erasing a word from the set when it is enqueued marks it visited.',
    solutions: [
      {
        title: 'BFS comparing against every word',
        idea: 'BFS from beginWord; to expand a word, scan the whole list for unused words that differ in exactly one position. Each expansion is O(n·L), so the BFS costs O(n²·L) on a long list. Neighbours can instead be generated directly by trying all 26 letters at each position.',
        code: `class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        int n = wordList.size();
        auto adjacent = [](const string& a, const string& b) {
            int diff = 0;
            for (size_t i = 0; i < a.size(); i++) diff += a[i] != b[i];
            return diff == 1;
        };
        vector<bool> used(n, false);
        queue<pair<string, int>> q;
        q.push({beginWord, 1});
        while (!q.empty()) {
            auto [word, steps] = q.front();
            q.pop();
            if (word == endWord) return steps;
            for (int i = 0; i < n; i++)
                if (!used[i] && adjacent(word, wordList[i])) {
                    used[i] = true;
                    q.push({wordList[i], steps + 1});
                }
        }
        return 0;
    }
};`,
        time: 'O(n²·L)',
        space: 'O(n·L)',
      },
      {
        title: 'BFS with generated neighbours',
        idea: 'Put the word list in a hash set of unvisited words (return 0 if endWord is missing). BFS level by level; for each word, try every letter at every position, and if the variant is still in the set, erase it and enqueue it. The level count when endWord is popped is the answer.',
        code: `class Solution {
public:
    int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
        unordered_set<string> unseen(wordList.begin(), wordList.end());
        if (!unseen.count(endWord)) return 0;
        queue<string> q;
        q.push(beginWord);
        unseen.erase(beginWord);
        for (int steps = 1; !q.empty(); steps++) {
            for (int size = q.size(); size > 0; size--) {
                string word = q.front();
                q.pop();
                if (word == endWord) return steps;
                for (size_t i = 0; i < word.size(); i++) {
                    char original = word[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        word[i] = c;
                        if (unseen.erase(word)) q.push(word);
                    }
                    word[i] = original;
                }
            }
        }
        return 0;
    }
};`,
        time: 'O(n·L²)',
        space: 'O(n·L)',
      },
    ],
    technique: 'BFS generating one-letter neighbours',
    techniqueDistractors: [
      'DFS with backtracking over all ladders',
      'Dynamic programming on edit distance',
      'Greedy closest word to the target',
    ],
    complexityDistractors: ['O(n²·L) time, O(n·L) space', 'O(n·L) time, O(1) space', 'O(26ⁿ) time, O(n) space'],
    keyLine: {
      line: 17,
      distractors: [
        'if (unseen.count(word)) q.push(word);',
        'if (!unseen.erase(word)) q.push(word);',
        'if (unseen.erase(word)) return steps + 1;',
      ],
      why: 'erase returns 1 only if the variant was an unvisited dictionary word; removing it at enqueue time marks it visited so it is never queued twice.',
    },
  },
];
