# Requirements Document

## Introduction

The To-Do List Life Dashboard is a single-page, client-side web application built with pure HTML, CSS, and Vanilla JavaScript. It provides a unified productivity interface presenting a live clock, time-aware greeting, a 25-minute focus (Pomodoro-style) timer, a to-do list, a quick links section, and a dark/light mode toggle — all visible simultaneously on one page. All user data is persisted via the browser's LocalStorage API with no backend dependency.

## Glossary

- **Dashboard**: The single HTML page that renders all widgets simultaneously.
- **Clock Widget**: The section of the Dashboard displaying the current time and date.
- **Greeting Widget**: The section displaying a time-of-day greeting, optionally personalised with a user-configurable name.
- **Focus Timer**: The 25-minute countdown timer widget with start, stop, and reset controls.
- **To-Do List**: The task management widget supporting add, edit, delete, and complete operations.
- **Task**: A single to-do item stored in the To-Do List.
- **Quick Links**: The widget that stores and displays user-defined labelled hyperlinks.
- **Link**: A single entry in the Quick Links widget consisting of a display label and a URL.
- **Theme**: The visual colour scheme of the Dashboard, either "dark" or "light".
- **LocalStorage**: The browser-native key-value storage API used for client-side data persistence.
- **Visual Notification**: An on-screen UI element (e.g. banner, modal, or badge) displayed within the Dashboard to alert the user without requiring browser notification permissions.

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a user, I want to see the current time and date at a glance, so that I can stay oriented throughout my work session without switching tabs.

#### Acceptance Criteria

1. THE Clock Widget SHALL display the current time in hours, minutes, and seconds.
2. WHEN one second elapses, THE Clock Widget SHALL update the displayed time to reflect the new current time.
3. THE Clock Widget SHALL display the current date including the day of the week, the month, the day number, and the year.
4. WHEN the calendar date changes, THE Clock Widget SHALL update the displayed date to reflect the new current date.

---

### Requirement 2: Time-of-Day Greeting

**User Story:** As a user, I want to see a personalised greeting that reflects the time of day, so that the Dashboard feels welcoming and contextually aware.

#### Acceptance Criteria

1. WHEN the current local hour is between 05:00 (inclusive) and 11:59 (inclusive), THE Greeting Widget SHALL display a morning greeting.
2. WHEN the current local hour is between 12:00 (inclusive) and 16:59 (inclusive), THE Greeting Widget SHALL display an afternoon greeting.
3. WHEN the current local hour is between 17:00 (inclusive) and 20:59 (inclusive), THE Greeting Widget SHALL display an evening greeting.
4. WHEN the current local hour is between 21:00 (inclusive) and 04:59 (inclusive, wrapping midnight), THE Greeting Widget SHALL display a night greeting.
5. WHERE a user-configurable name has been saved, THE Greeting Widget SHALL append the saved name to the greeting text.
6. THE Greeting Widget SHALL provide an input field that allows the user to enter or change the display name.
7. WHEN the user submits a new name, THE Dashboard SHALL persist the name to LocalStorage.
8. WHEN the Dashboard loads, IF a name exists in LocalStorage, THEN THE Greeting Widget SHALL display the saved name without requiring re-entry.

---

### Requirement 3: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can time focused work sessions and be notified when the session ends.

#### Acceptance Criteria

1. THE Focus Timer SHALL initialise to a countdown value of 25 minutes and 00 seconds (25:00) on page load.
2. WHEN the user activates the start control, THE Focus Timer SHALL begin counting down in one-second intervals.
3. WHILE the Focus Timer is counting down, THE Focus Timer SHALL decrement the displayed time by one second every second.
4. WHEN the user activates the stop control, THE Focus Timer SHALL pause the countdown at the current remaining time.
5. WHEN the user activates the reset control, THE Focus Timer SHALL stop any active countdown and restore the displayed value to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus Timer SHALL stop the countdown automatically.
7. WHEN the countdown reaches 00:00, THE Dashboard SHALL display a Visual Notification informing the user that the focus session has ended.
8. WHILE a Visual Notification is displayed, THE Dashboard SHALL provide a control that allows the user to dismiss the Visual Notification.
9. THE Focus Timer SHALL display the remaining time in MM:SS format at all times.

