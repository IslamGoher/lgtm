// The data saved in the vault. See the stage 3 data model.

/** vault.json */
export type VaultInfo = {
  version: number;
};

/** pages/YYYY/MM/YYYY-MM-DD.json — one page per day. */
export type Page = {
  date: string; // "2026-12-30", also the page id
  createdAt: string; // ISO date-time
  entries: Entry[]; // array order = the order on screen
  notes: string; // markdown
};

export type Entry = {
  id: string;
  kind: "todo" | "team";
  text: string;
  createdAt: string;
  tagIds: string[];
  // to-do only
  checked: boolean;
  checkedAt: string | null;
  priority: "high" | "medium" | "low" | null;
  starred: boolean;
  reminder: EntryReminder | null;
  fromRoutine: boolean; // made by the routine, so never copied to the next day
  movedTo: string | null; // "2026-12-31" when moved to a newer page; shown grey
  // team only
  teammateId: string | null;
};

/** Rings only while the entry is on today's page. */
export type EntryReminder = {
  time: string; // "10:00"
  nagMinutes: number | null; // ring again every N minutes until Stop; null = ring once
  snoozeMinutes: number;
  done: boolean; // Stop was pressed
};

/** reminders.json — reminders not tied to a to-do. Each rings on its own date and time. */
export type Reminder = EntryReminder & {
  id: string;
  text: string;
  date: string; // "2026-12-31"
};

/** tags.json — a list of tags. A removed tag is hidden from pickers but stays on old entries. */
export type Tag = {
  id: string;
  name: string;
  color: TagColor;
  removed: boolean;
};

export const TAG_COLORS = [
  "gray",
  "red",
  "orange",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
] as const;
export type TagColor = (typeof TAG_COLORS)[number];

/** routine.json — the one routine. On its days it creates the day's page. */
export type Routine = {
  days: number[]; // 0 = Sunday … 6 = Saturday
  copyUnchecked: boolean; // move unchecked hand-added to-dos from the last page
  todos: RoutineTodo[];
  notes: string; // markdown, e.g. headings to fill in
};

export type RoutineTodo = {
  id: string;
  text: string;
  priority: Entry["priority"];
  tagIds: string[];
  reminder?: EntryReminder | null; // copied to each day's page; missing in older routine.json files
};

/** Everything the app holds in memory for the open vault. */
export type VaultData = {
  path: string;
  pages: Record<string, Page>; // key = page date
  tags: Tag[];
  routine: Routine;
  reminders: Reminder[];
};
