# Implementation Plan: To-Do List Life Dashboard

## Overview

Build a single-page, client-side web application using pure HTML, CSS, and Vanilla JavaScript. The implementation is delivered as three files (`index.html`, `style.css`, `app.js`) with no build step or external dependencies. All widgets (clock, greeting, focus timer, to-do list, quick links, and theme toggle) are wired together in a single `DOMContentLoaded` initialisation block and persisted via `localStorage`.

## Tasks

- [x] 1. Set up project structure and HTML skeleton
  - Create `index.html` with semantic widget container elements and correct `id` attributes (`#clock-widget`, `#greeting-widget`, `#timer-widget`, `#todo-widget`, `#links-widget`, `#theme-toggle`)
  - Add `<link>` reference to `style.css` and `<script defer>` reference to `app.js`
  - Create empty `style.css` and `app.js` files to validate references load without errors
  - Set up testing framework: add `package.json` with `jest` (jsdom environment) and `fast-check` dev-dependencies; add `jest.config.js` pointing to a `tests/` directory
  - _Requirements: 7.1, 7.3_

- [~] 2. Implement Clock Module
  - [x] 2.1 Implement `formatTime(date)` and `formatDate(date)` helper functions and `initClock()` using `setInterval` at 1000 ms
    - Write `formatTime` returning `HH:MM:SS` using zero-padded values
    - Write `formatDate` returning `"Weekday, Month DD, YYYY"` using `toLocaleDateString` or manual formatting
    - Write `initClock` targeting `#clock-time` and `#clock-date`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  - [ ]* 2.2 Write property test for `formatTime` (Property 1)
    - **Property 1: Time formatting always produces HH:MM:SS**
    - **Validates: Requirements 1.1**
    - Use `fc.date()` to generate arbitrary Date objects; assert result matches `/^\d{2}:\d{2}:\d{2}$/`
  - [ ]* 2.3 Write property test for `formatDate` (Property 2)
    - **Property 2: Date formatting always includes all four components**
    - **Validates: Requirements 1.3**
    - Use `fc.date()` to generate arbitrary Date objects; assert result contains weekday name, month name, numeric day, and 4-digit year

- [~] 3. Implement Greeting Module
  - [x] 3.1 Implement `getGreetingPeriod(hour)`, `formatGreeting(period, name)`, `saveName(name)`, `renderGreeting()`, and `initGreeting()`
    - Map hour ranges: [5–11] → `'morning'`, [12–16] → `'afternoon'`, [17–20] → `'evening'`, [0–4, 21–23] → `'night'`
    - `formatGreeting` appends name when non-empty
    - `saveName` writes to `localStorage` key `dashboard_name` and calls `renderGreeting`
    - `initGreeting` reads saved name, renders greeting, wires `#name-form` submit
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_
  - [ ]* 3.2 Write property test for `getGreetingPeriod` (Property 3)
    - **Property 3: Greeting period covers all 24 hours exactly once**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**
    - Use `fc.integer({ min: 0, max: 23 })`; assert return is one of the four valid periods and maps to the correct range
  - [ ]* 3.3 Write property test for `formatGreeting` with name (Property 4)
    - **Property 4: Greeting includes saved name when present**
    - **Validates: Requirements 2.5**
    - Use `fc.constantFrom('morning','afternoon','evening','night')` and `fc.string({ minLength: 1 })`; assert result contains the name
  - [ ]* 3.4 Write property test for name persistence round-trip (Property 5)
    - **Property 5: Name persistence round-trip**
    - **Validates: Requirements 2.7, 2.8**
    - Use `fc.string({ minLength: 1 })`; call `saveName(name)`, then assert `localStorage.getItem('dashboard_name') === name` (use in-memory localStorage mock)

- [~] 4. Implement Focus Timer Module
  - [x] 4.1 Implement module-scoped state, `formatTimerDisplay(seconds)`, `tick()`, `startTimer()`, `stopTimer()`, `resetTimer()`, `showNotification()`, `dismissNotification()`, and `initTimer()`
    - Initialise `remainingSeconds = 1500`, `intervalId = null`, `isRunning = false`
    - `tick` decrements `remainingSeconds`, updates display, calls `showNotification` and `stopTimer` when reaching 0
    - Guard `startTimer` with `isRunning` flag
    - Target DOM IDs: `#timer-display`, `#timer-start`, `#timer-stop`, `#timer-reset`, `#timer-notification`, `#timer-dismiss`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_
  - [ ]* 4.2 Write property test for `formatTimerDisplay` (Property 6)
    - **Property 6: Timer display always matches MM:SS format**
    - **Validates: Requirements 3.9**
    - Use `fc.integer({ min: 0, max: 1500 })`; assert result matches `/^\d{2}:\d{2}$/`
  - [ ]* 4.3 Write property test for `tick` decrement (Property 7)
    - **Property 7: Timer tick decrements remaining time by exactly one second**
    - **Validates: Requirements 3.3**
    - Set `remainingSeconds` to an arbitrary value in [1, 1500], call `tick()` once, assert new value is previous − 1
  - [ ]* 4.4 Write property test for `resetTimer` (Property 8)
    - **Property 8: Timer reset always restores 25:00 regardless of current state**
    - **Validates: Requirements 3.5, 3.1**
    - Use `fc.integer({ min: 0, max: 1500 })` and `fc.boolean()` to set arbitrary state; call `resetTimer()`; assert `remainingSeconds === 1500`, `isRunning === false`, display is `"25:00"`

