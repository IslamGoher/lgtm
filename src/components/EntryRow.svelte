<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import { deleteEntry, editEntryText, toggleEntry } from "../lib/pages.svelte";
  import type { Entry, Page } from "../lib/types";

  type Props = { page: Page; entry: Entry };
  let { page, entry }: Props = $props();

  let editing = $state(false);
  let draft = $state("");

  function startEdit() {
    draft = entry.text;
    editing = true;
  }

  function finishEdit() {
    if (!editing) return;
    editing = false;
    editEntryText(page, entry, draft);
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishEdit();
    if (event.key === "Escape") editing = false;
  }

  async function remove() {
    const yes = await ask(`Delete this to-do?\n\n${entry.text}`, {
      title: "Delete to-do",
      kind: "warning",
    });
    if (yes) await deleteEntry(page, entry);
  }

  function focus(input: HTMLInputElement) {
    input.focus();
  }
</script>

<li
  class="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900"
>
  <input
    type="checkbox"
    class="size-4 shrink-0 accent-blue-600"
    checked={entry.checked}
    onchange={() => toggleEntry(page, entry)}
  />

  {#if editing}
    <input
      dir="auto"
      class="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
      bind:value={draft}
      onkeydown={onKeydown}
      onblur={finishEdit}
      {@attach focus}
    />
  {:else}
    <button
      dir="auto"
      class={[
        "min-w-0 flex-1 text-start break-words",
        entry.checked && "text-zinc-400 line-through dark:text-zinc-500",
      ]}
      title="Click to edit"
      onclick={startEdit}
    >
      {entry.text}
    </button>
  {/if}

  <button
    class="shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
    title="Delete"
    onclick={remove}
  >
    <Trash2 size={15} />
  </button>
</li>
