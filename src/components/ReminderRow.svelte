<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import { deleteReminder, editReminderText, setReminderTime } from "../lib/reminders.svelte";
  import type { Reminder } from "../lib/types";
  import ReminderPicker from "./ReminderPicker.svelte";

  type Props = { reminder: Reminder };
  let { reminder }: Props = $props();

  let editing = $state(false);
  let draft = $state("");

  function startEdit() {
    draft = reminder.text;
    editing = true;
  }

  function finishEdit() {
    if (!editing) return;
    editing = false;
    editReminderText(reminder, draft);
  }

  function onEditKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishEdit();
    if (event.key === "Escape") editing = false;
  }

  async function remove() {
    const yes = await ask(`Delete this reminder?\n\n${reminder.text}`, {
      title: "Delete reminder",
      kind: "warning",
    });
    if (yes) await deleteReminder(reminder);
  }

  function focus(input: HTMLInputElement) {
    input.focus();
  }
</script>

<div
  class="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900"
>
  {#if editing}
    <input
      dir="auto"
      class="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
      bind:value={draft}
      onkeydown={onEditKeydown}
      onblur={finishEdit}
      {@attach focus}
    />
  {:else}
    <button
      dir="auto"
      class={[
        "min-w-0 flex-1 cursor-text text-start break-words",
        reminder.done && "text-zinc-400 dark:text-zinc-500",
      ]}
      onclick={startEdit}
    >
      {reminder.text}
    </button>
  {/if}

  <ReminderPicker
    value={reminder}
    date={reminder.date}
    onChange={(value, date) => value && setReminderTime(reminder, date, value)}
  />
  <button
    class="shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
    title="Delete"
    onclick={remove}
  >
    <Trash2 size={15} />
  </button>
</div>
