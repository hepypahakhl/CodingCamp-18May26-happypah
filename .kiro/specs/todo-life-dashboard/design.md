# Design Document

## Overview

The To-Do List Life Dashboard is a purely client-side, single-page web application. All logic runs in the browser using Vanilla JavaScript. There is no build step, no framework, and no network dependency at runtime. Persistence is handled entirely via the browser's `localStorage` API. The application is delivered as three files: `index.html`, `style.css`, and `app.js`.

---

## Architecture

### High-Level Structure

```
index.html          ← Markup skeleton, widget containers, references style.css and app.js
style.css           ← All visual styles including dark/light theme variables
app.js              ← All application logic, split into self-contained widget modules
```

### Module Organisation inside `app.js`

`app.js` is structured as a flat file of cohesive, named sections (no ES modules or bundlers needed):

```
app.js
├── Constants & Config
├── LocalStorage Helpers
├── Clock Module
├── Greeting Module
├── Focus Timer Module
├── To-Do List Module
├── Quick Links Module
├── Theme Module
└── Initialisation (DOMContentLoaded)
```

Each module exposes only the functions needed by the init block. Internal helpers stay locally scoped via `const`/function declarations inside the module section.

---

## Component Design

### 1. Clock Module

**Responsibility:** Update the time and date display every second.

```javascript
// Initialises a setInterval that calls render functions every 1000 ms
function initClock() { ... }

// Returns a formatted HH:MM:SS string from a Date object
function formatTime(date) { ... }

// Returns a formatted "Weekday, Month DD, YYYY" string from a Date object
function formatDate(date) { ... }
```

**DOM targets:** `#clock-time`, `#clock-date`

**Interval:** `setInterval(() => { renderTime(); renderDate(); }, 1000)` — fires immediately on init then every second.

---

### 2. Greeting Module

**Responsibility:** Show a time-appropriate greeting, optionally personalised with a stored name.

```javascript
// Returns 'morning' | 'afternoon' | 'evening' | 'night' for a given 0–23 hour integer
function getGreetingPeriod(hour) { ... }

// Returns the full greeting string, e.g. "Good morning, Alex"
function formatGreeting(period, name) { ... }

// Reads name from localStorage, updates greeting display
function renderGreeting() { ... }

// Saves name to localStorage, re-renders greeting
function saveName(name) { ... }

// Wires up name input submit handler
function initGreeting() { ... }
```

**DOM targets:** `#greeting-text`, `#name-input`, `#name-form`

**LocalStorage key:** `dashboard_name`

---

### 3. Focus Timer Module

**Responsibility:** 25-minute countdown with start/stop/reset and a completion notification.

**State (module-scoped variables):**
```javascript
let remainingSeconds = 25 * 60;  // 1500
let intervalId = null;           // null when stopped
let isRunning = false;
```

```javascript
// Returns a "MM:SS" string from a seconds integer
function formatTimerDisplay(seconds) { ... }

// Decrements remainingSeconds by 1, updates display, checks for 00:00
function tick() { ... }

// Starts the interval if not already running
function startTimer() { ... }

// Clears the interval, sets isRunning = false
function stopTimer() { ... }

// Stops timer, resets remainingSeconds to 1500, updates display
function resetTimer() { ... }

// Shows the notification element
function showNotification() { ... }

// Hides the notification element
function dismissNotification() { ... }

// Wires up start/stop/reset/dismiss controls
function initTimer() { ... }
```

**DOM targets:** `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset`, `#timer-notification`, `#timer-dismiss`

---

### 4. To-Do List Module

**Responsibility:** Add, edit, delete, and toggle tasks with duplicate prevention and localStorage persistence.

**Data model:**
```javascript
// Task object shape
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  text: string,      // trimmed task text
  completed: boolean
}
```

**State:**
```javascript
let tasks = [];  // in-memory array, source of truth
```

```javascript
// Normalises text for comparison: trim + lowercase
function normaliseText(text) { ... }

// Returns true if normalised text collides with any existing task (excluding optional skipId)
function isDuplicate(text, skipId) { ... }

// Persists tasks array to localStorage
function saveTasks() { ... }

// Loads tasks array from localStorage, falls back to []
function loadTasks() { ... }

// Renders the full task list to the DOM
function renderTasks() { ... }

// Adds a new task if valid and non-duplicate
function addTask(text) { ... }

// Enters edit mode for a task by id
function editTask(id) { ... }

// Saves edited task text if valid and non-duplicate
function saveEdit(id, newText) { ... }

// Removes a task by id
function deleteTask(id) { ... }

// Toggles the completed boolean for a task by id
function toggleComplete(id) { ... }

// Wires up add form submit handler
function initTodoList() { ... }
```