- [~] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [~] 6. Implement To-Do List Module
  - [x] 6.1 Implement `normaliseText`, `isDuplicate`, `loadTasks`, `saveTasks`, `renderTasks`, `addTask`, `editTask`, `saveEdit`, `deleteTask`, `toggleComplete`, and `initTodoList`
    - `normaliseText` trims and lowercases
    - `isDuplicate` checks against in-memory `tasks` array excluding optional `skipId`
    - `addTask` validates non-empty and non-duplicate before pushing; calls `saveTasks` and `renderTasks`
    - `renderTasks` renders each task with edit, delete, and complete controls; applies `task--completed` class when `completed === true`
    - `saveEdit` validates non-empty and non-duplicate (excluding self) before updating; calls `saveTasks` and `renderTasks`
    - `deleteTask` and `toggleComplete` mutate array, call `saveTasks` and `renderTasks`
    - `initTodoList` calls `loadTasks`, `renderTasks`, and wires `#todo-form` submit
    - Target DOM IDs: `#todo-input`, `#todo-form`, `#todo-list`, `#todo-error`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12_
  - [ ]* 6.2 Write property test for `addTask` length increase (Property 9)
    - **Property 9: Adding a valid task increases the task list length by one**
    - **Validates: Requirements 4.2**
    - Use `fc.string({ minLength: 1 })` filtered for non-whitespace-only and non-duplicate; assert list length increases by exactly 1 and trimmed text appears
  - [ ]* 6.3 Write property test for duplicate rejection (Property 10)
    - **Property 10: Duplicate task text is always rejected (add and edit)**
    - **Validates: Requirements 4.3, 4.7**
    - Add a task, then attempt to add/edit with same normalised text; assert list length unchanged
  - [ ]* 6.4 Write property test for whitespace-only rejection (Property 11)
    - **Property 11: Whitespace-only task submissions are always rejected**
    - **Validates: Requirements 4.4**
    - Use `fc.stringOf(fc.constantFrom(' ', '\t', '\n'), { minLength: 1 })`; call `addTask`; assert list length unchanged
  - [ ]* 6.5 Write property test for `deleteTask` (Property 12)
    - **Property 12: Task deletion removes exactly the target task**
    - **Validates: Requirements 4.8**
    - Pre-populate tasks, call `deleteTask(id)`, assert target gone and others preserved with original text and state
  - [ ]* 6.6 Write property test for `toggleComplete` involution (Property 13)
    - **Property 13: Task completion toggle is an involution**
    - **Validates: Requirements 4.9**
    - Toggle twice; assert `completed` equals original value
  - [ ]* 6.7 Write property test for completed class (Property 14)
    - **Property 14: Completed task receives a visual distinction class**
    - **Validates: Requirements 4.10**
    - After `renderTasks`, assert DOM element has `task--completed` iff `completed === true`
  - [ ]* 6.8 Write property test for `saveTasks` / `loadTasks` round-trip (Properties 15 & 16)
    - **Property 15: Task list persists to localStorage after every mutation**
    - **Property 16: Task list localStorage round-trip preserves all data**
    - **Validates: Requirements 4.11, 4.12**
    - Use `fc.array(fc.record({ id: fc.string(), text: fc.string({ minLength: 1 }), completed: fc.boolean() }))`; call `saveTasks()` then `loadTasks()`; assert equal length and content

- [~] 7. Implement Quick Links Module
  - [x] 7.1 Implement `validateLink`, `loadLinks`, `saveLinks`, `renderLinks`, `addLink`, `deleteLink`, and `initQuickLinks`
    - `validateLink` returns false when either field is empty/whitespace after trimming
    - `renderLinks` renders each link as `<a href="..." target="_blank">label</a>` with a delete button
    - `addLink` calls `validateLink`, shows `#link-error` on failure, else pushes link, calls `saveLinks` and `renderLinks`
    - `deleteLink` removes by id, calls `saveLinks` and `renderLinks`
    - `initQuickLinks` calls `loadLinks`, `renderLinks`, and wires `#link-form` submit
    - Target DOM IDs: `#link-label-input`, `#link-url-input`, `#link-form`, `#links-list`, `#link-error`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_
  - [ ]* 7.2 Write property test for empty-field rejection (Property 17)
    - **Property 17: Quick Links validation rejects when either field is empty**
    - **Validates: Requirements 5.2, 5.3**
    - Use `fc.oneof(fc.constant(''), fc.stringOf(fc.constantFrom(' ', '\t')))` for one field and valid string for the other; assert `validateLink` returns false and list unchanged
  - [ ]* 7.3 Write property test for valid link rendering (Property 18)
    - **Property 18: Valid links are rendered with correct href and target**
    - **Validates: Requirements 5.4, 5.5**
    - Use `fc.string({ minLength: 1 })` for both label and url; call `addLink` then `renderLinks`; assert `<a>` with matching `href` and `target="_blank"` exists in DOM
  - [ ]* 7.4 Write property test for `deleteLink` (Property 19)
    - **Property 19: Link deletion removes exactly the target link**
    - **Validates: Requirements 5.6**
    - Pre-populate links, call `deleteLink(id)`, assert target gone and others preserved
  - [ ]* 7.5 Write property test for `saveLinks` / `loadLinks` round-trip (Property 20)
    - **Property 20: Link list localStorage round-trip preserves all data**
    - **Validates: Requirements 5.7, 5.8**
    - Use `fc.array(fc.record({ id: fc.string(), label: fc.string({ minLength: 1 }), url: fc.string({ minLength: 1 }) }))`; call `saveLinks()` then `loadLinks()`; assert equal length and content

