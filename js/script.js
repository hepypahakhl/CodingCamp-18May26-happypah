// =============================================================================
// Clock Module
// Requirements: 1.1, 1.2, 1.3, 1.4
// =============================================================================

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function formatTime(date) {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return h + ':' + m + ':' + s;
}

function formatDate(date) {
  const day = DAYS[date.getDay()];
  const month = MONTHS[date.getMonth()];
  const dateNum = date.getDate();
  const year = date.getFullYear();
  return day + ', ' + month + ' ' + dateNum + ', ' + year;
}

function renderClock() {
  const now = new Date();
  const timeEl = document.getElementById('clock-time');
  const dateEl = document.getElementById('clock-date');
  if (timeEl) timeEl.textContent = formatTime(now);
  if (dateEl) dateEl.textContent = formatDate(now);
}

function initClock() {
  renderClock();
  setInterval(renderClock, 1000);
}

// =============================================================================
// Focus Timer Module
// =============================================================================

let remainingSeconds = 1500; // 25 * 60
let intervalId = null;
let isRunning = false;

// Returns a "MM:SS" string from a seconds integer
function formatTimerDisplay(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

// Shows the notification element
function showNotification() {
  const notification = document.getElementById('timer-notification');
  if (notification) {
    notification.style.display = 'block';
  }
}

// Hides the notification element
function dismissNotification() {
  const notification = document.getElementById('timer-notification');
  if (notification) {
    notification.style.display = 'none';
  }
}

// Clears the interval, sets isRunning = false
function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
  isRunning = false;
}

// Decrements remainingSeconds by 1, updates display, checks for 00:00
function tick() {
  remainingSeconds -= 1;

  const display = document.getElementById('timer-display');
  if (display) {
    display.textContent = formatTimerDisplay(remainingSeconds);
  }

  if (remainingSeconds <= 0) {
    stopTimer();
    showNotification();
  }
}

// Starts the interval if not already running
function startTimer() {
  if (isRunning) return;
  isRunning = true;
  intervalId = setInterval(tick, 1000);
}

// Stops timer, resets remainingSeconds to 1500, updates display
function resetTimer() {
  stopTimer();
  remainingSeconds = 1500;

  const display = document.getElementById('timer-display');
  if (display) {
    display.textContent = formatTimerDisplay(remainingSeconds);
  }
}

// Wires up start/stop/reset/dismiss controls
function initTimer() {
  const display = document.getElementById('timer-display');
  if (display) {
    display.textContent = formatTimerDisplay(remainingSeconds);
  }

  const startBtn = document.getElementById('timer-start');
  if (startBtn) {
    startBtn.addEventListener('click', startTimer);
  }

  const stopBtn = document.getElementById('timer-stop');
  if (stopBtn) {
    stopBtn.addEventListener('click', stopTimer);
  }

  const resetBtn = document.getElementById('timer-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetTimer);
  }

  const dismissBtn = document.getElementById('timer-dismiss');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', dismissNotification);
  }
}

// =============================================================================
// THEME MODULE
// Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
// =============================================================================

/**
 * Applies a theme by setting the `data-theme` attribute on the `<html>` element.
 *
 * @param {'light'|'dark'} theme - The theme to apply
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Reads the saved theme from localStorage under the key `dashboard_theme`.
 * Falls back to `'light'` if no value is stored, then applies the theme.
 *
 * Satisfies Requirements 6.4 (apply saved theme on load) and 6.5 (default light).
 */
function loadTheme() {
  const savedTheme = localStorage.getItem('dashboard_theme') || 'light';
  applyTheme(savedTheme);
}

/**
 * Reads the current `data-theme` attribute from `<html>`, flips it to the
 * opposite value (`'light'` ↔ `'dark'`), applies the new theme, and persists
 * it to localStorage under `dashboard_theme`.
 *
 * Satisfies Requirements 6.2 (apply alternate theme immediately) and 6.3 (persist).
 */
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('dashboard_theme', next);
}

/**
 * Initialises the Theme Module:
 *  1. Calls `loadTheme()` to apply the saved (or default) theme.
 *  2. Wires the `#theme-toggle` button click handler to call `toggleTheme()`.
 *
 * Satisfies Requirement 6.1 (toggle control exists and works).
 */
function initTheme() {
  loadTheme();

  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleTheme);
  }
}

// =============================================================================
// Quick Links Module
// =============================================================================

let links = []; // in-memory array, source of truth

// Validates that both label and url are non-empty after trimming
function validateLink(label, url) {
  return label.trim().length > 0 && url.trim().length > 0;
}

