// Plain logic (no Svelte, no files) for making a new day's page. Tested in newDay.test.ts.
import type { Entry, Page, Routine } from "./types";

export function emptyRoutine(): Routine {
  const now = new Date().toISOString();
  return { days: [], copyUnchecked: true, todos: [], notes: "", createdAt: now, updatedAt: now };
}

export function newTodo(text: string): Entry {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    kind: "todo",
    text,
    createdAt: now,
    updatedAt: now,
    tagIds: [],
    checked: false,
    checkedAt: null,
    priority: null,
    starred: false,
    reminder: null,
    fromRoutine: false,
    movedTo: null,
    teammateId: null,
  };
}

/** A team note: text about a teammate (or nobody yet), with tags. No checkbox, star, or reminder. */
export function newTeamNote(text: string, teammateId: string | null): Entry {
  return { ...newTodo(text), kind: "team", teammateId };
}

/** "2026-12-30" → 0 (Sunday) … 6 (Saturday) */
export function weekday(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).getDay();
}

/** The newest page before `date`, if any. */
export function lastPageBefore(pages: Record<string, Page>, date: string): Page | undefined {
  const older = Object.keys(pages).filter((key) => key < date);
  if (older.length === 0) return undefined;
  return pages[older.sort().at(-1)!];
}

/** To-dos that move to the next page: unchecked, added by hand, and not moved already. */
export function todosToMove(page: Page | undefined): Entry[] {
  if (!page) return [];
  return page.entries.filter(
    (entry) => entry.kind === "todo" && !entry.checked && !entry.fromRoutine && !entry.movedTo,
  );
}

/**
 * The routine's page for `date`: the routine's to-dos first, then the to-dos moved from the last page.
 * Returns null when the routine doesn't run on that day, or has nothing to put on the page.
 * The caller marks the moved originals with `movedTo`.
 */
export function routinePage(
  date: string,
  routine: Routine,
  lastPage: Page | undefined,
): Page | null {
  if (!routine.days.includes(weekday(date))) return null;

  const routineTodos = routine.todos.map((todo) => ({
    ...newTodo(todo.text),
    priority: todo.priority,
    tagIds: [...todo.tagIds],
    reminder: todo.reminder ? { ...todo.reminder, done: false } : null,
    fromRoutine: true,
  }));
  const moved = routine.copyUnchecked ? todosToMove(lastPage).map(copyTodo) : [];

  const entries = [...routineTodos, ...moved];
  if (entries.length === 0 && !routine.notes) return null;
  const now = new Date().toISOString();
  return { date, createdAt: now, updatedAt: now, entries, notes: routine.notes };
}

/** The same to-do with a new id, ready for the new page. Its reminder rings again there. */
function copyTodo(entry: Entry): Entry {
  return {
    ...entry,
    id: crypto.randomUUID(),
    tagIds: [...entry.tagIds],
    reminder: entry.reminder && { ...entry.reminder, done: false },
    movedTo: null,
  };
}