- [~] 8. Implement Theme Module
  - [x] 8.1 Implement `applyTheme`, `loadTheme`, `toggleTheme`, and `initTheme`
    - `applyTheme(theme)` sets `data-theme` attribute on `<html>` element
    - `loadTheme` reads `localStorage` key `dashboard_theme`, falls back to `'light'`, calls `applyTheme`
    - `toggleTheme` reads current attribute, flips to opposite, calls `applyTheme`, writes to `localStorage`
    - `initTheme` calls `loadTheme` and wires `#theme-toggle` click handler
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  - [ ]* 8.2 Write property test for `toggleTheme` (Property 21)
    - **Property 21: Theme toggle always switches to the opposite theme**
    - **Validates: Requirements 6.2, 6.3**
    - Use `fc.constantFrom('light', 'dark')` to set initial `data-theme`; call `toggleTheme()`; assert attribute and localStorage equal the opposite value
  - [ ]* 8.3 Write property test for `loadTheme` (Property 22)
    - **Property 22: Theme load applies saved theme**
    - **Validates: Requirements 6.4**
    - Use `fc.constantFrom('light', 'dark')` to set `localStorage.dashboard_theme`; call `loadTheme()`; assert `data-theme` matches stored value

- [~] 9. CSS Styling and Theme Variables
  - [x] 9.1 Write `style.css` with CSS custom properties for light mode on `:root` and dark-mode overrides on `[data-theme="dark"]`
    - Define tokens: `--bg-primary`, `--bg-secondary`, `--text-primary`, `--text-secondary`, `--accent`, `--border`
    - Implement CSS Grid layout on main dashboard container to show all six widgets simultaneously without scrolling on a standard 1080p viewport
    - Style all widget cards with consistent padding and `border-radius`
    - Apply `task--completed` class style (e.g. `text-decoration: line-through`)
    - _Requirements: 6.1, 6.2, 7.1, 4.10_

- [~] 10. Wire initialisation and integrate all modules
  - [x] 10.1 Add `DOMContentLoaded` handler in `app.js` that calls `loadTheme()`, `initClock()`, `initGreeting()`, `initTimer()`, `initTodoList()`, `initQuickLinks()`, and `initTheme()` in order
    - Verify each module initialises without console errors on page load
    - Verify localStorage round-trips work end-to-end in a real browser (open `index.html` directly)
    - _Requirements: 1.1–1.4, 2.1–2.8, 3.1–3.9, 4.1–4.12, 5.1–5.8, 6.1–6.5, 7.1–7.3_
  - [ ]* 10.2 Write integration tests for DOM structure and cross-widget defaults
    - Assert all six widget root elements exist in the DOM (Requirement 7.1)
    - Assert Focus Timer initialises displaying `"25:00"` (Requirement 3.1)
    - Assert default theme is `'light'` when no localStorage value (Requirement 6.5)
    - Assert name input field exists in Greeting widget (Requirement 2.6)
    - _Requirements: 7.1, 3.1, 6.5, 2.6_

- [~] 11. Final Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- The testing framework (Jest + jsdom + fast-check) is set up in task 1; all subsequent test sub-tasks depend on it
- All localStorage-dependent tests use an in-memory mock or `jest.spyOn(Storage.prototype, ...)` to stay browser-independent
- Property tests should run with a minimum of 100 iterations each (`fc.assert(..., { numRuns: 100 })`)
- The three delivery files (`index.html`, `style.css`, `app.js`) have no external runtime dependencies per Requirement 7.3

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "3.1", "4.1", "6.1", "7.1", "8.1", "9.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.2", "3.3", "3.4", "4.2", "4.3", "4.4", "6.2", "6.3", "6.4", "6.5", "6.6", "6.7", "6.8", "7.2", "7.3", "7.4", "7.5", "8.2", "8.3"] },
    { "id": 3, "tasks": ["10.1"] },
    { "id": 4, "tasks": ["10.2"] }
  ]
}
```
