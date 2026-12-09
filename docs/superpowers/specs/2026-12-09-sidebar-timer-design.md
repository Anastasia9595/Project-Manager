# Sidebar timer

## Goal
A small timer card at the bottom of the sidebar (above the user menu) with two states, plus a dialog to start a timer. Shown on every page for roles that may see internal work (`canViewInternalWork`). Hidden when the sidebar is collapsed to icons.

## States
- **Active:** task title, customer, large clock `HH:MM:SS`, red "Stopp" button, line "Heute … · Woche …".
- **Idle:** grey card, "Kein Timer aktiv", faded clock `00:00:00`, hint text, orange "Timer starten" button, same totals line.

## Data
- New route `GET /api/tasks/mine` returns `fetchMyTasks` (dates serialised).
- The card fetches it once in the browser after page load (does not slow server rendering). Needed for the totals and the dialog.
- The timer store additionally keeps `{ title, customer }` of the running task, written by `start`, so the active card renders after a reload without a fetch.
- Totals: `getTimeSummary(entries, active, now)` from booked entries plus the running timer (re-introduce in `lib/tracked-tasks.ts`).

## Dialog "Timer starten"
- Project select, below it the open tasks of that project as radio list (exactly one), each with priority and tracked time.
- Preselect first project and first task. Start button disabled until a task is chosen.
- Start calls `start(taskId, { title, customer })` and closes the dialog. While a timer runs the idle card is not shown, so the dialog cannot open.
- Load error: message with retry. No open tasks: short empty state.

## Out of scope
Multiple tasks at once, notifications, a timer page.

## Tests
Unit tests: totals calculation, filtering tasks by project, dialog preselection. Texts in `de.ts` and `en.ts`.
