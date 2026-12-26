import { describe, expect, it } from "vitest";
import { bragItems, yearRange, type BragFilters } from "./brag";
import { newTodo } from "./newDay";
import type { Entry, Page } from "./types";

const ANY: BragFilters = { text: "", from: "", to: "", tagId: "" };

function page(date: string, entries: Entry[]): Page {
  const at = `${date}T08:00:00.000Z`;
  return { date, createdAt: at, updatedAt: at, entries, notes: "" };
}

function starred(text: string, createdAt: string, change: Partial<Entry> = {}): Entry {
  return { ...newTodo(text), starred: true, createdAt, ...change };
}

function texts(pages: Page[], filters: BragFilters): string[] {
  return bragItems(pages, filters).map((item) => item.entry.text);
}

describe("bragItems", () => {
  it("lists only starred to-dos, newest first", () => {
    const pages = [
      page("2026-03-01", [starred("Old win", "2026-03-01T09:00:00.000Z"), newTodo("Not starred")]),
      page("2026-06-01", [starred("New win", "2026-06-01T09:00:00.000Z")]),
    ];
    expect(texts(pages, ANY)).toEqual(["New win", "Old win"]);
  });

  it("shows a moved to-do once, on its newest page", () => {
    const createdAt = "2026-05-01T09:00:00.000Z";
    const pages = [
      page("2026-05-01", [starred("Ship it", createdAt, { movedTo: "2026-05-02" })]),
      page("2026-05-02", [starred("Ship it", createdAt)]),
    ];
    const items = bragItems(pages, ANY);
    expect(items.map((item) => item.page.date)).toEqual(["2026-05-02"]);
  });

  it("keeps only pages in the date range", () => {
    const pages = [
      page("2025-12-31", [starred("Last year", "2025-12-31T09:00:00.000Z")]),
      page("2026-01-01", [starred("First day", "2026-01-01T09:00:00.000Z")]),
      page("2026-12-31", [starred("Last day", "2026-12-31T09:00:00.000Z")]),
      page("2027-01-01", [starred("Next year", "2027-01-01T09:00:00.000Z")]),
    ];
    expect(texts(pages, { ...ANY, ...yearRange("2026-12-26") })).toEqual(["Last day", "First day"]);
    expect(texts(pages, { ...ANY, from: "2026-06-01" })).toEqual(["Next year", "Last day"]);
  });

  it("filters by text and tag", () => {
    const pages = [
      page("2026-04-01", [
        starred("Led the Billing migration", "2026-04-01T09:00:00.000Z", { tagIds: ["t1"] }),
        starred("Mentored a new hire", "2026-04-01T10:00:00.000Z"),
      ]),
    ];
    expect(texts(pages, { ...ANY, text: "billing" })).toEqual(["Led the Billing migration"]);
    expect(texts(pages, { ...ANY, tagId: "t1" })).toEqual(["Led the Billing migration"]);
    expect(texts(pages, { ...ANY, text: "mentored", tagId: "t1" })).toEqual([]);
  });
});
