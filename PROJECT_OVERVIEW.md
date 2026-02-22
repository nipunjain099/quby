# Quby – Project Overview for Supervisor AI Agent

This document provides a detailed status of the **Quby** project so a supervisor AI agent can issue informed next instructions. It covers architecture, components, data flow, current state, and gaps.

---

## 1. Project identity

- **Name:** Quby  
- **Tagline / purpose:** AI-Powered QA Testing Platform  
- **Type:** Front-end only prototype (no backend, no build step, no API calls)  
- **Entry point:** Open any `.html` file in a browser (e.g. `index.html`, `hub.html`)

---

## 2. Architecture

### 2.1 High-level

- **Style:** Multi-page app (MPA). Each screen is a separate HTML file with inline CSS and inline/embedded JavaScript.
- **Stack:** HTML5, CSS3, vanilla JavaScript. External: Google Fonts (Inter), Font Awesome 6.4, Chart.js (only on `insights.html`).
- **State:** No framework. State is:
  - **Cross-page:** `localStorage`: `currentProjectId`, `currentProjectLabel`, `darkMode`, `sidebarCollapsed` (hub only), and per-project bug-repro defaults (e.g. `quby_repro_defaults_<projectId>`).
  - **In-page:** DOM and ad-hoc JS variables (e.g. test run steps, version list, form fields).
- **Navigation:** Full page loads via `<a href="...">`; project context is passed via query params (`?project=ai-safety`) or restored from `localStorage`.

### 2.2 File layout

| File | Role |
|------|------|
| `index.html` | **Create Test** – Test editor with test steps, variables, device/stress config, and a live “phone” emulator; run test flow with step-by-step log. |
| `hub.html` | **Hub** – Dashboard: project selector, search, notifications, quick actions, project cards with test counts and status. |
| `project.html` | **Project** – Single-project view: test list table, AI overview panel, cadence badge, search. |
| `create-project.html` | **Create Project** – Form: name, default device, cadence, variables (optional). |
| `insights.html` | **Insights** – Metrics (pass rate, runs, etc.), Chart.js charts, AI suggestions, health gauge. |
| `bug-repro.html` | **Repro Bug** – Landing: “Start new bug repro” CTA, project defaults (mailing list, device, ADK), recent repros list. |
| `bug-repro-flow.html` | **Repro Bug flow** – Multi-step wizard: paste bug report → missing data → generated script & run → result (reproduced / not). |
| `test.html` | **Test detail** – Single test view: tags, run history, schedule card, AI health panel. |

### 2.3 Shared shell (every page)

- **Sidebar (left):** Logo “Quby”, nav links (Hub, Project, Create Test, Create Project, Insights), divider, “Repro Bug” quick action, dark mode toggle at bottom.
- **Header:** Page title, project selector (dropdown) where relevant, avatar “NJ”.
- **Main content:** Page-specific (see Components below).

Sidebar/header markup and styles are **duplicated** in each file (no shared CSS/JS bundle). Design tokens (e.g. `--primary`, `--gray-*`) are redefined per file with minor variations (e.g. `index.html` uses a zinc/accent palette; others use a more standard gray/primary).

---

## 3. Components and features (by area)

### 3.1 Hub (`hub.html`)

- **Project selector:** Dropdown; selection persisted to `localStorage` and used across pages.
- **Search:** Input with shortcut hint; dropdown for results (tests, projects, devices) – UI only, no real search logic.
- **Notifications / Quick actions:** Icon buttons; dropdowns are present but not wired to real data.
- **Project cards:** Grid of projects (e.g. Login & Auth, AI Safety, Image Generation, Settings) with test counts, last run, link to project.
- **Collapsible sidebar:** Toggle; state in `localStorage` (`sidebarCollapsed`).

### 3.2 Create Test (`index.html`)

