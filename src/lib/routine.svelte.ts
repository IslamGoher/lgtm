// The routine: edit it, and let it create today's page. Saved in routine.json in the vault.
import { join } from "@tauri-apps/api/path";
import { todayKey, touch } from "./dates";
import { writeJson } from "./files";
import { lastPageBefore, routinePage, todosToMove } from "./newDay";
import { savePage } from "./pages.svelte";
import { app, showError } from "./state.svelte";
import type { Routine, RoutineTodo } from "./types";

/** Change the routine, then save it. Example: updateRoutine((r) => (r.copyUnchecked = false)) */
export async function updateRoutine(change: (routine: Routine) => void): Promise<void> {
  if (!app.vault) return;
  change(app.vault.routine);
  touch(app.vault.routine);
  try {
    await writeJson(await join(app.vault.path, "routine.json"), $state.snapshot(app.vault.routine));
  } catch (e) {
    showError(e);
  }
}

/** Change one routine to-do (and its `updatedAt`), then save the routine. */
export async function updateRoutineTodo(todo: RoutineTodo, change: () => void): Promise<void> {
  await updateRoutine(() => {
    change();
    touch(todo);
  });
}

let startedFor = ""; // "vault path|date" of the last start, so each day starts only once

/**
 * Runs when the app opens and every minute. On a new day it updates `app.today`, and on the
 * routine's days it creates today's page and moves unchecked to-dos from the last page.
 */
export async function startToday(): Promise<void> {
  app.today = todayKey();
  if (!app.vault) return;
  const key = `${app.vault.path}|${app.today}`;
  if (startedFor === key) return;
  startedFor = key;

  if (app.vault.pages[app.today]) return; // already made (by you or an earlier start)

  const lastPage = lastPageBefore(app.vault.pages, app.today);
  const toMove = app.vault.routine.copyUnchecked ? todosToMove(lastPage) : [];
  const page = routinePage(app.today, $state.snapshot(app.vault.routine), lastPage);
  if (!page) return;

  app.vault.pages[app.today] = page;
  await savePage(app.vault.pages[app.today]);

  // Grey out the originals on the last page: "moved to <today>".
  for (const entry of toMove) {
    entry.movedTo = app.today;
    touch(entry);
  }
  if (lastPage && toMove.length > 0) await savePage(lastPage);
}
