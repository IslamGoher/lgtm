// Plain logic (no Svelte, no files) for the Team → person view.
import type { BragFilters } from "./brag";
import { formatDate } from "./dates";
import { checklistLine } from "./search";
import type { Entry, Page } from "./types";

/** A team note and the page it is on. */
export type TeamNote = { page: Page; entry: Entry };

/** One teammate's notes in the date range that match the text and tag: newest page first, in page order. */
export function teamNotes(pages: Page[], teammateId: string, filters: BragFilters): TeamNote[] {
  const text = filters.text.trim().toLocaleLowerCase();

  const notes: TeamNote[] = [];
  for (const page of [...pages].sort((a, b) => b.date.localeCompare(a.date))) {
    if (filters.from && page.date < filters.from) continue;
    if (filters.to && page.date > filters.to) continue;
    for (const entry of page.entries) {
      if (entry.kind !== "team" || entry.teammateId !== teammateId) continue;
      if (!entry.text.toLocaleLowerCase().includes(text)) continue;
      if (filters.tagId && !entry.tagIds.includes(filters.tagId)) continue;
      notes.push({ page, entry });
    }
  }
  return notes;
}

/** The notes as Markdown, for a document: "- Asked for a raise review #review (Dec 25, 2026)". */
export function teamMarkdown(notes: TeamNote[], tagName: (id: string) => string | undefined) {
  return notes
    .map(({ page, entry }) => {
      const line = checklistLine(entry, tagName).replace(/^- \[.\] /, "- "); // no checkbox
      return `${line} (${formatDate(page.date)})`;
    })
    .join("\n");
}

/** A new document's title: "Team notes: Ahmed Ali 2026", the year of the From date (or To, or today). */
export function teamTitle(name: string, filters: BragFilters, today: string): string {
  const year = (filters.from || filters.to || today).slice(0, 4);
  return `Team notes: ${name} ${year}`;
}
