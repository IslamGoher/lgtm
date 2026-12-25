// Actions on pages and their entries. Each change updates memory first, then saves that page's file.
import { join } from "@tauri-apps/api/path";
import { todayKey } from "./dates";
import { ensureDir, writeJson } from "./files";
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

/** Save one page to pages/YYYY/MM/YYYY-MM-DD.json. */
async function savePage(page: Page): Promise<void> {
  if (!app.vault) return;
  try {
    const [year, month] = page.date.split("-");
    const dir = await join(app.vault.path, "pages", year, month);
    await ensureDir(dir);
    await writeJson(await join(dir, `${page.date}.json`), $state.snapshot(page));
  } catch (e) {
    showError(e);
  }
}