**DOM targets:** `#todo-input`, `#todo-form`, `#todo-list`, `#todo-error`

**LocalStorage key:** `dashboard_tasks`

---

### 5. Quick Links Module

**Responsibility:** Store and display labelled hyperlinks with add/delete and localStorage persistence.

**Data model:**
```javascript
// Link object shape
{
  id: string,
  label: string,   // trimmed display label
  url: string      // trimmed URL
}
```

**State:**
```javascript
let links = [];
```

```javascript
// Validates that both label and url are non-empty after trimming
function validateLink(label, url) { ... }

// Persists links array to localStorage
function saveLinks() { ... }

// Loads links array from localStorage, falls back to []
function loadLinks() { ... }

// Renders the link list to the DOM as <a> elements with target="_blank"
function renderLinks() { ... }

// Adds a new link if valid
function addLink(label, url) { ... }

// Removes a link by id
function deleteLink(id) { ... }

// Wires up add form submit handler
function initQuickLinks() { ... }
```

**DOM targets:** `#link-label-input`, `#link-url-input`, `#link-form`, `#links-list`, `#link-error`

**LocalStorage key:** `dashboard_links`

---

### 6. Theme Module

**Responsibility:** Toggle dark/light mode and persist the preference.

```javascript
// Applies theme by setting data-theme attribute on <html> element
function applyTheme(theme) { ... }

// Reads saved theme from localStorage (default: 'light'), applies it
function loadTheme() { ... }

// Toggles between 'light' and 'dark', saves to localStorage
function toggleTheme() { ... }

// Wires up toggle button click handler
function initTheme() { ... }
```

**DOM targets:** `#theme-toggle`

**LocalStorage key:** `dashboard_theme`

**Theme mechanism:** A `data-theme="dark"` attribute on the `<html>` element activates CSS custom property overrides defined in `style.css`.

---

## Interfaces and Data Flow

### LocalStorage Schema

| Key | Type | Shape |
|---|---|---|
| `dashboard_name` | `string` | Plain string, e.g. `"Alex"` |
| `dashboard_tasks` | `string` | JSON array of Task objects |
| `dashboard_links` | `string` | JSON array of Link objects |
| `dashboard_theme` | `string` | `"light"` or `"dark"` |

### Event Flow

```
DOMContentLoaded
  → loadTheme()          (apply saved/default theme before render)
  → initClock()          (start 1-second interval)
  → initGreeting()       (render greeting, wire name form)
  → initTimer()          (render 25:00, wire controls)
  → initTodoList()       (load + render tasks, wire form)
  → initQuickLinks()     (load + render links, wire form)
```

---

## Data Models

### Task

```javascript
{
  id: "1718000000000",        // string timestamp or UUID
  text: "Write design doc",   // trimmed, non-empty
  completed: false            // boolean
}
```

### Link

```javascript
{
  id: "1718000000001",
  label: "GitHub",
  url: "https://github.com"
}
```

---

## Error Handling

| Scenario | Handling |
|---|---|
| Empty task submission | Silently ignore (no error message needed) |
| Duplicate task (add) | Show `#todo-error` inline message, do not add |
| Duplicate task (edit) | Show inline error on the edit row, do not save |
| Empty link field on submit | Show `#link-error` inline message, do not add |
| Malformed JSON in localStorage | `try/catch` around `JSON.parse`, fall back to `[]` |
| Timer already running on start | Guard with `isRunning` flag, no-op |

---

## CSS Architecture

`style.css` uses CSS custom properties (variables) on `:root` for all colour tokens. The `[data-theme="dark"]` selector on `:root` overrides the colour variables:

```css
:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f5;
  --text-primary: #1a1a1a;
  --text-secondary: #555555;
  --accent: #4f46e5;
  --border: #dddddd;
  /* ... */
}

[data-theme="dark"] {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --text-primary: #e0e0e0;
  --text-secondary: #a0a0a0;
  --accent: #7c73e6;
  --border: #333355;
}
```

**Layout:** CSS Grid on the main dashboard container, with widget cards using consistent padding and border-radius. The layout is designed to show all six widgets without requiring a scroll on a standard 1080p viewport.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Time formatting always produces HH:MM:SS

*For any* Date object, `formatTime(date)` SHALL return a string that contains exactly two-digit hours, two-digit minutes, and two-digit seconds separated by colons, matching the pattern `^\d{2}:\d{2}:\d{2}$`.

**Validates: Requirements 1.1**

---

### Property 2: Date formatting always includes all four components

*For any* Date object, `formatDate(date)` SHALL return a string containing the day-of-week name, the month name, the numeric day, and the four-digit year.

**Validates: Requirements 1.3**

---

### Property 3: Greeting period covers all 24 hours exactly once