// Persists links array to localStorage
function saveLinks() {
  localStorage.setItem('dashboard_links', JSON.stringify(links));
}

// Loads links array from localStorage, falls back to []
function loadLinks() {
  try {
    const stored = localStorage.getItem('dashboard_links');
    links = stored ? JSON.parse(stored) : [];
  } catch (e) {
    links = [];
  }
  return links;
}

// Renders the link list to the DOM as <a> elements with target="_blank"
function renderLinks() {
  const list = document.getElementById('links-list');
  if (!list) return;

  list.innerHTML = '';

  links.forEach(function (link) {
    const item = document.createElement('li');

    const anchor = document.createElement('a');
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.textContent = link.label;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('data-id', link.id);
    deleteBtn.addEventListener('click', function () {
      deleteLink(link.id);
    });

    item.appendChild(anchor);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });
}

// Adds a new link if valid
function addLink(label, url) {
  const errorEl = document.getElementById('link-error');

  if (!validateLink(label, url)) {
    if (errorEl) {
      errorEl.textContent = 'Both label and URL are required.';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
  }

  const newLink = {
    id: (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(),
    label: label.trim(),
    url: url.trim()
  };

  links.push(newLink);
  saveLinks();
  renderLinks();
}

// Removes a link by id
function deleteLink(id) {
  links = links.filter(function (link) {
    return link.id !== id;
  });
  saveLinks();
  renderLinks();
}

// Wires up add form submit handler
function initQuickLinks() {
  loadLinks();
  renderLinks();

  const form = document.getElementById('link-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const labelInput = document.getElementById('link-label-input');
      const urlInput = document.getElementById('link-url-input');
      const label = labelInput ? labelInput.value : '';
      const url = urlInput ? urlInput.value : '';

      addLink(label, url);

      if (validateLink(label, url)) {
        if (labelInput) labelInput.value = '';
        if (urlInput) urlInput.value = '';
      }
    });
  }
}

// =============================================================================
// GREETING MODULE
// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8
// =============================================================================

/**
 * Returns the greeting period for a given hour (0–23).
 *
 * Ranges:
 *   [5–11]       → 'morning'
 *   [12–16]      → 'afternoon'
 *   [17–20]      → 'evening'
 *   [0–4, 21–23] → 'night'
 *
 * @param {number} hour - Integer in the range [0, 23]
 * @returns {'morning'|'afternoon'|'evening'|'night'}
 */
function getGreetingPeriod(hour) {
  if (hour >= 5 && hour <= 11) return 'morning';
  if (hour >= 12 && hour <= 16) return 'afternoon';
  if (hour >= 17 && hour <= 20) return 'evening';
  return 'night'; // covers [0–4] and [21–23]
}

/**
 * Builds the full greeting string for a given period and optional name.
 *
 * @param {'morning'|'afternoon'|'evening'|'night'} period
 * @param {string} name - User's display name (may be empty)
 * @returns {string} e.g. "Good morning" or "Good morning, Alex"
 */
function formatGreeting(period, name) {
  const base = 'Good ' + period;
  const trimmedName = name ? name.trim() : '';
  return trimmedName ? base + ', ' + trimmedName : base;
}

/**
 * Reads the saved name from localStorage (if any) and updates the
 * #greeting-text element with the appropriate greeting.
 */
function renderGreeting() {
  const greetingEl = document.getElementById('greeting-text');
  if (!greetingEl) return;

  const savedName = localStorage.getItem('dashboard_name') || '';
  const hour = new Date().getHours();
  const period = getGreetingPeriod(hour);
  greetingEl.textContent = formatGreeting(period, savedName);
}

/**
 * Persists the provided name to localStorage and re-renders the greeting.
 *
 * @param {string} name - The name to save
 */
function saveName(name) {
  localStorage.setItem('dashboard_name', name);
  renderGreeting();
}

/**
 * Initialises the Greeting Widget:
 *  1. Populates #name-input with any previously saved name.
 *  2. Renders the current greeting.
 *  3. Wires the #name-form submit handler so that submitting the form
 *     saves the entered name and re-renders the greeting.
 */
function initGreeting() {
  const savedName = localStorage.getItem('dashboard_name') || '';

  const nameInput = document.getElementById('name-input');
  if (nameInput) {
    nameInput.value = savedName;
  }

  renderGreeting();

  const nameForm = document.getElementById('name-form');
  if (nameForm) {
    nameForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const input = document.getElementById('name-input');
      const name = input ? input.value.trim() : '';
      saveName(name);
    });
  }
}

