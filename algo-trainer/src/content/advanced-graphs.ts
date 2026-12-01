import type { Problem } from '../logic/types';

export const problems: Problem[] = [
  {
    id: 'network-delay-time',
    num: 743,
    title: 'Network Delay Time',
    url: 'https://leetcode.com/problems/network-delay-time/',
    difficulty: 'medium',
    pattern: 'advanced-graphs',
    blind75: false,
    summary:
      'A signal starts at node k of a directed graph with n nodes and positive travel times on its edges. Return how long until every node has received it, or -1 if some node never does. Example: times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2 → 2.',
    concept:
      'Single-source shortest paths with non-negative weights, solved by Dijkstra\'s algorithm with a min-heap.',
    intuition:
      'Each node receives the signal at its shortest-path distance from k, so the answer is the largest of those distances. With non-negative weights, the closest unsettled node can never be improved later, so a min-heap that always expands the nearest node finalises each node the first time it is popped.',
    solutions: [
      {
        title: 'Bellman-Ford',
        idea: 'Relax every edge up to n - 1 times; after round r, every shortest path using at most r edges is known. Simple and handles negative weights, but O(V·E) ignores that weights here are non-negative, which lets nodes be settled in distance order.',
        code: `class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<int> dist(n + 1, INT_MAX);
        dist[k] = 0;
        for (int round = 1; round < n; round++) {
            bool changed = false;
            for (auto& t : times) {
                int u = t[0], v = t[1], w = t[2];
                if (dist[u] != INT_MAX && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;
        }
        int best = *max_element(dist.begin() + 1, dist.end());
        return best == INT_MAX ? -1 : best;
    }
};`,
        time: 'O(V·E)',
        space: 'O(V)',
      },
      {
        title: "Dijkstra's algorithm",
        idea: 'Build an adjacency list and pop nodes from a min-heap keyed by distance. Skip stale heap entries; for a fresh node, relax its outgoing edges and push any improved neighbour. The answer is the largest final distance, or -1 if any node stayed unreachable.',
        code: `class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int, int>>> adj(n + 1);
        for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
        vector<int> dist(n + 1, INT_MAX);
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
        dist[k] = 0;
        pq.push({0, k});
        while (!pq.empty()) {
            auto [d, u] = pq.top();
            pq.pop();
            if (d > dist[u]) continue;
            for (auto [v, w] : adj[u]) {
                if (d + w < dist[v]) {
                    dist[v] = d + w;
                    pq.push({dist[v], v});
                }
            }
        }
        int best = *max_element(dist.begin() + 1, dist.end());
        return best == INT_MAX ? -1 : best;
    }
};`,
        time: 'O(E log V)',
        space: 'O(V + E)',
      },
    ],
    technique: "Dijkstra's shortest paths with a min-heap",
    techniqueDistractors: ['Plain BFS counting edges', 'Topological sort with DP', 'Union-find over sorted edges'],
    complexityDistractors: ['O(V·E) time, O(V) space', 'O(V + E) time, O(V) space', 'O(V²·E) time, O(V²) space'],
    keyLine: {
      line: 14,
      distractors: ['if (d + w > dist[v]) {', 'if (w < dist[v]) {', 'if (d < dist[v]) {'],
      why: 'Reaching v through u costs u\'s settled distance plus the edge weight; v is only updated (and pushed again) when that route is strictly shorter than the best known so far.',
    },
  },
  {
    id: 'reconstruct-itinerary',
    num: 332,
    title: 'Reconstruct Itinerary',
    url: 'https://leetcode.com/problems/reconstruct-itinerary/',
    difficulty: 'hard',
    pattern: 'advanced-graphs',
    blind75: false,
    summary:
      'Given airline tickets [from, to], build the itinerary that starts at "JFK" and uses every ticket exactly once; if several exist, return the lexicographically smallest. Example: [["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]] → ["JFK","ATL","JFK","SFO","ATL","SFO"].',
    concept:
      "Eulerian path: a route using every edge exactly once, found in linear time by Hierholzer's algorithm.",
    intuition:
      'Greedily taking the smallest destination can strand you in a dead end before all tickets are used. Hierholzer\'s fix: follow the smallest unused ticket until stuck, and only add an airport to the route once all of its outgoing tickets are used (post-order). The node you get stuck at must be the end of the path, so building the route backwards splices every detour into the right place.',
    solutions: [
      {
        title: 'Backtracking in lexical order',
        idea: 'Sort the tickets, then DFS from JFK trying destinations in alphabetical order and undoing a choice when it leads to a dead end before all tickets are used. The first complete route is the answer, but dead ends can force exponential backtracking. Post-order construction avoids ever undoing a choice.',
        code: `class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {
        sort(tickets.begin(), tickets.end());
        for (auto& t : tickets) adj[t[0]].push_back(t[1]);
        for (auto& [from, tos] : adj) used[from].assign(tos.size(), false);
        route = {"JFK"};
        dfs("JFK", tickets.size());
        return route;
    }

private:
    unordered_map<string, vector<string>> adj;
    unordered_map<string, vector<bool>> used;
    vector<string> route;

    bool dfs(const string& from, int left) {
        if (left == 0) return true;
        auto& tos = adj[from];
        for (int i = 0; i < (int)tos.size(); i++) {
            if (used[from][i]) continue;
            used[from][i] = true;
            route.push_back(tos[i]);
            if (dfs(tos[i], left - 1)) return true;
            route.pop_back();
            used[from][i] = false;
        }
        return false;
    }
};`,
        time: 'O(E!)',
        space: 'O(E)',
      },
      {
        title: "Hierholzer's algorithm",
        idea: 'Store each airport\'s destinations in a min-heap. From JFK, repeatedly pop the smallest destination and visit it; once an airport has no tickets left, append it to the route. The route comes out in reverse, so reverse it at the end.',
        code: `class Solution {
public:
    vector<string> findItinerary(vector<vector<string>>& tickets) {
        for (auto& t : tickets) adj[t[0]].push(t[1]);
        visit("JFK");
        reverse(route.begin(), route.end());
        return route;
    }

private:
    unordered_map<string, priority_queue<string, vector<string>, greater<>>> adj;
    vector<string> route;

    void visit(const string& from) {
        auto& next = adj[from];
        while (!next.empty()) {
            string to = next.top();
            next.pop();
            visit(to);
        }
        route.push_back(from);
    }
};`,
        time: 'O(E log E)',
        space: 'O(E)',
      },
    ],
    technique: "Hierholzer's Eulerian path with post-order output",
    techniqueDistractors: [
      'Topological sort of airports',
      'Dijkstra on lexicographic edge costs',
      'Greedy walk to the smallest destination',
    ],
    complexityDistractors: ['O(E!) time, O(E) space', 'O(V + E) time, O(1) space', 'O(E²) time, O(E) space'],
    keyLine: {
      line: 20,
      distractors: [
        'route.insert(route.begin(), from);',
        'route.push_back(adj[from].top());',
        'if (route.empty()) route.push_back(from);',
      ],
      why: 'An airport joins the route only after all its outgoing tickets are used, so dead ends are recorded first; reversing this post-order gives a valid path with every detour spliced in.',
    },
  },
  {
    id: 'min-cost-to-connect-all-points',
    num: 1584,
    title: 'Min Cost to Connect All Points',
    url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/',
    difficulty: 'medium',
    pattern: 'advanced-graphs',
    blind75: false,
    summary:
      'Given points on a plane, connecting two points costs their Manhattan distance. Return the minimum total cost to connect all points so every pair is linked by some path. Example: [[0,0],[2,2],[3,10],[5,2],[7,0]] → 20.',
    concept:
      'Minimum spanning tree on a complete graph, where Prim\'s algorithm with a plain distance array beats edge-sorting methods.',
    intuition:
      'The cheapest way to connect everything is a minimum spanning tree. Every pair of points is an edge, so the graph is dense with about n²/2 edges. Kruskal must sort all of them, while Prim grows one tree, keeping for each outside point its cheapest link to the tree; picking the minimum by a linear scan costs O(n) per step with no heap.',
    solutions: [
      {
        title: "Kruskal's algorithm",
        idea: 'Generate all n(n - 1)/2 edges, sort them by cost, and add each edge whose endpoints are in different union-find components until n - 1 edges are used. Correct, but sorting O(n²) edges costs O(n² log n) time and O(n²) memory.',
        code: `class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {
        int n = points.size();
        vector<array<int, 3>> edges;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++)
                edges.push_back({abs(points[i][0] - points[j][0]) + abs(points[i][1] - points[j][1]), i, j});
        sort(edges.begin(), edges.end());
        vector<int> parent(n);
        iota(parent.begin(), parent.end(), 0);
        function<int(int)> find = [&](int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); };
        int cost = 0, used = 0;
        for (auto& [w, a, b] : edges) {
            int ra = find(a), rb = find(b);
            if (ra == rb) continue;
            parent[ra] = rb;
            cost += w;
            if (++used == n - 1) break;
        }
        return cost;
    }
};`,
        time: 'O(n² log n)',
        space: 'O(n²)',
      },
      {
        title: "Prim's algorithm (dense)",
        idea: 'Keep dist[v], the cheapest edge from v to the tree so far. Repeatedly add the closest outside point, pay its dist, and update every other outside point with its distance to the new one. n rounds of O(n) work, with no edge list or heap.',
        code: `class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {
        int n = points.size(), cost = 0;
        vector<int> dist(n, INT_MAX);
        vector<bool> inTree(n, false);
        dist[0] = 0;
        for (int iter = 0; iter < n; iter++) {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!inTree[i] && (u == -1 || dist[i] < dist[u])) u = i;
            inTree[u] = true;
            cost += dist[u];
            for (int v = 0; v < n; v++) {
                if (inTree[v]) continue;
                int d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1]);
                dist[v] = min(dist[v], d);
            }
        }
        return cost;
    }
};`,
        time: 'O(n²)',
        space: 'O(n)',
      },
    ],
    technique: "Prim's MST with an array of cheapest links",
    techniqueDistractors: [
      "Dijkstra's shortest paths from point 0",
      'Greedy: link each point to its nearest neighbour',
      'Floyd-Warshall all-pairs distances',
    ],
    complexityDistractors: ['O(n² log n) time, O(n²) space', 'O(n log n) time, O(n) space', 'O(n³) time, O(n²) space'],
    keyLine: {
      line: 16,
      distractors: ['dist[v] = dist[u] + d;', 'dist[v] = min(dist[u], d);', 'dist[v] = max(dist[v], d);'],
      why: 'In an MST a point only pays for the single edge that attaches it to the tree, so dist[v] is the cheapest such edge, not a path length as in Dijkstra.',
    },
  },
  {
    id: 'swim-in-rising-water',
    num: 778,
    title: 'Swim in Rising Water',
    url: 'https://leetcode.com/problems/swim-in-rising-water/',
    difficulty: 'hard',
    pattern: 'advanced-graphs',
    blind75: false,
    summary:
      'In an n × n grid of distinct elevations, at time t you can swim between adjacent cells whose elevations are both at most t. Return the earliest time you can get from the top-left to the bottom-right. Example: [[0,2],[1,3]] → 3.',
    concept:
      'Minimax path: minimise the maximum value along a path, solved by Dijkstra where a path\'s cost is its highest cell instead of a sum.',
    intuition:
      'The time a route needs is the highest elevation on it, so we want the route whose highest cell is lowest. Dijkstra still works when "distance" is the max so far, because extending a path can never lower its maximum. Always expand the reachable cell with the lowest bottleneck; the first time the target is popped, its bottleneck is optimal.',
    solutions: [
      {
        title: 'Try every time with BFS',
        idea: 'For t = 0, 1, 2, …, flood-fill from the start through cells with elevation ≤ t and stop at the first t that reaches the target. Each check is O(n²) and there can be n² values of t, giving O(n⁴). Binary search on t would cut that to O(n² log n), and a heap gets the same bound in one pass.',
        code: `class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        for (int t = grid[0][0]; ; t++)
            if (canReach(grid, t)) return t;
    }

private:
    bool canReach(vector<vector<int>>& grid, int t) {
        int n = grid.size();
        vector<vector<bool>> seen(n, vector<bool>(n, false));
        queue<pair<int, int>> q;
        q.push({0, 0});
        seen[0][0] = true;
        static const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            if (r == n - 1 && c == n - 1) return true;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc] || grid[nr][nc] > t) continue;
                seen[nr][nc] = true;
                q.push({nr, nc});
            }
        }
        return false;
    }
};`,
        time: 'O(n⁴)',
        space: 'O(n²)',
      },
      {
        title: 'Dijkstra on the max elevation',
        idea: 'Push cells into a min-heap keyed by the highest elevation on the path to them. Pop the lowest, and push each unseen neighbour with max(current, neighbour\'s elevation). The key of the target when it is popped is the answer.',
        code: `class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = grid.size();
        vector<vector<bool>> seen(n, vector<bool>(n, false));
        priority_queue<array<int, 3>, vector<array<int, 3>>, greater<>> pq;
        pq.push({grid[0][0], 0, 0});
        seen[0][0] = true;
        static const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
        while (true) {
            auto [t, r, c] = pq.top();
            pq.pop();
            if (r == n - 1 && c == n - 1) return t;
            for (int d = 0; d < 4; d++) {
                int nr = r + dr[d], nc = c + dc[d];
                if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen[nr][nc]) continue;
                seen[nr][nc] = true;
                pq.push({max(t, grid[nr][nc]), nr, nc});
            }
        }
    }
};`,
        time: 'O(n² log n)',
        space: 'O(n²)',
      },
    ],
    technique: 'Dijkstra minimising the path maximum',
    techniqueDistractors: [
      'Plain BFS by number of moves',
      'DP moving only right and down',
      'DFS following the lowest neighbour',
    ],
    complexityDistractors: ['O(n⁴) time, O(n²) space', 'O(n²) time, O(1) space', 'O(n² log n) time, O(1) space'],
    keyLine: {
      line: 17,
      distractors: [
        'pq.push({t + grid[nr][nc], nr, nc});',
        'pq.push({grid[nr][nc], nr, nc});',
        'pq.push({min(t, grid[nr][nc]), nr, nc});',
      ],
      why: 'A route is passable once the water covers its highest cell, so the cost to reach a neighbour is the larger of the cost so far and that neighbour\'s elevation, not a sum.',
    },
  },
  {
    id: 'alien-dictionary',
    num: 269,
    title: 'Alien Dictionary',
    url: 'https://leetcode.com/problems/alien-dictionary/',
    difficulty: 'hard',
    pattern: 'advanced-graphs',
    blind75: true,
    summary:
      'Given a list of words sorted in an unknown alien alphabet, return any ordering of their letters consistent with that sort, or "" if the list is contradictory. Example: ["wrt","wrf","er","ett","rftt"] → "wertf".',
    concept:
      'Topological sort: each adjacent pair of words yields one "letter a comes before letter b" edge, and a valid alphabet is a topological order of that graph.',
    intuition:
      'Two neighbouring words only tell you something at their first differing position: that letter of the first word precedes that letter of the second. Collect those edges and topologically sort. A cycle means no order exists, and so does a word followed by its own proper prefix (like "abc" before "ab").',
    solutions: [
      {
        title: 'DFS topological sort',
        idea: 'Build the letter graph, then DFS from every letter with three states (unvisited, in progress, done). Reaching an in-progress letter means a cycle. Appending each letter after its descendants and reversing gives an order. It is already linear, but the recursive colouring is easy to get wrong; Kahn\'s algorithm detects cycles by simple counting.',
        code: `class Solution {
public:
    string alienOrder(vector<string>& words) {
        for (auto& w : words)
            for (char c : w) adj.try_emplace(c);
        for (size_t i = 0; i + 1 < words.size(); i++) {
            const string& a = words[i];
            const string& b = words[i + 1];
            size_t len = min(a.size(), b.size());
            size_t j = 0;
            while (j < len && a[j] == b[j]) j++;
            if (j == len) {
                if (a.size() > b.size()) return "";
                continue;
            }
            adj[a[j]].insert(b[j]);
        }
        for (auto& [c, next] : adj)
            if (!visit(c)) return "";
        reverse(order.begin(), order.end());
        return order;
    }

private:
    unordered_map<char, unordered_set<char>> adj;
    unordered_map<char, int> state;
    string order;

    bool visit(char c) {
        if (state[c] == 1) return false;
        if (state[c] == 2) return true;
        state[c] = 1;
        for (char next : adj[c])
            if (!visit(next)) return false;
        state[c] = 2;
        order += c;
        return true;
    }
};`,
        time: 'O(C)',
        space: 'O(1)',
      },
      {
        title: "Kahn's algorithm (BFS)",
        idea: 'Build the edges and in-degrees from adjacent word pairs, adding each distinct edge once. Start a queue with every letter of in-degree 0, and as each letter is output, decrement its successors\' in-degrees. If not every letter was output, there is a cycle. With at most 26 letters the graph itself is constant-sized; the cost is reading the C characters.',
        code: `class Solution {
public:
    string alienOrder(vector<string>& words) {
        unordered_map<char, unordered_set<char>> adj;
        unordered_map<char, int> indegree;
        for (auto& w : words)
            for (char c : w) indegree.try_emplace(c, 0);
        for (size_t i = 0; i + 1 < words.size(); i++) {
            const string& a = words[i];
            const string& b = words[i + 1];
            size_t len = min(a.size(), b.size());
            size_t j = 0;
            while (j < len && a[j] == b[j]) j++;
            if (j == len) {
                if (a.size() > b.size()) return "";
                continue;
            }
            if (adj[a[j]].insert(b[j]).second) indegree[b[j]]++;
        }
        queue<char> q;
        for (auto& [c, d] : indegree)
            if (d == 0) q.push(c);
        string order;
        while (!q.empty()) {
            char c = q.front();
            q.pop();
            order += c;
            for (char next : adj[c])
                if (--indegree[next] == 0) q.push(next);
        }
        return order.size() == indegree.size() ? order : "";
    }
};`,
        time: 'O(C)',
        space: 'O(1)',
      },
    ],
    technique: "Topological sort (Kahn's) of letter-order edges",
    techniqueDistractors: [
      'Sort letters by first appearance',
      'Union-find over letters in the same position',
      'Trie of the words read in pre-order',
    ],
    complexityDistractors: ['O(C log C) time, O(1) space', 'O(C²) time, O(C) space', 'O(C) time, O(C) space'],
    keyLine: {
      line: 17,
      distractors: [
        'if (adj[b[j]].insert(a[j]).second) indegree[a[j]]++;',
        'if (adj[a[j]].insert(b[j]).second) indegree[a[j]]++;',
        'if (adj[a[j]].insert(b[j]).second) indegree[b[j]]--;',
      ],
      why: 'The first differing letters say a[j] comes before b[j], so the edge runs a[j] → b[j] and b[j] gains an in-degree; counting it only when the edge is new keeps duplicates from blocking b[j] forever.',
    },
  },
  {
    id: 'cheapest-flights-within-k-stops',
    num: 787,
    title: 'Cheapest Flights Within K Stops',
    url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    difficulty: 'medium',
    pattern: 'advanced-graphs',
    blind75: false,
    summary:
      'Given priced one-way flights between n cities, return the cheapest price from src to dst using at most k intermediate stops, or -1 if there is no such route. Example: n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1 → 700.',
    concept:
      'Shortest path with a limit on the number of edges, which is exactly what k + 1 rounds of Bellman-Ford compute.',
    intuition:
      'Plain Dijkstra fails because a cheaper route with too many stops can block a pricier one that fits the limit. Bellman-Ford naturally counts edges: after round r, dist holds the cheapest price using at most r flights. Running k + 1 rounds, each relaxing from a copy of the previous round so a round never chains two flights, gives the answer directly.',
    solutions: [
      {
        title: 'DFS over routes',
        idea: 'Explore every route from src that uses at most k + 1 flights, pruning any route already costing at least the best found. Correct, but the number of routes grows like the out-degree to the power k. Tracking the best price per city per number of flights collapses the repeats.',
        code: `class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
        vector<vector<pair<int, int>>> adj(n);
        for (auto& f : flights) adj[f[0]].push_back({f[1], f[2]});
        int best = INT_MAX;
        dfs(adj, src, dst, k + 1, 0, best);
        return best == INT_MAX ? -1 : best;
    }

private:
    void dfs(vector<vector<pair<int, int>>>& adj, int u, int dst, int flightsLeft, int cost, int& best) {
        if (cost >= best) return;
        if (u == dst) {
            best = cost;
            return;
        }
        if (flightsLeft == 0) return;
        for (auto [v, w] : adj[u]) dfs(adj, v, dst, flightsLeft - 1, cost + w, best);
    }
};`,
        time: 'O(nᵏ⁺¹)',
        space: 'O(n + E)',
      },
      {
        title: 'Bellman-Ford, k + 1 rounds',
        idea: 'Run k + 1 rounds. In each, copy dist to next and relax every flight from dist into next, so a round adds at most one flight to any route. After the last round, dist[dst] is the cheapest price with at most k stops.',
        code: `class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
        vector<int> dist(n, INT_MAX);
        dist[src] = 0;
        for (int round = 0; round <= k; round++) {
            vector<int> next = dist;
            for (auto& f : flights) {
                int u = f[0], v = f[1], w = f[2];
                if (dist[u] != INT_MAX && dist[u] + w < next[v]) next[v] = dist[u] + w;
            }
            dist = next;
        }
        return dist[dst] == INT_MAX ? -1 : dist[dst];
    }
};`,
        time: 'O(k·E)',
        space: 'O(n)',
      },
    ],
    technique: 'Bellman-Ford limited to k + 1 rounds',
    techniqueDistractors: [
      "Plain Dijkstra on price only",
      'Floyd-Warshall all-pairs prices',
      'Topological order DP over cities',
    ],
    complexityDistractors: ['O(E log n) time, O(n) space', 'O(n³) time, O(n²) space', 'O(n·E) time, O(n) space'],
    keyLine: {
      line: 9,
      distractors: [
        'if (next[u] != INT_MAX && next[u] + w < next[v]) next[v] = next[u] + w;',
        'if (dist[u] != INT_MAX && dist[u] + w < dist[v]) next[v] = dist[u] + w;',
        'if (dist[u] != INT_MAX && dist[u] + w > next[v]) next[v] = dist[u] + w;',
      ],
      why: 'Relaxing from the previous round\'s dist means each round extends routes by exactly one flight; comparing against next keeps the best of several flights into v in the same round.',
    },
  },
];