- **Project in header:** Reads `currentProjectId` / `currentProjectLabel` from `localStorage`; dropdown to switch project (navigates to hub or project).
- **Test editor (left column):**
  - **Test name / tags:** Title, tags (e.g. smoke, p0, ai), add-tag.
  - **Test steps:** Ordered list of steps (e.g. “Open app”, “Tap input”, “Enter text”, “Tap Generate”, “Verify safety message”); step number, label, value, menu; visual states: active, completed (used during “Run test”).
  - **Variables:** List of `{{var_N}}` + value; add/remove.
  - **Device:** Single select (emulator, real device, cloud farm, Pixel 7 Pro, etc.); badge “Emulator Ready” / “Device Connected” / “Cloud Device Available”.
  - **Stress test (expandable):** Sliders (e.g. CPU, memory, TPU); TPU section disabled when device has no TPU (e.g. certain emulators).
- **Version history:** Button opens modal with list (v1.0–v1.3); “Compare Versions” present but not implemented.
- **Run test:** Button (and Ctrl/Cmd+R) opens modal with:
  - **Phone preview:** Simulated device with status bar, “ImageStudio” app UI (prompt input, Generate, safety alert). Steps animate (focus input, type “harmful” prompt, Generate, block message).
  - **Log:** Skeleton then stream of log lines (emulator connect, steps 1–5, AI safety block, “TEST PASSED”).
- **Save:** Button and Ctrl/Cmd+S; toggles “Saved”/“Unsaved” badge only (no persistence to server).
- **Dark mode:** Toggle; class on `body`; not all pages persist it (index does not write `darkMode` to `localStorage`; hub and others do).

### 3.3 Project (`project.html`)

- **Project badge:** Shows current project name and meta (e.g. “12 tests • Cadence: Daily 2:00 AM”); dropdown to switch project or go to Hub.
- **Tests table:** Rows = test name (link to test detail), meta, active badge, last runs (passed/failed/skipped pills), actions (run, edit, etc.). Links to `index.html` or `test.html`; no real data source.
- **AI overview panel:** Stats and suggestion strip (placeholder content).

### 3.4 Create Project (`create-project.html`)

- **Form:** Project name, default device (grid of device options), cadence (e.g. Daily, Weekly, Custom with time/frequency), optional variables (name/value pairs).
- **Submit:** `handleSubmit` prevents default; no API or storage (no persistence).

### 3.5 Insights (`insights.html`)

- **Project selector:** Same pattern; URL `?project=...` and `localStorage` for current project.
- **Metrics row:** Cards (e.g. pass rate, total runs, failures, avg duration) with trend badges.
- **Charts:** Chart.js (e.g. line/bar) – data is placeholder.
- **AI section:** Health gauge, AI suggestion cards (text + “View” link).
- **Dark mode:** Persisted in `localStorage`; charts need container background override in dark mode.

### 3.6 Bug Repro (`bug-repro.html`)

- **Hero:** “Reproduce bugs with AI-generated scripts”; CTA “Start new bug repro” → `bug-repro-flow.html`.
- **Defaults form:** Mailing list, default device, ADK version; saved per project in `localStorage` (`quby_repro_defaults_<projectId>`).
- **Recent repros:** List (e.g. “Crash on harmful prompt”, “Login timeout”); links to “View” / “Re-run” – UI only.

### 3.7 Bug Repro flow (`bug-repro-flow.html`)

- **Steps:** 1) Paste bug report (textarea), 2) Missing data (if any), 3) Script & run (generated script block, run button), 4) Result (reproduced / not reproduced, “Add as test” card).
- **Step indicator:** Dots and lines; advance on “Next” / “Run”.
- **Script block:** Pre-filled sample script; no real code generation.
- **Result:** Banner and “Add as test” suggestion; no backend or test creation.

### 3.8 Test detail (`test.html`)

- **Breadcrumb:** Hub → Project → test name; project selector in header.
- **Tags:** Smoke, P0, AI (pill styling).
- **Run history:** List of run cards (passed/failed/running), date, device, duration; failure message on failed runs. Placeholder data.
- **Schedule card:** Cadence (e.g. Daily 2:00 AM), on/off toggle, “Edit schedule”.
- **AI health panel:** Score circle, bullet list (e.g. flakiness, coverage). Placeholder.

---

## 4. Data and state summary

- **No backend:** No `fetch`, no `/api/`, no server. All “data” is:
  - Hardcoded in HTML/JS (projects, test names, run history, version list, script block),
  - Or in `localStorage` (current project, dark mode, sidebar collapsed, bug-repro defaults).