// =============================================================================
// To-Do List Module
// Responsibility: Add, edit, delete, and toggle tasks with duplicate prevention
//                 and localStorage persistence.
// DOM targets: #todo-input, #todo-form, #todo-list, #todo-error
// LocalStorage key: dashboard_tasks
// Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12
// =============================================================================

/**
 * In-memory array of task objects.
 * Shape: { id: string, text: string, completed: boolean }
 */
let tasks = [];

/**
 * Normalises text for duplicate comparison: trims whitespace and lowercases.
 *
 * @param {string} text
 * @returns {string}
 */
function normaliseText(text) {
  return text.trim().toLowerCase();
}

/**
 * Returns true if any task in the `tasks` array has the same normalised text,
 * excluding the task with `skipId` (used when editing a task so it does not
 * collide with itself).
 *
 * @param {string} text - Raw text to check
 * @param {string} [skipId] - Task id to exclude from the check
 * @returns {boolean}
 */
function isDuplicate(text, skipId) {
  const normalised = normaliseText(text);
  return tasks.some(function (task) {
    if (skipId !== undefined && task.id === skipId) return false;
    return normaliseText(task.text) === normalised;
  });
}

/**
 * Persists the current `tasks` array to localStorage under the key
 * `dashboard_tasks`. Requirement 4.11.
 */
function saveTasks() {
  localStorage.setItem('dashboard_tasks', JSON.stringify(tasks));
}

/**
 * Loads the task array from localStorage, falling back to [] if nothing is
 * stored or the stored JSON is malformed. Requirement 4.12.
 *
 * @returns {Array} The loaded tasks array (also sets module-level `tasks`).
 */
function loadTasks() {
  try {
    const stored = localStorage.getItem('dashboard_tasks');
    tasks = stored ? JSON.parse(stored) : [];
  } catch (e) {
    tasks = [];
  }
  return tasks;
}

/**
 * Renders the full task list to the DOM.
 *
 * For each task:
 *  - Creates a list item with class `task--completed` when completed === true.
 *  - Provides an Edit button that switches the item into an inline edit field.
 *  - Provides a Delete button that calls deleteTask.
 *  - Provides a Complete toggle button that calls toggleComplete.
 *
 * Requirements: 4.5, 4.9, 4.10
 */
function renderTasks() {
  const list = document.getElementById('todo-list');
  if (!list) return;

  list.innerHTML = '';

  tasks.forEach(function (task) {
    const item = document.createElement('li');
    if (task.completed) {
      item.classList.add('task--completed');
    }
    item.setAttribute('data-id', task.id);

    // --- Task text span ---
    const textSpan = document.createElement('span');
    textSpan.className = 'task__text';
    textSpan.textContent = task.text;
    item.appendChild(textSpan);

    // --- Complete toggle button (Requirement 4.9) ---
    const completeBtn = document.createElement('button');
    completeBtn.className = 'task__btn task__btn--complete';
    completeBtn.textContent = task.completed ? 'Undo' : 'Complete';
    completeBtn.setAttribute('aria-label', task.completed ? 'Mark incomplete' : 'Mark complete');
    completeBtn.addEventListener('click', function () {
      toggleComplete(task.id);
    });
    item.appendChild(completeBtn);

    // --- Edit button (Requirement 4.5) ---
    const editBtn = document.createElement('button');
    editBtn.className = 'task__btn task__btn--edit';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.addEventListener('click', function () {
      editTask(task.id);
    });
    item.appendChild(editBtn);

    // --- Delete button (Requirement 4.8) ---
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task__btn task__btn--delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.addEventListener('click', function () {
      deleteTask(task.id);
    });
    item.appendChild(deleteBtn);

    list.appendChild(item);
  });
}

/**
 * Adds a new task after validation.
 *
 * - Rejects empty/whitespace-only text silently (Requirement 4.4).
 * - Rejects duplicates with an error message (Requirement 4.3).
 * - On success: creates a task object, appends it to `tasks`, calls
 *   saveTasks and renderTasks, and clears the input field (Requirement 4.2).
 *
 * @param {string} text - Raw text from the input field
 */
