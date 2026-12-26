<script lang="ts">
  import Star from "@lucide/svelte/icons/star";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import { openUrl } from "@tauri-apps/plugin-opener";
  import { parseLinks } from "../lib/links";
  import {
    deleteEntry,
    editEntryText,
    setPriority,
    setTeammate,
    toggleEntry,
    toggleEntryTag,
    toggleStar,
  } from "../lib/pages.svelte";
  import { formatShortDate } from "../lib/dates";
  import { setReminder } from "../lib/reminders.svelte";
  import type { Entry, Page } from "../lib/types";
  import PriorityMenu from "./PriorityMenu.svelte";
  import ReminderPicker from "./ReminderPicker.svelte";
  import TagLabels from "./TagLabels.svelte";
  import TagPicker from "./TagPicker.svelte";
  import TeammateMenu from "./TeammateMenu.svelte";

  // A to-do, or a team note (teammate chip, text, tags: no checkbox, reminder, priority, or star).
  type Props = { page: Page; entry: Entry };
  let { page, entry }: Props = $props();

  let editing = $state(false);
  let draft = $state("");

  const parts = $derived(parseLinks(entry.text));

  function startEdit() {
    draft = entry.text;
    editing = true;
  }

  function finishEdit() {
    if (!editing) return;
    editing = false;
    editEntryText(page, entry, draft);
  }

  function onEditKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishEdit();
    if (event.key === "Escape") editing = false;
  }

  function openLink(event: MouseEvent, url: string) {
    event.preventDefault();
    event.stopPropagation(); // clicking a link must not start editing
    openUrl(url);
  }

  async function remove() {
    const what = entry.kind === "team" ? "team note" : "to-do";
    const yes = await ask(`Delete this ${what}?\n\n${entry.text}`, {
      title: `Delete ${what}`,
      kind: "warning",
    });
    if (yes) await deleteEntry(page, entry);
  }

  function focus(input: HTMLInputElement) {
    input.focus();
  }
</script>

<div class="flex min-w-0 flex-1 items-center gap-3 py-1.5 pe-2">
  {#if entry.kind === "team"}
    <TeammateMenu
      value={entry.teammateId}
      onChange={(teammateId) => setTeammate(page, entry, teammateId)}
    />
  {:else}
    <input
      type="checkbox"
      class="size-4 shrink-0 accent-blue-600"
      checked={entry.checked}
      onchange={() => toggleEntry(page, entry)}
    />
  {/if}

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
    <div
      dir="auto"
      role="button"
      tabindex="0"
      class={[
        "min-w-0 flex-1 cursor-text text-start break-words",
        entry.checked && "text-zinc-400 line-through dark:text-zinc-500",
        entry.movedTo && "text-zinc-400 dark:text-zinc-500",
      ]}
      onclick={startEdit}
      onkeydown={(event) => event.key === "Enter" && startEdit()}
    >
      {#each parts as part, i (i)}{#if part.url}<a
            href={part.url}
            title={part.url}
            class="text-blue-600 hover:underline dark:text-blue-400"
            onclick={(event) => openLink(event, part.url!)}
          >
            {part.text}
          </a>{:else}{part.text}{/if}{/each}
    </div>
  {/if}

  {#if entry.movedTo}
    <span class="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
      Moved to {formatShortDate(entry.movedTo)}
    </span>
  {/if}

  <TagLabels tagIds={entry.tagIds} />

  {#if entry.kind === "todo"}
    <ReminderPicker
      value={entry.reminder}
      onChange={(reminder) => setReminder(page, entry, reminder)}
    />
  {/if}

  <TagPicker selectedIds={entry.tagIds} onToggle={(tagId) => toggleEntryTag(page, entry, tagId)} />

  {#if entry.kind === "todo"}
    <PriorityMenu
      value={entry.priority}
      onChange={(priority) => setPriority(page, entry, priority)}
    />

    <button
      class={[
        "shrink-0 hover:text-amber-500",
        entry.starred ? "text-amber-500" : "text-zinc-400 opacity-0 group-hover:opacity-100",
      ]}
      title={entry.starred ? "Remove from Brag" : "Add to Brag"}
      onclick={() => toggleStar(page, entry)}
    >
      <Star size={15} fill={entry.starred ? "currentColor" : "none"} />
    </button>
  {/if}

  <button
    class="shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
    title="Delete"
    onclick={remove}
  >
    <Trash2 size={15} />
  </button>
</div>
