# Graph Report - Train Vacancy  (2026-11-22)

## Corpus Check
- 10 files · ~35,284 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 65 nodes · 61 edges · 11 communities (7 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `24717eae`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Train Discovery & Routing
- Coach & Berth Visualizer
- package.json
- vercel.json
- server.py
- RailRadar Halts & Route API
- Coach & Bay Visualizer
- GEMINI.md
- ProxyHTTPRequestHandler
- permissions

## God Nodes (most connected - your core abstractions)
1. `ProxyHTTPRequestHandler` - 4 edges
2. `deploy` - 4 edges
3. `permissions` - 4 edges
4. `steps` - 4 edges
5. `scripts` - 3 edges
6. `run_server()` - 3 edges
7. `environment` - 3 edges
8. `concurrency` - 3 edges
9. `on` - 3 edges
10. `ThreadingHTTPServer` - 2 edges

## Surprising Connections (you probably didn't know these)
- `Train Picker UI & Autosuggest` --references--> `Indian Railways Train Catalog`  [EXTRACTED]
  index.html → train-list.txt

## Import Cycles
- None detected.

## Communities (11 total, 4 thin omitted)

### Community 0 - "Train Discovery & Routing"
Cohesion: 0.18
Nodes (11): environment, runs-on, steps, name, url, jobs, deploy, id (+3 more)

### Community 1 - "Coach & Berth Visualizer"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, name, on, push, workflow_dispatch, branches

### Community 2 - "package.json"
Cohesion: 0.25
Nodes (7): description, name, private, scripts, dev, start, version

### Community 3 - "vercel.json"
Cohesion: 0.40
Nodes (4): cleanUrls, headers, regions, version

### Community 5 - "RailRadar Halts & Route API"
Cohesion: 0.50
Nodes (4): Boarding Station Picker, RailRadar Halts & Route API, Train Picker UI & Autosuggest, Indian Railways Train Catalog

### Community 6 - "Coach & Bay Visualizer"
Cohesion: 0.67
Nodes (3): Coach & Bay Visualizer, Station & Berth Status Filters, IRCTC Online Charts API Client

### Community 10 - "permissions"
Cohesion: 0.50
Nodes (4): permissions, contents, id-token, pages

## Knowledge Gaps
- **4 isolated node(s):** `Boarding Station Picker`, `Indian Railways Train Catalog`, `Station & Berth Status Filters`, `IRCTC Online Charts API Client`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 40 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `Train Discovery & Routing` to `Coach & Berth Visualizer`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `Boarding Station Picker`, `Indian Railways Train Catalog`, `Station & Berth Status Filters` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._