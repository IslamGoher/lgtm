// Actions on pages and their entries. Each change updates memory first, then saves that page's file.
import { dirname, join } from "@tauri-apps/api/path";
import { todayKey } from "./dates";
import { ensureDir, removeFile, writeJson } from "./files";
import { app, showError } from "./state.svelte";
import type { Entry, Page } from "./types";

/** Add a to-do to today's page. Creates the page if it does not exist yet. */
export async function addTodo(text: string): Promise<void> {
  text = text.trim();
  if (!text || !app.vault) return;

  const date = todayKey();
  if (!app.vault.pages[date]) {
    app.vault.pages[date] = { date, createdAt: new Date().toISOString(), entries: [], notes: "" };
  }
  const page = app.vault.pages[date];
  page.entries.push(newTodo(text));
  await savePage(page);
}

export async function editEntryText(page: Page, entry: Entry, text: string): Promise<void> {
  text = text.trim();
  if (!text || text === entry.text) return;
  entry.text = text;
  await savePage(page);
}

export async function toggleEntry(page: Page, entry: Entry): Promise<void> {
  entry.checked = !entry.checked;
  entry.checkedAt = entry.checked ? new Date().toISOString() : null;
  await savePage(page);
}

export async function deleteEntry(page: Page, entry: Entry): Promise<void> {
  page.entries = page.entries.filter((e) => e.id !== entry.id);
  await savePage(page);
}

export async function setPriority(page: Page, entry: Entry, priority: Entry["priority"]) {
  entry.priority = priority;
  await savePage(page);
}

export async function toggleEntryTag(page: Page, entry: Entry, tagId: string): Promise<void> {
  entry.tagIds = entry.tagIds.includes(tagId)
    ? entry.tagIds.filter((id) => id !== tagId)
    : [...entry.tagIds, tagId];
  await savePage(page);
}

export async function toggleStar(page: Page, entry: Entry): Promise<void> {
  entry.starred = !entry.starred;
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

/** Delete a whole page: from memory and its file. */
export async function deletePage(page: Page): Promise<void> {
  if (!app.vault) return;
  delete app.vault.pages[page.date];
  try {
    await removeFile(await pageFilePath(page.date));
  } catch (e) {
    showError(e);
  }
}

function newTodo(text: string): Entry {
  return {
    id: crypto.randomUUID(),
    kind: "todo",
    text,
    createdAt: new Date().toISOString(),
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

/** pages/YYYY/MM/YYYY-MM-DD.json inside the vault. */
async function pageFilePath(date: string): Promise<string> {
  const [year, month] = date.split("-");
  return join(app.vault!.path, "pages", year, month, `${date}.json`);
}

/** Save one page to its file. Skips pages that were deleted (e.g. a late notes save). */
async function savePage(page: Page): Promise<void> {
  if (!app.vault?.pages[page.date]) return;
  try {
    const path = await pageFilePath(page.date);
    await ensureDir(await dirname(path));
    await writeJson(path, $state.snapshot(page));
  } catch (e) {
    showError(e);
  }
}