*For any* integer hour in the range [0, 23], `getGreetingPeriod(hour)` SHALL return exactly one of `'morning'`, `'afternoon'`, `'evening'`, or `'night'`, and the mapping SHALL respect the defined ranges:
- `[5, 11]` → `'morning'`
- `[12, 16]` → `'afternoon'`
- `[17, 20]` → `'evening'`
- `[21, 23]` and `[0, 4]` → `'night'`

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

---

### Property 4: Greeting includes saved name when present

*For any* greeting period and *for any* non-empty name string, `formatGreeting(period, name)` SHALL return a string that contains the name.

**Validates: Requirements 2.5**

---

### Property 5: Name persistence round-trip

*For any* non-empty name string, calling `saveName(name)` followed by reading `localStorage.getItem('dashboard_name')` SHALL return the same name string.

**Validates: Requirements 2.7, 2.8**

---

### Property 6: Timer display always matches MM:SS format

*For any* integer seconds value in the range [0, 1500], `formatTimerDisplay(seconds)` SHALL return a string matching the pattern `^\d{2}:\d{2}$`.

**Validates: Requirements 3.9**

---

### Property 7: Timer tick decrements remaining time by exactly one second

*For any* timer state with `remainingSeconds` > 0, calling `tick()` once SHALL result in `remainingSeconds` being exactly one less than before the call.

**Validates: Requirements 3.3**

---

### Property 8: Timer reset always restores 25:00 regardless of current state

*For any* timer state (running or stopped, any `remainingSeconds` value), calling `resetTimer()` SHALL set `remainingSeconds` to 1500, set `isRunning` to `false`, and update the display to `"25:00"`.

**Validates: Requirements 3.5, 3.1**

---

### Property 9: Adding a valid task increases the task list length by one

*For any* current task list and *for any* valid (non-empty, non-duplicate) task text string, calling `addTask(text)` SHALL result in the task list length being exactly one greater than before the call, and the new task SHALL appear in the list with the trimmed text.

**Validates: Requirements 4.2**

---

### Property 10: Duplicate task text is always rejected (add and edit)

*For any* existing task text `t`, *for any* string that is equal to `t` after trimming whitespace and converting to lowercase, attempting to add or save-edit that string SHALL be rejected — the task list SHALL remain unchanged and no new task with that normalised text SHALL appear.

**Validates: Requirements 4.3, 4.7**

---

### Property 11: Whitespace-only task submissions are always rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), calling `addTask(text)` SHALL not add a task, and the task list length SHALL remain unchanged.

**Validates: Requirements 4.4**

---

### Property 12: Task deletion removes exactly the target task

*For any* task list containing at least one task, calling `deleteTask(id)` with a valid task id SHALL remove that task, and all other tasks SHALL remain in the list with their text and completion state unchanged.

**Validates: Requirements 4.8**

---

### Property 13: Task completion toggle is an involution

*For any* task, calling `toggleComplete(id)` twice in succession SHALL leave the task's `completed` state identical to its state before either call.

**Validates: Requirements 4.9**

---

### Property 14: Completed task receives a visual distinction class

*For any* task where `completed === true`, the rendered DOM element for that task SHALL have the CSS class indicating completion (e.g. `task--completed`), and *for any* task where `completed === false` it SHALL NOT have that class.

**Validates: Requirements 4.10**

---

### Property 15: Task list persists to localStorage after every mutation

*For any* sequence of `addTask`, `deleteTask`, `toggleComplete`, or `saveEdit` calls, after each call `JSON.parse(localStorage.getItem('dashboard_tasks'))` SHALL equal the current in-memory `tasks` array.

**Validates: Requirements 4.11**

---

### Property 16: Task list localStorage round-trip preserves all data

*For any* array of Task objects (varied text and completion states), persisting it via `saveTasks()` and then reading it back via `loadTasks()` SHALL return an array equal in length and content to the original.

**Validates: Requirements 4.12**

---

### Property 17: Quick Links validation rejects when either field is empty

*For any* pair (label, url) where at least one value is empty or whitespace-only after trimming, `validateLink(label, url)` SHALL return false and `addLink(label, url)` SHALL not add a link.

**Validates: Requirements 5.2, 5.3**

---

### Property 18: Valid links are rendered with correct href and target

*For any* valid link with a non-empty label and url, after calling `addLink(label, url)` and `renderLinks()`, the DOM SHALL contain an `<a>` element whose `href` equals the url and whose `target` equals `"_blank"`.

**Validates: Requirements 5.4, 5.5**

---

### Property 19: Link deletion removes exactly the target link

*For any* link list containing at least one link, calling `deleteLink(id)` with a valid link id SHALL remove that link, and all other links SHALL remain in the list with their label and url unchanged.

