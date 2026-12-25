<script lang="ts">
  // One note per ringing reminder (to-dos and the Reminders screen), at the top right,
  // until Snooze, Stop, or checking the to-do.
  import BellRing from "@lucide/svelte/icons/bell-ring";
  import { formatTime } from "../lib/dates";
  import {
    ringingEntries,
    ringingReminders,
    snooze,
    stop,
    stopReminder,
  } from "../lib/reminders.svelte";
  import { app } from "../lib/state.svelte";
  import type { EntryReminder } from "../lib/types";

  const entries = $derived(ringingEntries());
  const reminders = $derived(ringingReminders());
  const page = $derived(app.vault?.pages[app.today]);

  const button =
    "rounded border border-zinc-200 px-2 py-1 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
</script>

{#snippet card(id: string, text: string, reminder: EntryReminder, onStop: () => void)}
  <div
    class="flex w-80 items-start gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
  >
    <BellRing size={16} class="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
    <div class="min-w-0 flex-1">
      <p dir="auto" class="font-medium break-words">{text}</p>
      <p class="text-zinc-500 dark:text-zinc-400">{formatTime(reminder.time)}</p>
      <div class="mt-2 flex gap-2">
        <button class={button} onclick={() => snooze(id, reminder)}>
          Snooze {reminder.snoozeMinutes} min
        </button>
        <button class={button} onclick={onStop}>Stop</button>
      </div>
    </div>
  </div>
{/snippet}

{#each entries as entry (entry.id)}
  {@render card(entry.id, entry.text, entry.reminder!, () => page && stop(page, entry))}
{/each}
{#each reminders as reminder (reminder.id)}
  {@render card(reminder.id, reminder.text, reminder, () => stopReminder(reminder))}
{/each}
