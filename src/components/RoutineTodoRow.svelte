<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import { updateRoutine, updateRoutineTodo } from "../lib/routine.svelte";
  import type { RoutineTodo } from "../lib/types";
  import PriorityMenu from "./PriorityMenu.svelte";
  import ReminderPicker from "./ReminderPicker.svelte";
  import TagLabels from "./TagLabels.svelte";
  import TagPicker from "./TagPicker.svelte";

  type Props = { todo: RoutineTodo };
  let { todo }: Props = $props();

  let editing = $state(false);
  let draft = $state("");

  function startEdit() {
    draft = todo.text;
    editing = true;
  }

  function finishEdit() {
    if (!editing) return;
    editing = false;
    const text = draft.trim();
    if (text && text !== todo.text) updateRoutineTodo(todo, () => (todo.text = text));
  }

  function onEditKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishEdit();
    if (event.key === "Escape") editing = false;
  }

  function toggleTag(tagId: string) {
    updateRoutineTodo(todo, () => {
      todo.tagIds = todo.tagIds.includes(tagId)
        ? todo.tagIds.filter((id) => id !== tagId)
        : [...todo.tagIds, tagId];
    });
  }

  async function remove() {
    const yes = await ask(`Delete this routine to-do?\n\n${todo.text}`, {
      title: "Delete routine to-do",
      kind: "warning",
    });
    if (yes)
      updateRoutine((routine) => (routine.todos = routine.todos.filter((t) => t.id !== todo.id)));
  }

  function focus(input: HTMLInputElement) {
    input.focus();
  }
</script>

<div
  class="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900"
>
  <span class="size-4 shrink-0 rounded border border-zinc-300 dark:border-zinc-600"></span>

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
      class="min-w-0 flex-1 cursor-text text-start break-words"
      onclick={startEdit}
    >
      {todo.text}
    </button>
  {/if}

  <TagLabels tagIds={todo.tagIds} />
  <ReminderPicker
    value={todo.reminder ?? null}
    onChange={(reminder) => updateRoutineTodo(todo, () => (todo.reminder = reminder))}
  />
  <TagPicker selectedIds={todo.tagIds} onToggle={toggleTag} />
  <PriorityMenu
    value={todo.priority}
    onChange={(priority) => updateRoutineTodo(todo, () => (todo.priority = priority))}
  />
  <button
    class="shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
    title="Delete"
    onclick={remove}
  >
    <Trash2 size={15} />
  </button>
</div>
