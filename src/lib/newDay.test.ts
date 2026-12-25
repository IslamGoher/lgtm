import { describe, expect, it } from "vitest";
import { emptyRoutine, lastPageBefore, newTodo, routinePage, todosToMove } from "./newDay";
import type { Entry, Page, Routine } from "./types";

// 2026-12-28 is a Monday (weekday 1).
const MONDAY = "2026-12-28";
const DATES = { createdAt: "2026-12-20T08:00:00.000Z", updatedAt: "2026-12-20T08:00:00.000Z" };

function page(date: string, entries: Entry[]): Page {
  const at = `${date}T08:00:00.000Z`;
  return { date, createdAt: at, updatedAt: at, entries, notes: "" };
}

function routine(change: Partial<Routine>): Routine {
  return { ...emptyRoutine(), days: [1], ...change };
}

describe("routinePage", () => {
  it("returns null on a day the routine doesn't run", () => {
    const r = routine({
      days: [2],
      todos: [{ id: "r1", text: "Standup", priority: null, tagIds: [], ...DATES }],
    });
    expect(routinePage(MONDAY, r, undefined)).toBeNull();
  });

  it("returns null when there is nothing to put on the page", () => {
    expect(routinePage(MONDAY, routine({}), undefined)).toBeNull();
  });

  it("creates the page with the routine's to-dos and notes", () => {
    const r = routine({
      todos: [{ id: "r1", text: "Standup", priority: "high", tagIds: ["t1"], ...DATES }],
      notes: "## What went well\n",
    });
    const result = routinePage(MONDAY, r, undefined)!;

    expect(result.date).toBe(MONDAY);
    expect(result.notes).toBe("## What went well\n");
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0]).toMatchObject({
      text: "Standup",
      priority: "high",
      tagIds: ["t1"],
      fromRoutine: true,
      checked: false,
    });
  });

  it("moves only unchecked, hand-added, not-yet-moved to-dos, after the routine's to-dos", () => {
    const open = { ...newTodo("Review PR"), tagIds: ["t1"], starred: true };
    const done = { ...newTodo("Done"), checked: true };
    const fromRoutine = { ...newTodo("Old standup"), fromRoutine: true };
    const alreadyMoved = { ...newTodo("Moved before"), movedTo: "2026-12-26" };
    const last = page("2026-12-25", [open, done, fromRoutine, alreadyMoved]);
    const r = routine({
      todos: [{ id: "r1", text: "Standup", priority: null, tagIds: [], ...DATES }],
    });

    const result = routinePage(MONDAY, r, last)!;

    expect(result.entries.map((e) => e.text)).toEqual(["Standup", "Review PR"]);
    const copy = result.entries[1];
    expect(copy.id).not.toBe(open.id);
    expect(copy).toMatchObject({
      tagIds: ["t1"],
      starred: true,
      movedTo: null,
      fromRoutine: false,
    });
    expect(copy.tagIds).not.toBe(open.tagIds); // a copy, not the same array
  });

  it("does not move to-dos when copyUnchecked is off", () => {
    const last = page("2026-12-25", [newTodo("Review PR")]);
    expect(routinePage(MONDAY, routine({ copyUnchecked: false }), last)).toBeNull();
  });
});

describe("lastPageBefore", () => {
  it("returns the newest page before the date", () => {
    const pages = {
      "2026-12-20": page("2026-12-20", []),
      "2026-12-25": page("2026-12-25", []),
      [MONDAY]: page(MONDAY, []),
    };
    expect(lastPageBefore(pages, MONDAY)?.date).toBe("2026-12-25");
    expect(lastPageBefore(pages, "2026-12-01")).toBeUndefined();
  });
});

describe("todosToMove", () => {
  it("skips team entries", () => {
    const team = { ...newTodo("Note about Sara"), kind: "team" as const };
    expect(todosToMove(page("2026-12-25", [team]))).toEqual([]);
  });
});
