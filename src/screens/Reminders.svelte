<script lang="ts">
  import ReminderRow from "../components/ReminderRow.svelte";
  import { dateKey, nextFullHour, timeKey } from "../lib/dates";
  import { DEFAULT_SNOOZE_MINUTES, reminderTime } from "../lib/reminders";
  import { addReminder } from "../lib/reminders.svelte";
  import { app } from "../lib/state.svelte";
  import type { Reminder } from "../lib/types";

  const reminders = $derived(app.vault!.reminders);
  const when = (r: Reminder) => `${r.date} ${r.time}`;
  // Upcoming: soonest first. Done: newest first.
  const upcoming = $derived(
    reminders.filter((r) => !r.done).sort((a, b) => when(a).localeCompare(when(b))),
  );
  const done = $derived(
    reminders.filter((r) => r.done).sort((a, b) => when(b).localeCompare(when(a))),
  );

  // The form starts at the next full hour.
  const next = nextFullHour();
  let text = $state("");
  let date = $state(dateKey(next));
  let time = $state(timeKey(next));
  let nagMinutes = $state<number | null>(null);
  let snoozeMinutes = $state<number | null>(DEFAULT_SNOOZE_MINUTES);

  // A new reminder must be in the future, else it rings at once (e.g. AM picked instead of PM).
  const hasPassed = () => !!date && !!time && reminderTime(date, time) <= Date.now();
  const passed = $derived(hasPassed());
  const canAdd = $derived(!!text.trim() && !!date && !!time && !passed);

  async function add() {
    if (!canAdd || hasPassed()) return;
    await addReminder(text, date, {
      time,
      nagMinutes: nagMinutes && nagMinutes > 0 ? nagMinutes : null,
      snoozeMinutes: snoozeMinutes && snoozeMinutes > 0 ? snoozeMinutes : DEFAULT_SNOOZE_MINUTES,
      done: false,
    });
    text = "";
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.isComposing) add();
  }

  const field =
    "rounded-md border border-zinc-200 bg-transparent px-2 py-1.5 outline-none focus:border-blue-500 dark:border-zinc-700";
</script>

<div class="mx-auto max-w-3xl p-8">
  <h1 class="text-2xl font-semibold tracking-tight">Reminders</h1>
  <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
    Reminders that are not on a to-do. Each rings on its date and time until you press Stop.
  </p>

  <div class="mt-6 flex items-center gap-2">
    <input
      dir="auto"
      class={[field, "min-w-0 flex-1"]}
      placeholder="Remind me to…"
      bind:value={text}
      onkeydown={onKeydown}
    />
    <input type="date" class={field} bind:value={date} onkeydown={onKeydown} />
    <input type="time" class={field} bind:value={time} onkeydown={onKeydown} />
    <button
      class="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      disabled={!canAdd}
      onclick={add}
    >
      Add
    </button>
  </div>

  <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
    <label class="flex items-center gap-1.5">
      Remind again every
      <input
        type="number"
        min="1"
        placeholder="—"
        class={[field, "w-16 py-0.5"]}
        bind:value={nagMinutes}
        onkeydown={onKeydown}
      />
      min
    </label>
    <label class="flex items-center gap-1.5">
      Snooze for
      <input
        type="number"
        min="1"
        class={[field, "w-16 py-0.5"]}
        bind:value={snoozeMinutes}
        onkeydown={onKeydown}
      />
      min
    </label>
    {#if passed}
      <span class="text-red-600 dark:text-red-400">This time has passed.</span>
    {:else}
      <span class="text-zinc-500 dark:text-zinc-400">Leave "remind again" empty to ring once.</span>
    {/if}
  </div>

  <section class="mt-8">
    <h2 class="px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
      Upcoming
    </h2>
    {#each upcoming as reminder (reminder.id)}
      <ReminderRow {reminder} />
    {:else}
      <p class="px-2 py-1.5 text-sm text-zinc-500 dark:text-zinc-400">No upcoming reminders.</p>
    {/each}
  </section>

  {#if done.length > 0}
    <section class="mt-8">
      <h2
        class="px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
      >
        Done
      </h2>
      {#each done as reminder (reminder.id)}
        <ReminderRow {reminder} />
      {/each}
    </section>
  {/if}
</div>
