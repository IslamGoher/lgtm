import { describe, expect, it } from "vitest";
import { newTodo } from "./newDay";
import { isDue, isReminderDue, nextRing, reminderTime } from "./reminders";
import type { Entry, EntryReminder, Reminder } from "./types";

const DATE = "2026-12-28";
const TEN = reminderTime(DATE, "10:00");
const MINUTE = 60_000;

function todo(reminder: Partial<EntryReminder>, change: Partial<Entry> = {}): Entry {
  const full = { time: "10:00", nagMinutes: null, snoozeMinutes: 60, done: false, ...reminder };
  return { ...newTodo("Call the bank"), reminder: full, ...change };
}

describe("isDue", () => {
  it("rings at its time and after, not before", () => {
    expect(isDue(todo({}), DATE, TEN - MINUTE)).toBe(false);
    expect(isDue(todo({}), DATE, TEN)).toBe(true);
    expect(isDue(todo({}), DATE, TEN + 90 * MINUTE)).toBe(true); // time passed while the app was closed
  });

  it("never rings when stopped, checked, moved, or without a reminder", () => {
    const now = TEN + MINUTE;
    expect(isDue(todo({ done: true }), DATE, now)).toBe(false);
    expect(isDue(todo({}, { checked: true }), DATE, now)).toBe(false);
    expect(isDue(todo({}, { movedTo: "2026-12-29" }), DATE, now)).toBe(false);
    expect(isDue(newTodo("No reminder"), DATE, now)).toBe(false);
  });

  it("waits for the next nag or snooze time", () => {
    const next = TEN + 10 * MINUTE;
    expect(isDue(todo({}), DATE, next - MINUTE, next)).toBe(false);
    expect(isDue(todo({}), DATE, next, next)).toBe(true);
  });
});

describe("isReminderDue", () => {
  const reminder: Reminder = {
    id: "r1",
    text: "Follow up",
    date: "2026-12-31",
    time: "10:00",
    nagMinutes: null,
    snoozeMinutes: 60,
    done: false,
    createdAt: "2026-12-20T08:00:00.000Z",
    updatedAt: "2026-12-20T08:00:00.000Z",
  };
  const due = reminderTime("2026-12-31", "10:00");

  it("rings on its own date and time, not before", () => {
    expect(isReminderDue(reminder, TEN)).toBe(false); // same time, an earlier day
    expect(isReminderDue(reminder, due)).toBe(true);
    expect(isReminderDue(reminder, due, due + 5 * MINUTE)).toBe(false); // snoozed
  });

  it("never rings when stopped", () => {
    expect(isReminderDue({ ...reminder, done: true }, due + MINUTE)).toBe(false);
  });
});

describe("nextRing", () => {
  it("rings again after the nag minutes", () => {
    expect(nextRing(todo({ nagMinutes: 15 }).reminder!, TEN)).toBe(TEN + 15 * MINUTE);
  });

  it("never rings again without a nag", () => {
    expect(nextRing(todo({}).reminder!, TEN)).toBe(Infinity);
  });
});