- **Projects:** Fixed set used across pages: e.g. `login-auth`, `ai-safety`, `image-generation`, `settings` with labels and icons. Create Project does not add new projects to this set.
- **Tests:** No list is stored; project and test pages show static rows/links.
- **Runs:** No persistence; “Run test” on index is a scripted demo; test detail run history is static.

---

## 5. UI/UX and design

- **Design system:** Each page defines its own CSS variables (primary, gray scale, success/warning/danger, purple/pink/cyan). `index.html` uses a more refined zinc/indigo accent set and shadows; others are simpler.
- **Dark mode:** Implemented per page via `body.dark-mode` and overrides for sidebar, header, panels, inputs. Hub (and some others) persist `darkMode` in `localStorage`; index does not.
- **Responsiveness:** Media queries on several pages collapse sidebar to icon-only and sometimes hide table columns or stack grids; layout is generally desktop-first.
- **Accessibility:** No ARIA or keyboard navigation beyond basic form focus and a few shortcuts (e.g. Ctrl+R, Ctrl+S, Escape on index).

---

## 6. What works vs what is placeholder

- **Works:** Navigation between all pages; project selector and persistence of current project; dark mode (where persisted); sidebar collapse (hub); Create Test run flow (scripted animation and log); device/stress UI and “TPU available” logic; version history modal; bug-repro defaults save/load; step wizard in bug-repro-flow.
- **Placeholder / not implemented:** Any real API or database; saving/loading tests; real test runs or results; version compare; search returning real results; notifications; “Add as test” from repro; creating a project that appears in the project list; Chart.js data; run history and schedule toggles backed by data.

---

## 7. Suggested next instructions (for supervisor agent)

Possible next steps the supervisor can assign:

1. **Backend and data**
   - Add a minimal backend (e.g. Node/Express or serverless) and define APIs for: projects CRUD, tests CRUD, test runs (submit run, get history), bug-repro defaults (optional: repro scripts/results).
   - Replace hardcoded project list and test tables with data from API; wire Create Project and “Add as test” to that API.

2. **Front-end structure**
   - Extract shared layout (sidebar, header, project selector, dark mode) into a single included fragment or small set of JS/CSS files to avoid duplication and align design tokens.
   - Optionally introduce a minimal build step (e.g. Vite or plain JS bundler) for shared modules and assets.

3. **State and persistence**
   - Persist dark mode on `index.html` (and any other page that doesn’t yet).
   - Unify project list source (e.g. from API or one shared config) so hub, project selector, and create-project stay in sync.

4. **Create Test**
   - Persist test definition (name, steps, variables, device, stress) to backend or at least `localStorage`; load it when opening by test id (e.g. from project/test pages).
   - Wire “Save” to that persistence; optionally “Version history” to real versions and “Compare” to diff.

5. **Test execution**
   - Replace scripted “Run test” with a call to a test runner or agent service; show real logs and pass/fail; persist run result and display it on test detail and project/insights.

6. **Bug repro**
   - Connect “Generate script” to an AI or template service; “Run” to a real runner; “Add as test” to create a test via API and optionally notify mailing list.

7. **Insights**
   - Feed Chart.js and metric cards from run history API; optionally add filters (date range, project, branch).

8. **Polish**
   - Add ARIA and keyboard support for modals and main actions; ensure dark mode is consistent and persisted everywhere; add loading/error states for any new API calls.

---

## 8. File and line-size reference

| File | Approx. lines |
|------|----------------|
| index.html | ~2319 |
| hub.html | ~1938 |
| project.html | ~354 |
| create-project.html | ~295 |
| insights.html | ~386 |
| bug-repro.html | ~270 |
| bug-repro-flow.html | ~345 |
| test.html | ~319 |

Total: 8 HTML files, no separate JS/CSS files, no package.json or README in repo.

---

This overview is intended to give a supervisor AI agent enough context to assign concrete tasks (e.g. “Add API for projects and wire hub and project selector to it”, “Extract shared sidebar and header into a reusable component”, “Persist test definition on Save in index.html”) without re-exploring the codebase from scratch.
