// Plain logic (no Svelte, no files) for the Search / History screen.
import { formatDate, formatPageDate } from "./dates";
import type { Entry, Page } from "./types";

export type SearchFilters = {
  text: string;
  from: string; // "2026-12-01", or "" for no limit
  to: string;
  tagId: string; // "" for any tag
  newestFirst: boolean;
};

/** One page in the results: its to-dos that match, and the notes line that matches (if any). */
export type PageResult = {
  page: Page;
  todos: Entry[];
  notesLine: string | null;
};

/**
 * Pages in the date range, sorted by date. With no text and no tag (History), every page is a
 * result. Otherwise only pages with a matching to-do or notes line are.
 */
export function searchPages(pages: Page[], filters: SearchFilters): PageResult[] {
  const text = filters.text.trim().toLocaleLowerCase();
  const searching = text !== "" || filters.tagId !== "";

  const results: PageResult[] = [];
  for (const page of pages) {
    if (filters.from && page.date < filters.from) continue;
    if (filters.to && page.date > filters.to) continue;
    if (!searching) {
      results.push({ page, todos: [], notesLine: null });
      continue;
    }

    const todos = page.entries.filter(
      (entry) =>
        entry.kind === "todo" &&
        entry.text.toLocaleLowerCase().includes(text) &&
        (filters.tagId === "" || entry.tagIds.includes(filters.tagId)),
    );
    // Notes have no tags, so a tag filter only matches to-dos.
    const notesLine = text && !filters.tagId ? findLine(page.notes, text) : null;
    if (todos.length > 0 || notesLine) results.push({ page, todos, notesLine });
  }

  results.sort((a, b) => a.page.date.localeCompare(b.page.date));
  if (filters.newestFirst) results.reverse();
  return results;
}

/**
 * The first line of `notes` that contains `text` (already lower case), without its Markdown marks
 * at the start: "## ", "- ", "1. ", "> ", "- [ ] ".
 */
function findLine(notes: string, text: string): string | null {
  const line = notes.split("\n").find((l) => l.toLocaleLowerCase().includes(text));
  return line ? line.replace(/^\s*((?:[#>*+-]+|\d+\.)\s+)?(\[[ xX]\]\s*)?/, "").trim() : null;
}

/**
 * The results as Markdown, for a document. Each page: its date as a heading, its to-dos as a
 * checklist (the matching ones while searching, all of them in History), then the matching notes
 * line. Moved copies are skipped, so no to-do shows twice. Pages with nothing left are skipped.
 */
export function resultsMarkdown(
  results: PageResult[],
  searching: boolean,
  tagName: (id: string) => string | undefined,
): string {
  const blocks: string[] = [];
  for (const { page, todos, notesLine } of results) {
    const all = page.entries.filter((entry) => entry.kind === "todo");
    const entries = (searching ? todos : all).filter((entry) => !entry.movedTo);

    const parts: string[] = [];
    if (entries.length > 0)
      parts.push(entries.map((entry) => checklistLine(entry, tagName)).join("\n"));
    if (notesLine) parts.push(`Notes: ${notesLine}`);
    if (parts.length > 0) blocks.push([`## ${formatPageDate(page.date)}`, ...parts].join("\n\n"));
  }
  return blocks.join("\n\n");
}

/** "- [x] Review PR #review #Debt-Reschedule" (spaces in a tag name become "-"). */
export function checklistLine(entry: Entry, tagName: (id: string) => string | undefined): string {
  const tags = entry.tagIds
    .map(tagName)
    .filter((name) => name !== undefined)
    .map((name) => ` #${name.replace(/\s+/g, "-")}`);
  return `- [${entry.checked ? "x" : " "}] ${entry.text}${tags.join("")}`;
}

/** A new document's title: "Search: billing #review", "Dec 1, 2026 – Dec 26, 2026", or "All pages". */
export function resultsTitle(filters: SearchFilters, tagName: string | undefined): string {
  const words = [filters.text.trim(), tagName ? `#${tagName}` : ""].filter((word) => word !== "");
  if (words.length > 0) return `Search: ${words.join(" ")}`;
  if (filters.from && filters.to) return `${formatDate(filters.from)} – ${formatDate(filters.to)}`;
  if (filters.from) return `From ${formatDate(filters.from)}`;
  if (filters.to) return `Until ${formatDate(filters.to)}`;
  return "All pages";
}
