// Plain logic (no Svelte, no files) for when a reminder rings. Tested in reminders.test.ts.
import type { Entry, EntryReminder, Reminder } from "./types";

/** The snooze of a new reminder. */
export const DEFAULT_SNOOZE_MINUTES = 10;

/** "2026-12-30" + "10:00" → that moment in local time, in ms. */
export function reminderTime(date: string, time: string): number {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes).getTime();
}

/**
 * True when a to-do on the page of `date` should ring now: it has a reminder that is not stopped,
 * it is unchecked and not moved, and its time has come. `nextAt` is its next nag or snooze time, if any.
 */
export function isDue(entry: Entry, date: string, now: number, nextAt?: number): boolean {
  const reminder = entry.reminder;
  if (!reminder || reminder.done || entry.checked || entry.movedTo) return false;
  return now >= (nextAt ?? reminderTime(date, reminder.time));
}

/** True when a reminder from the Reminders screen should ring now: not stopped, and its time has come. */
export function isReminderDue(reminder: Reminder, now: number, nextAt?: number): boolean {
  if (reminder.done) return false;
  return now >= (nextAt ?? reminderTime(reminder.date, reminder.time));
}

/** After a reminder rings: when it rings again (its nag), or never. */
export function nextRing(reminder: EntryReminder, now: number): number {
  return reminder.nagMinutes ? now + reminder.nagMinutes * 60_000 : Infinity;
}