---

### Requirement 4: To-Do List

**User Story:** As a user, I want to manage a list of tasks with add, edit, delete, and complete functionality, so that I can track my work items directly on the Dashboard.

#### Acceptance Criteria

1. THE To-Do List SHALL provide an input field and a submission control for adding new Tasks.
2. WHEN the user submits a new Task, THE To-Do List SHALL add the Task to the list and display it.
3. WHEN the user submits a new Task whose text, after trimming leading and trailing whitespace, is identical (case-insensitive) to an existing Task's text, THE To-Do List SHALL reject the duplicate Task and display an inline error message.
4. WHEN the user submits an empty or whitespace-only Task, THE To-Do List SHALL reject the submission without adding a Task.
5. THE To-Do List SHALL provide an edit control for each Task that allows the user to modify the Task's text.
6. WHEN the user saves an edited Task, THE To-Do List SHALL update the Task's displayed text.
7. WHEN the user saves an edited Task whose updated text, after trimming, is identical (case-insensitive) to another existing Task's text, THE To-Do List SHALL reject the edit and display an inline error message.
8. THE To-Do List SHALL provide a delete control for each Task that removes the Task from the list.
9. THE To-Do List SHALL provide a complete control for each Task that toggles the Task's completion state.
10. WHEN a Task is marked as complete, THE To-Do List SHALL visually distinguish the completed Task from incomplete Tasks (e.g. strikethrough text).
11. WHEN the To-Do List changes (add, edit, delete, or completion toggle), THE Dashboard SHALL persist the current Task list to LocalStorage.
12. WHEN the Dashboard loads, THE To-Do List SHALL restore all Tasks from LocalStorage, preserving each Task's text and completion state.

---

### Requirement 5: Quick Links

**User Story:** As a user, I want to save and access labelled hyperlinks on the Dashboard, so that I can quickly navigate to frequently visited URLs without leaving the page.

#### Acceptance Criteria

1. THE Quick Links widget SHALL provide input fields for a display label and a URL, and a submission control for adding a new Link.
2. WHEN the user submits a new Link, THE Quick Links widget SHALL validate that both the label and the URL fields are non-empty.
3. IF the label field or the URL field is empty when the user submits, THEN THE Quick Links widget SHALL reject the submission and display an inline error message.
4. WHEN a valid Link is submitted, THE Quick Links widget SHALL add the Link to the list and display it as a clickable hyperlink showing the display label.
5. WHEN the user activates a Link, THE Dashboard SHALL open the Link's URL in a new browser tab.
6. THE Quick Links widget SHALL provide a delete control for each Link that removes the Link from the list.
7. WHEN the Quick Links list changes (add or delete), THE Dashboard SHALL persist the current Link list to LocalStorage.
8. WHEN the Dashboard loads, THE Quick Links widget SHALL restore all Links from LocalStorage, preserving each Link's label and URL.

---

### Requirement 6: Dark/Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light colour schemes, so that I can adapt the Dashboard to my environment or personal preference.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control that switches the Theme between "dark" and "light".
2. WHEN the user activates the toggle control, THE Dashboard SHALL apply the alternate Theme to all visible widgets immediately.
3. WHEN the user activates the toggle control, THE Dashboard SHALL persist the selected Theme value to LocalStorage.
4. WHEN the Dashboard loads, IF a Theme value exists in LocalStorage, THEN THE Dashboard SHALL apply the saved Theme without requiring the user to re-select it.
5. WHEN the Dashboard loads and no Theme value exists in LocalStorage, THE Dashboard SHALL apply the "light" Theme as the default.

---

### Requirement 7: Single-Page Layout

**User Story:** As a user, I want all widgets to be visible simultaneously on one page, so that I can access every feature without scrolling between sections or navigating away.

#### Acceptance Criteria

1. THE Dashboard SHALL render the Clock Widget, Greeting Widget, Focus Timer, To-Do List, Quick Links widget, and Theme toggle control within a single HTML document.
2. THE Dashboard SHALL NOT require navigation to a separate page or view to access any widget.
3. THE Dashboard SHALL be implemented using a single HTML file, a single CSS file, and a single JavaScript file with no external runtime dependencies or backend services.
