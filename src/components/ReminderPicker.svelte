<script lang="ts">
  // The bell on a to-do: set its reminder time, nag, and snooze. Shows the time when set.
  // With `date` (the Reminders screen) it also sets the date, and has no Remove.
  import Bell from "@lucide/svelte/icons/bell";
  import { Popover } from "bits-ui";
  import { formatShortDate, formatTime, nextFullHour, timeKey } from "../lib/dates";
  import { DEFAULT_SNOOZE_MINUTES } from "../lib/reminders";
  import type { EntryReminder } from "../lib/types";

  type Props = {
    value: EntryReminder | null;
    date?: string;
    onChange: (reminder: EntryReminder | null, date: string) => void;
  };
  let { value, date, onChange }: Props = $props();

  let open = $state(false);
  let newDate = $state("");
  let time = $state("");
  let nagMinutes = $state<number | null>(null);
  let snoozeMinutes = $state<number | null>(DEFAULT_SNOOZE_MINUTES);

  // Fill the form each time it opens: the saved reminder, or the next full hour.
  function onOpenChange(isOpen: boolean) {
    if (!isOpen) return;
    newDate = date ?? "";
    time = value?.time ?? timeKey(nextFullHour());
    nagMinutes = value?.nagMinutes ?? null;
    snoozeMinutes = value?.snoozeMinutes ?? DEFAULT_SNOOZE_MINUTES;
  }

  function save() {
    if (!time || (date !== undefined && !newDate)) return;
    onChange(
      {
        time,
        nagMinutes: nagMinutes && nagMinutes > 0 ? nagMinutes : null,
        snoozeMinutes: snoozeMinutes && snoozeMinutes > 0 ? snoozeMinutes : DEFAULT_SNOOZE_MINUTES,
        done: false,
      },
      newDate,
    );
    open = false;
  }

  function remove() {
    onChange(null, newDate);
    open = false;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault(); // else the Enter reaches the bell button and opens the picker again
    save();
  }
</script>

<Popover.Root bind:open {onOpenChange}>
  <Popover.Trigger
    class={[
      "flex shrink-0 items-center gap-1 text-xs hover:text-zinc-700 dark:hover:text-zinc-200",
      value && !value.done && "text-blue-600 dark:text-blue-400",
      value?.done && "text-zinc-400 dark:text-zinc-500",
      !value && "text-zinc-400 opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100",
    ]}
    title={value ? (value.done ? "Reminder stopped" : "Reminder") : "Add a reminder"}
  >
    <Bell size={15} />
    {#if date}{formatShortDate(date)} ·{/if}
    {#if value}{formatTime(value.time)}{/if}
  </Popover.Trigger>

  <Popover.Portal>
    <Popover.Content
      align="end"
      sideOffset={4}
      class="z-50 w-64 space-y-3 rounded-md border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
      onkeydown={onKeydown}
    >
      {#if date !== undefined}
        <label class="flex items-center justify-between gap-2">
          Date
          <input
            type="date"
            class="rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
            bind:value={newDate}
          />
        </label>
      {/if}
      <label class="flex items-center justify-between gap-2">
        Time
        <input
          type="time"
          class="rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
          bind:value={time}
        />
      </label>
      <label class="flex items-center justify-between gap-2">
        Remind again every
        <span class="flex items-center gap-1">
          <input
            type="number"
            min="1"
            placeholder="—"
            class="w-14 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
            bind:value={nagMinutes}
          />
          min
        </span>
      </label>
      <label class="flex items-center justify-between gap-2">
        Snooze for
        <span class="flex items-center gap-1">
          <input
            type="number"
            min="1"
            class="w-14 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
            bind:value={snoozeMinutes}
          />
          min
        </span>
      </label>
      <p class="text-xs text-zinc-500 dark:text-zinc-400">
        Leave "remind again" empty to ring once.
      </p>

      <div class="flex justify-end gap-2">
        {#if value && date === undefined}
          <button
            class="rounded-md px-3 py-1 text-zinc-500 hover:bg-zinc-100 hover:text-red-600 dark:hover:bg-zinc-800"
            onclick={remove}
          >
            Remove
          </button>
        {/if}
        <button
          class="rounded-md bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          disabled={!time || (date !== undefined && !newDate)}
          onclick={save}
        >
          Save
        </button>
      </div>
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>
