// Actions on pages and their entries. Each change updates memory first, then saves that page's file.
import { dirname, join } from "@tauri-apps/api/path";
import { ensureDir, removeFile, writeJson } from "./files";
import { touch } from "./dates";
import { newTeamNote, newTodo } from "./newDay";
import { app, showError } from "./state.svelte";
import type { Entry, Page } from "./types";

/** Add a to-do to today's page. Creates the page if it does not exist yet. */
export async function addTodo(text: string): Promise<void> {
  text = text.trim();
  if (!text || !app.vault) return;

  const date = app.today;
  if (!app.vault.pages[date]) {
    const now = new Date().toISOString();
    app.vault.pages[date] = { date, createdAt: now, updatedAt: now, entries: [], notes: "" };
  }
  const page = app.vault.pages[date];
  page.entries.push(newTodo(text));
  await savePage(page);
}

/** Add a team note to a page: today's (made if needed) or an old one that exists. */
export async function addTeamNote(
  date: string,
  text: string,
  teammateId: string | null,
): Promise<void> {
  text = text.trim();
  if (!text || !app.vault) return;

  if (!app.vault.pages[date] && date === app.today) {
    const now = new Date().toISOString();
    app.vault.pages[date] = { date, createdAt: now, updatedAt: now, entries: [], notes: "" };
  }
  const page = app.vault.pages[date];
  if (!page) return;
  page.entries.push(newTeamNote(text, teammateId));
  await savePage(page);
}

export async function setTeammate(page: Page, entry: Entry, teammateId: string | null) {
  entry.teammateId = teammateId;
  touch(entry);
  await savePage(page);
}

export async function editEntryText(page: Page, entry: Entry, text: string): Promise<void> {
  text = text.trim();
  if (!text || text === entry.text) return;
  entry.text = text;
  touch(entry);
  await savePage(page);
}

export async function toggleEntry(page: Page, entry: Entry): Promise<void> {
  entry.checked = !entry.checked;
  entry.checkedAt = entry.checked ? new Date().toISOString() : null;
  touch(entry);
  await savePage(page);
}

export async function deleteEntry(page: Page, entry: Entry): Promise<void> {
  page.entries = page.entries.filter((e) => e.id !== entry.id);
  await savePage(page);
}

export async function setPriority(page: Page, entry: Entry, priority: Entry["priority"]) {
  entry.priority = priority;
  touch(entry);
  await savePage(page);
}

export async function toggleEntryTag(page: Page, entry: Entry, tagId: string): Promise<void> {
  entry.tagIds = entry.tagIds.includes(tagId)
    ? entry.tagIds.filter((id) => id !== tagId)
    : [...entry.tagIds, tagId];
  touch(entry);
  await savePage(page);
}

export async function toggleStar(page: Page, entry: Entry): Promise<void> {
  entry.starred = !entry.starred;
  touch(entry);
  await savePage(page);
}

/** Drag-and-drop: move one entry to the place of another (before it when moving up, after it when moving down). */
export async function moveEntry(page: Page, movedId: string, targetId: string): Promise<void> {
  const from = page.entries.findIndex((e) => e.id === movedId);
  const to = page.entries.findIndex((e) => e.id === targetId);
  if (from === -1 || to === -1 || from === to) return;
  const [moved] = page.entries.splice(from, 1);
  page.entries.splice(to, 0, moved);
  await savePage(page);
}

export async function setNotes(page: Page, notes: string): Promise<void> {
  if (notes === page.notes) return;
  page.notes = notes;
  await savePage(page);
}

/** Delete a whole page: from memory and its file. To-dos that were moved to it become normal again. */
export async function deletePage(page: Page): Promise<void> {
  if (!app.vault) return;
  delete app.vault.pages[page.date];
  try {
    await removeFile(await pageFilePath(page.date));
  } catch (e) {
    showError(e);
  }

  for (const oldPage of Object.values(app.vault.pages)) {
    const moved = oldPage.entries.filter((entry) => entry.movedTo === page.date);
    if (moved.length === 0) continue;
    for (const entry of moved) {
      entry.movedTo = null;
      touch(entry);
    }
    await savePage(oldPage);
  }
}

/** pages/YYYY/MM/YYYY-MM-DD.json inside the vault. */
async function pageFilePath(date: string): Promise<string> {
  const [year, month] = date.split("-");
  return join(app.vault!.path, "pages", year, month, `${date}.json`);
}

/** Save one page to its file, and set its `updatedAt`. Skips pages that were deleted (e.g. a late notes save). */
export async function savePage(page: Page): Promise<void> {
  if (!app.vault?.pages[page.date]) return;
  touch(page);
  try {
    const path = await pageFilePath(page.date);
    await ensureDir(await dirname(path));
    await writeJson(path, $state.snapshot(page));
  } catch (e) {
    showError(e);
  }
}
