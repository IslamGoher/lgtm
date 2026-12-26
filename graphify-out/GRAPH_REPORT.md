# Graph Report - lgtm  (2026-12-26)

## Corpus Check
- 71 files · ~33,357 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .icns 1, .ico 1)

## Summary
- 479 nodes · 1046 edges · 24 communities (16 shown, 8 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f3520e87`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- types.ts
- reminders.svelte.ts
- App.svelte
- routine.svelte.ts
- state.svelte.ts
- pages.svelte.ts
- tray.ts
- teammates.svelte.ts
- dependencies
- tauri.conf.json
- EntryRow.svelte
- compilerOptions
- Install and run lgtm
- lgtm plan
- Today.svelte
- default.json
- lgtm

## God Nodes (most connected - your core abstractions)
1. `touch()` - 30 edges
2. `savePage()` - 24 edges
3. `showError()` - 24 edges
4. `writeJson()` - 15 edges
5. `compilerOptions` - 15 edges
6. `@tauri-apps/api` - 13 edges
7. `M4: Find & share` - 13 edges
8. `saveDocument()` - 11 edges
9. `newTodo()` - 10 edges
10. `Entry` - 10 edges

## Surprising Connections (you probably didn't know these)
- `M2: Sync ✅` --references--> `git()`  [INFERRED]
  docs/PLAN.md → src/lib/sync.svelte.ts
- `M4: Find & share` --references--> `formatDate()`  [INFERRED]
  docs/PLAN.md → src/lib/dates.ts
- `M4: Find & share` --references--> `touch()`  [INFERRED]
  docs/PLAN.md → src/lib/dates.ts
- `M4: Find & share` --references--> `savePage()`  [INFERRED]
  docs/PLAN.md → src/lib/pages.svelte.ts
- `M4: Find & share` --references--> `resultsMarkdown()`  [INFERRED]
  docs/PLAN.md → src/lib/search.ts

## Import Cycles
- None detected.

## Communities (24 total, 8 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.04
Nodes (46): description, devDependencies, prettier, prettier-plugin-svelte, svelte, svelte-check, @sveltejs/vite-plugin-svelte, tailwindcss (+38 more)

### Community 1 - "types.ts"
Cohesion: 0.11
Nodes (39): M4: Find & share, @tauri-apps/plugin-dialog, @tauri-apps/plugin-fs, dateKey(), timeKey(), documentFileName(), documentText(), fileTitle() (+31 more)

### Community 2 - "reminders.svelte.ts"
Cohesion: 0.08
Nodes (36): DEFAULT_SNOOZE_MINUTES, isDue(), isReminderDue(), nextRing(), reminderTime(), addReminder(), checkReminders(), deleteReminder() (+28 more)

### Community 3 - "App.svelte"
Cohesion: 0.08
Nodes (21): BragItem, bragMarkdown(), formatDate(), formatPageDate(), formatShortDate(), checklistLine(), findLine(), PageResult (+13 more)

### Community 4 - "routine.svelte.ts"
Cohesion: 0.11
Nodes (27): vitest, BragFilters, bragItems(), ANY, starred(), texts(), yearRange(), todayKey() (+19 more)

### Community 5 - "state.svelte.ts"
Cohesion: 0.13
Nodes (19): defaultSettings, DeviceSettings, loadDeviceSettings(), saveDeviceSettings(), settingsPath(), Theme, ensureDir(), writeJson() (+11 more)

### Community 6 - "pages.svelte.ts"
Cohesion: 0.15
Nodes (28): M5: Team, touch(), addTeamNote(), addTodo(), deleteEntry(), deletePage(), editEntryText(), moveEntry() (+20 more)

### Community 7 - "tray.ts"
Cohesion: 0.13
Nodes (23): @tauri-apps/plugin-global-shortcut, @tauri-apps/plugin-process, waitForWrites(), app, ConflictError, finished(), git(), hasCommitsToPush() (+15 more)

### Community 8 - "teammates.svelte.ts"
Cohesion: 0.13
Nodes (13): svelte, @tauri-apps/api, activeTeammates(), cleanName(), createTeammate(), removeTeammate(), renameTeammate(), sameText() (+5 more)

### Community 9 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, bits-ui, @lucide/svelte, @tauri-apps/api, @tauri-apps/plugin-dialog, @tauri-apps/plugin-fs, @tauri-apps/plugin-global-shortcut, @tauri-apps/plugin-notification (+10 more)

### Community 10 - "tauri.conf.json"
Cohesion: 0.11
Nodes (17): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+9 more)

### Community 12 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowArbitraryExtensions, allowJs, checkJs, isolatedModules, lib, module, moduleResolution (+8 more)

### Community 13 - "Install and run lgtm"
Cohesion: 0.12
Nodes (14): 1. Requirements (all systems), 2. System packages, 3. Get the code and install packages, 4. Commands, 5. Linux notes (for features coming in later releases), Fedora, Install and run lgtm, macOS (+6 more)

### Community 15 - "lgtm plan"
Cohesion: 0.17
Nodes (11): 6.0 Setup ✅, Decisions, How we work, lgtm plan, M1: Daily pages ✅, M2: Sync ✅, M3: Don't forget ✅, Not now (+3 more)

### Community 17 - "Today.svelte"
Cohesion: 0.22
Nodes (6): newText, onAddKeydown(), onDragEnd(), onDrop(), row(), teamNotes

### Community 19 - "default.json"
Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

## Knowledge Gaps
- **145 isolated node(s):** `name`, `version`, `description`, `type`, `license` (+140 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 204 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@tauri-apps/api` connect `teammates.svelte.ts` to `package.json`, `types.ts`, `reminders.svelte.ts`, `routine.svelte.ts`, `state.svelte.ts`, `pages.svelte.ts`, `tray.ts`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Why does `M4: Find & share` connect `types.ts` to `App.svelte`, `state.svelte.ts`, `pages.svelte.ts`, `lgtm plan`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `showError()` (e.g. with `App.svelte` and `setupReminderButtons()`) actually correct?**
  _`showError()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `version`, `description` to the rest of the system?**
  _145 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04251700680272109 - nodes in this community are weakly interconnected._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10505050505050505 - nodes in this community are weakly interconnected._