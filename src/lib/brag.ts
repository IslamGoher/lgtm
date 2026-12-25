// Plain logic (no Svelte, no files) for the Brag screen. Tested in brag.test.ts.
import { formatDate } from "./dates";
import { checklistLine } from "./search";
import type { Entry, Page } from "./types";

export type BragFilters = {
  text: string;
  from: string; // page date "2026-01-01", or "" for no limit
  to: string;
  tagId: string; // "" for any tag
};

/** A starred to-do and the page it is on. */
export type BragItem = { page: Page; entry: Entry };

/**
 * Starred to-dos in the date range that match the text and tag, newest first (by `createdAt`).
 * Skips the grey moved copies (`movedTo` set), so a moved to-do shows once: on its newest page.
 */
export function bragItems(pages: Page[], filters: BragFilters): BragItem[] {
  const text = filters.text.trim().toLocaleLowerCase();

  const items: BragItem[] = [];
  for (const page of pages) {
    if (filters.from && page.date < filters.from) continue;
    if (filters.to && page.date > filters.to) continue;
    for (const entry of page.entries) {
      if (entry.kind !== "todo" || !entry.starred || entry.movedTo) continue;
      if (!entry.text.toLocaleLowerCase().includes(text)) continue;
      if (filters.tagId && !entry.tagIds.includes(filters.tagId)) continue;
      items.push({ page, entry });
    }
  }

  return items.sort((a, b) => b.entry.createdAt.localeCompare(a.entry.createdAt));
}

/** The default Brag range: this year, from Jan 1 to Dec 31 of `today`'s year. */
export function yearRange(today: string): { from: string; to: string } {
  const year = today.slice(0, 4);
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

/** The Brag list as Markdown, for a document: "- [x] Shipped billing #review (Dec 25, 2026)". */
export function bragMarkdown(items: BragItem[], tagName: (id: string) => string | undefined) {
  return items
    .map(({ page, entry }) => `${checklistLine(entry, tagName)} (${formatDate(page.date)})`)
    .join("\n");
}

/** A new document's title: "Brag document 2026", the year of the From date (or To, or today). */
export function bragTitle(filters: BragFilters, today: string): string {
  const year = (filters.from || filters.to || today).slice(0, 4);
  return `Brag document ${year}`;
}
