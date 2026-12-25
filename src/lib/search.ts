// Plain logic (no Svelte, no files) for the Search / History screen.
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
