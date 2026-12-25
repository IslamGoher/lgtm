// Reminders: on today's to-dos, and the ones on the Reminders screen (reminders.json).
// checkReminders runs every second: a due reminder shows a system notification and stays in the
// popup (top right) until Snooze, Stop, or checking the to-do.
// Both have Snooze and Stop buttons. The notification also has a third button (✓ on xfce) that
// opens lgtm: the plugin adds it as the click on the notification itself ("tap").
import { join } from "@tauri-apps/api/path";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { onAction, registerActionTypes, sendNotification } from "@tauri-apps/plugin-notification";
import { touch } from "./dates";
import { writeJson } from "./files";
import { savePage } from "./pages.svelte";
import { isDue, isReminderDue, nextRing } from "./reminders";
import { app, showError } from "./state.svelte";
import { showMainWindow } from "./tray";
import type { Entry, EntryReminder, Page, Reminder } from "./types";

/** Ids of the to-dos and reminders that are ringing now (shown in the popup). */
export const ringing = $state({ ids: [] as string[] });

// When each reminder rings next, after a nag or a snooze. Memory only: a restart forgets it.
const nextAt: Record<string, number> = {};

// The to-do or reminder of each notification shown, by notification id, for its buttons.
const notifiedIds: Record<number, string> = {};
let lastNotificationId = 0;

/** Add Snooze and Stop buttons to reminder notifications. Call once when the app starts. */
export async function setupReminderButtons(): Promise<void> {
  await registerActionTypes([
    {
      id: "reminder",
      actions: [
        { id: "snooze", title: "Snooze" },
        { id: "stop", title: "Stop" },
      ],
    },
  ]);
  // The buttons show only while this listener exists.
  await onAction((event) => {
    if (event.actionId === "tap") return openApp().catch(showError);
    const id = event.notification && notifiedIds[event.notification.id];
    const page = app.vault?.pages[app.today];
    const entry = page?.entries.find((e) => e.id === id);
    const reminder = app.vault?.reminders.find((r) => r.id === id);
    if (page && entry?.reminder) {
      if (event.actionId === "snooze") snooze(entry.id, entry.reminder);
      if (event.actionId === "stop") stop(page, entry);
    } else if (reminder) {
      if (event.actionId === "snooze") snooze(reminder.id, reminder);
      if (event.actionId === "stop") stopReminder(reminder);
    }
  });
}

/** Show lgtm in front. xfce keeps a window shown from a notification behind the others. */
async function openApp(): Promise<void> {
  await showMainWindow();
  await getCurrentWindow().setAlwaysOnTop(true);
  await getCurrentWindow().setAlwaysOnTop(false);
}

export function checkReminders(): void {
  if (!app.vault) return;
  const now = Date.now();
  const page = app.vault.pages[app.today];
  if (page) {
    for (const entry of page.entries) {
      if (isDue(entry, page.date, now, nextAt[entry.id]))
        ring(entry.id, entry.text, entry.reminder!, now);
    }
  }
  for (const reminder of app.vault.reminders) {
    if (isReminderDue(reminder, now, nextAt[reminder.id]))
      ring(reminder.id, reminder.text, reminder, now);
  }
}

function ring(id: string, text: string, reminder: EntryReminder, now: number): void {
  nextAt[id] = nextRing(reminder, now);
  if (!ringing.ids.includes(id)) ringing.ids.push(id);
  const notificationId = ++lastNotificationId;
  notifiedIds[notificationId] = id;
  try {
    sendNotification({
      id: notificationId,
      title: "Reminder",
      body: text,
      actionTypeId: "reminder",
    });
  } catch (e) {
    showError(e);
  }
}

/** The ringing to-dos that still ring: on today's page, unchecked, not stopped. */
export function ringingEntries(): Entry[] {
  const page = app.vault?.pages[app.today];
  if (!page) return [];
  return page.entries.filter(
    (entry) =>
      ringing.ids.includes(entry.id) && entry.reminder && !entry.reminder.done && !entry.checked,
  );
}

/** The ringing reminders from the Reminders screen that still ring (not stopped). */
export function ringingReminders(): Reminder[] {
  return app.vault?.reminders.filter((r) => ringing.ids.includes(r.id) && !r.done) ?? [];
}

/** Ring again after the reminder's snooze minutes. `id` is the to-do's or the reminder's id. */
export function snooze(id: string, reminder: EntryReminder): void {
  nextAt[id] = Date.now() + reminder.snoozeMinutes * 60_000;
  stopRinging(id);
}

/** Stop: no more rings for this to-do on this page. Saved, so a restart doesn't ring it again. */
export async function stop(page: Page, entry: Entry): Promise<void> {
  entry.reminder!.done = true;
  touch(entry);
  stopRinging(entry.id);
  await savePage(page);
}

/** Set, change, or remove (null) a to-do's reminder. It rings at its (new) time. */
export async function setReminder(
  page: Page,
  entry: Entry,
  reminder: EntryReminder | null,
): Promise<void> {
  entry.reminder = reminder;
  touch(entry);
  forget(entry.id);
  await savePage(page);
}

// The Reminders screen. Each change updates memory first, then saves reminders.json.

export async function addReminder(
  text: string,
  date: string,
  reminder: EntryReminder,
): Promise<void> {
  text = text.trim();
  if (!text || !date || !reminder.time || !app.vault) return;
  const now = new Date().toISOString();
  app.vault.reminders.push({
    id: crypto.randomUUID(),
    text,
    date,
    ...reminder,
    createdAt: now,
    updatedAt: now,
  });
  await saveReminders();
}

export async function editReminderText(reminder: Reminder, text: string): Promise<void> {
  text = text.trim();
  if (!text || text === reminder.text) return;
  reminder.text = text;
  touch(reminder);
  await saveReminders();
}

/** Change a reminder's date, time, nag, and snooze. It rings at its (new) time. */
export async function setReminderTime(
  reminder: Reminder,
  date: string,
  { time, nagMinutes, snoozeMinutes, done }: EntryReminder,
): Promise<void> {
  Object.assign(reminder, { date, time, nagMinutes, snoozeMinutes, done });
  touch(reminder);
  forget(reminder.id);
  await saveReminders();
}

/** Stop a ringing reminder: it is done. */
export async function stopReminder(reminder: Reminder): Promise<void> {
  reminder.done = true;
  touch(reminder);
  stopRinging(reminder.id);
  await saveReminders();
}

export async function deleteReminder(reminder: Reminder): Promise<void> {
  if (!app.vault) return;
  app.vault.reminders = app.vault.reminders.filter((r) => r.id !== reminder.id);
  forget(reminder.id);
  await saveReminders();
}

async function saveReminders(): Promise<void> {
  if (!app.vault) return;
  try {
    await writeJson(
      await join(app.vault.path, "reminders.json"),
      $state.snapshot(app.vault.reminders),
    );
  } catch (e) {
    showError(e);
  }
}

/** Forget a reminder's nag or snooze time and stop its ringing, e.g. after its time changed. */
function forget(id: string): void {
  delete nextAt[id];
  stopRinging(id);
}

function stopRinging(id: string): void {
  ringing.ids = ringing.ids.filter((ringingId) => ringingId !== id);
}