function addTask(text) {
  const errorEl = document.getElementById('todo-error');

  // Clear any previous error
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.style.display = 'none';
  }

  // Reject empty / whitespace-only (Requirement 4.4)
  if (text.trim().length === 0) {
    return;
  }

  // Reject duplicates (Requirement 4.3)
  if (isDuplicate(text)) {
    if (errorEl) {
      errorEl.textContent = 'A task with that name already exists.';
      errorEl.style.display = 'block';
    }
    return;
  }

  const newTask = {
    id: (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now().toString(),
    text: text.trim(),
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  // Clear the input field after a successful add
  const input = document.getElementById('todo-input');
  if (input) {
    input.value = '';
  }
}

/**
 * Switches a task list item into inline edit mode.
 *
 * Replaces the task text span and action buttons with an edit input field
 * and Save/Cancel buttons. Requirement 4.5.
 *
 * @param {string} id - The task id to edit
 */
function editTask(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) return;

  const list = document.getElementById('todo-list');
  if (!list) return;

  const item = list.querySelector('[data-id="' + id + '"]');
  if (!item) return;

  // Replace item contents with an inline edit UI
  item.innerHTML = '';

  // Inline edit input
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task__edit-input';
  editInput.value = task.text;
  editInput.setAttribute('aria-label', 'Edit task text');
  item.appendChild(editInput);

  // Inline error message for duplicates during editing (Requirement 4.7)
  const inlineError = document.createElement('span');
  inlineError.className = 'task__edit-error';
  inlineError.style.display = 'none';
  item.appendChild(inlineError);

  // Save button
  const saveBtn = document.createElement('button');
  saveBtn.className = 'task__btn task__btn--save';
  saveBtn.textContent = 'Save';
  saveBtn.setAttribute('aria-label', 'Save edit');
  saveBtn.addEventListener('click', function () {
    const newText = editInput.value;
    const errorMsg = validateEditText(newText, id);
    if (errorMsg) {
      inlineError.textContent = errorMsg;
      inlineError.style.display = 'inline';
      return;
    }
    saveEdit(id, newText);
  });
  item.appendChild(saveBtn);

  // Cancel button
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'task__btn task__btn--cancel';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.setAttribute('aria-label', 'Cancel edit');
  cancelBtn.addEventListener('click', function () {
    renderTasks(); // Re-render to discard changes
  });
  item.appendChild(cancelBtn);

  // Focus the edit input for immediate typing
  editInput.focus();
}

/**
 * Internal helper that validates text for an edit operation.
 * Returns an error message string if invalid, or empty string if valid.
 *
 * @param {string} text - The proposed new text
 * @param {string} skipId - The id of the task being edited (excluded from dupe check)
 * @returns {string} Error message or ''
 */
function validateEditText(text, skipId) {
  if (text.trim().length === 0) {
    return 'Task text cannot be empty.';
  }
  if (isDuplicate(text, skipId)) {
    return 'A task with that name already exists.';
  }
  return '';
}

/**
 * Saves the edited text for a task.
 *
 * Validates that the new text is non-empty (Requirement 4.6) and non-duplicate
 * (Requirement 4.7) before applying the update. On success calls saveTasks and
 * renderTasks.
 *
 * @param {string} id - The task id to update
 * @param {string} newText - The raw new text from the edit input
 */
function saveEdit(id, newText) {
  // Reject empty text
  if (newText.trim().length === 0) return;

  // Reject duplicates (excluding self)
  if (isDuplicate(newText, id)) return;

  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) return;

  task.text = newText.trim();
  saveTasks();
  renderTasks();
}

/**
 * Removes a task by id from the `tasks` array, then persists and re-renders.
 * Requirement 4.8.
 *
 * @param {string} id - The task id to remove
 */
function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  renderTasks();
}

/**
 * Toggles the `completed` boolean of a task by id, then persists and
 * re-renders. Calling this twice on the same task restores its original state
 * (involution property). Requirements 4.9, 4.10.
 *
 * @param {string} id - The task id to toggle
 */
function toggleComplete(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

/**
 * Initialises the To-Do List module:
 *  1. Loads tasks from localStorage via loadTasks().
 *  2. Renders the initial task list via renderTasks().
 *  3. Wires the #todo-form submit handler to call addTask().
 *
 * Requirements: 4.1, 4.2, 4.12
 */
function initTodoList() {
  loadTasks();
  renderTasks();

  const form = document.getElementById('todo-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = document.getElementById('todo-input');
      const text = input ? input.value : '';
      addTask(text);
    });
  }
}

// =============================================================================
// Initialisation
// =============================================================================
document.addEventListener('DOMContentLoaded', function () {
  loadTheme();
  initClock();
  initGreeting();
  initTimer();
  initTodoList();
  initQuickLinks();
  initTheme();
});