**Validates: Requirements 5.6**

---

### Property 20: Link list localStorage round-trip preserves all data

*For any* array of Link objects (varied labels and URLs), persisting via `saveLinks()` and reading back via `loadLinks()` SHALL return an array equal in length and content to the original.

**Validates: Requirements 5.7, 5.8**

---

### Property 21: Theme toggle always switches to the opposite theme

*For any* current theme value (`'light'` or `'dark'`), calling `toggleTheme()` SHALL apply the opposite theme to the `<html>` element and persist that new value to `localStorage.getItem('dashboard_theme')`.

**Validates: Requirements 6.2, 6.3**

---

### Property 22: Theme load applies saved theme

*For any* theme value (`'light'` or `'dark'`) stored in `localStorage` under `dashboard_theme`, calling `loadTheme()` SHALL set `data-theme` on the `<html>` element to that value.

**Validates: Requirements 6.4**

---

## Components and Interfaces

### Widget Component Summary

Each widget is a self-contained logical unit inside `app.js` with a dedicated init function, internal state variables, and direct DOM references. There are no shared mutable state structures between widgets — each module owns its data and is the sole writer to its localStorage key.

| Component | Init Function | DOM Root | LocalStorage Key |
|---|---|---|---|
| Clock | `initClock()` | `#clock-widget` | — |
| Greeting | `initGreeting()` | `#greeting-widget` | `dashboard_name` |
| Focus Timer | `initTimer()` | `#timer-widget` | — |
| To-Do List | `initTodoList()` | `#todo-widget` | `dashboard_tasks` |
| Quick Links | `initQuickLinks()` | `#links-widget` | `dashboard_links` |
| Theme | `initTheme()` | `<html>` / `#theme-toggle` | `dashboard_theme` |

### Public Function Interfaces

```javascript
// Clock
formatTime(date: Date): string         // "HH:MM:SS"
formatDate(date: Date): string         // "Weekday, Month DD, YYYY"

// Greeting
getGreetingPeriod(hour: number): 'morning' | 'afternoon' | 'evening' | 'night'
formatGreeting(period: string, name: string): string
saveName(name: string): void

// Focus Timer
formatTimerDisplay(seconds: number): string   // "MM:SS"
startTimer(): void
stopTimer(): void
resetTimer(): void
showNotification(): void
dismissNotification(): void

// To-Do List
normaliseText(text: string): string           // trim + lowercase
isDuplicate(text: string, skipId?: string): boolean
addTask(text: string): void
editTask(id: string): void
saveEdit(id: string, newText: string): void
deleteTask(id: string): void
toggleComplete(id: string): void
saveTasks(): void
loadTasks(): Task[]

// Quick Links
validateLink(label: string, url: string): boolean
addLink(label: string, url: string): void
deleteLink(id: string): void
saveLinks(): void
loadLinks(): Link[]

// Theme
applyTheme(theme: 'light' | 'dark'): void
loadTheme(): void
toggleTheme(): void
```

---

## Testing Strategy

### Approach

The dashboard uses a dual testing approach:

- **Property-based tests** validate universal invariants across randomised input ranges (see Correctness Properties above). Each property should run with a minimum of 100 generated inputs.
- **Example-based unit tests** cover specific scenarios, DOM structure checks, edge cases, and timer wiring that cannot be expressed as universal properties.

### Test Coverage Targets

| Widget | Property Tests | Example Tests |
|---|---|---|
| Clock | Properties 1, 2 | 1.2 (interval fires), 1.4 (date updates) |
| Greeting | Properties 3, 4, 5 | 2.6 (input field exists), 2.8 (name loaded on start) |
| Focus Timer | Properties 6, 7, 8 | 3.1 (init 25:00), 3.2 (start counts), 3.4 (stop pauses), 3.7 (notification shown at 00:00) |
| To-Do List | Properties 9–16 | 4.1 (inputs exist), 4.5 (edit control per task) |
| Quick Links | Properties 17–20 | 5.1 (inputs exist) |
| Theme | Properties 21, 22 | 6.1 (toggle exists), 6.5 (default light) |
| Layout | — | 7.1 (all widgets in DOM) |

### Property Test Configuration

- Minimum **100 iterations** per property test
- Each property test references its design document property via tag: `Feature: todo-life-dashboard, Property N: <title>`
- Recommended library: [fast-check](https://fast-check.dev/) (JavaScript) for generating arbitrary strings, integers, Date objects, and boolean arrays

### LocalStorage Testing Notes

All localStorage-dependent functions should be tested against a mock/spy of `localStorage` (e.g. using `jest.spyOn` or a simple in-memory mock) so tests remain isolated and do not depend on a real browser environment.
