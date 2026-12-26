// Date helpers. Page dates are local "YYYY-MM-DD" strings, e.g. "2026-12-30".

/** Today's page date, in local time. */
export function todayKey(): string {
  return dateKey(new Date());
}

export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** "2026-12-30" → "Wednesday, 30 December 2026" (in the system's language format). */
export function formatPageDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** The next full hour, e.g. 15:00 at 14:20 (tomorrow's 00:00 at 23:20). */
export function nextFullHour(): Date {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

/** A Date → "14:30", in local time. */
export function timeKey(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** "14:30" → "2:30 PM" or "14:30" (in the system's language format). */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(2026, 0, 1, hours, minutes).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "2026-12-30" → "December 2026" (in the system's language format). */
export function formatMonth(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

/** "2026-12-30" → "Dec 30, 2026" (in the system's language format). */
export function formatDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "2026-12-30" → "Wed, Dec 30" (in the system's language format). */
export function formatShortDate(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** Set `updatedAt` to now. Call it when a saved item changes. */
export function touch(item: { updatedAt: string }): void {
  item.updatedAt = new Date().toISOString();
}
