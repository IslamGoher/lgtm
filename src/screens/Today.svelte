<script lang="ts">
  // One day's page: today's (the Today screen), or an old one opened from Search (with a Back link).
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import EntryRow from "../components/EntryRow.svelte";
  import NotesEditor from "../components/NotesEditor.svelte";
  import TeamNoteInput from "../components/TeamNoteInput.svelte";
  import { formatPageDate } from "../lib/dates";
  import { addTeamNote, addTodo, deletePage, moveEntry, setNotes } from "../lib/pages.svelte";
  import { app } from "../lib/state.svelte";
  import type { Entry, Page } from "../lib/types";

  // backTo names the screen in the "Back to …" button, e.g. "search" or "Brag".
  type Props = { openDate?: string; onBack?: () => void; backTo?: string };
  let { openDate, onBack, backTo = "search" }: Props = $props();

  // $derived, so the Today screen moves to the new day at midnight.
  const date = $derived(openDate ?? app.today);
  const isToday = $derived(date === app.today);
  const page = $derived(app.vault?.pages[date]);
  const todos = $derived(page?.entries.filter((entry) => entry.kind === "todo") ?? []);
  const teamNotes = $derived(page?.entries.filter((entry) => entry.kind === "team") ?? []);

  let newText = $state("");

  // Drag and drop: a row can be dragged only while its handle (⋮⋮) is pressed.
  let handlePressedId = $state<string | null>(null);
  let draggedId = $state<string | null>(null);
  let overId = $state<string | null>(null);

  async function onAddKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.isComposing) return;
    const text = newText;
    newText = "";
    await addTodo(text);
  }

  function onDragStart(event: DragEvent, id: string) {
    draggedId = id;
    event.dataTransfer?.setData("text/plain", id);
  }

  function onDragOver(event: DragEvent, id: string) {
    if (!draggedId || kindOf(draggedId) !== kindOf(id)) return; // only within its own section
    event.preventDefault(); // allow dropping here
    overId = id;
  }

  function onDrop(event: DragEvent, id: string) {
    event.preventDefault();
    if (page && draggedId && kindOf(draggedId) === kindOf(id)) moveEntry(page, draggedId, id);
    onDragEnd();
  }

  function kindOf(id: string): Entry["kind"] | undefined {
    return page?.entries.find((entry) => entry.id === id)?.kind;
  }

  function onDragEnd() {
    handlePressedId = draggedId = overId = null;
  }

  async function removePage() {
    if (!page) return;
    const yes = await ask(
      `Delete the page for ${formatPageDate(date)}?\n\nAll its to-dos, team notes and notes will be deleted.`,
      { title: "Delete page", kind: "warning" },
    );
    if (!yes) return;
    await deletePage(page);
    onBack?.();
  }
</script>

<!-- One row (to-do or team note), with its drag handle. -->
{#snippet row(page: Page, entry: Entry)}
  <li
    class={[
      "group flex items-center gap-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900",
      draggedId === entry.id && "opacity-40",
      overId === entry.id && draggedId !== entry.id && "bg-blue-50 dark:bg-blue-500/10",
    ]}
    draggable={handlePressedId === entry.id}
    ondragstart={(event) => onDragStart(event, entry.id)}
    ondragover={(event) => onDragOver(event, entry.id)}
    ondrop={(event) => onDrop(event, entry.id)}
    ondragend={onDragEnd}
  >
    <span
      role="presentation"
      class="flex w-5 shrink-0 cursor-grab justify-center text-zinc-400 opacity-0 group-hover:opacity-100"
      title="Drag to reorder"
      onmousedown={() => (handlePressedId = entry.id)}
      onmouseup={() => (handlePressedId = null)}
    >
      <GripVertical size={14} />
    </span>
    <EntryRow {page} {entry} />
  </li>
{/snippet}

<div class="mx-auto max-w-3xl p-8">
  {#if onBack}
    <button
      class="mb-4 flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      onclick={onBack}
    >
      <ArrowLeft size={14} /> Back to {backTo}
    </button>
  {/if}

  <div class="flex items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">{formatPageDate(date)}</h1>
    {#if page}
      <button
        class="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-red-600 dark:hover:bg-zinc-800"
        title="Delete page"
        onclick={removePage}
      >
        <Trash2 size={16} />
      </button>
    {/if}
  </div>

  <section class="mt-8">
    <h2 class="ps-6 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
      To-do
    </h2>

    {#if page && todos.length > 0}
      <ul class="mt-2">
        {#each todos as entry (entry.id)}
          {@render row(page, entry)}
        {/each}
      </ul>
    {/if}

    {#if !page && !isToday}
      <p class="mt-2 ps-6 text-sm text-zinc-500 dark:text-zinc-400">This page was deleted.</p>
    {/if}

    <!-- New to-dos always go to today's page. -->
    {#if isToday}
      <input
        dir="auto"
        class="mt-2 w-full rounded-md border border-transparent bg-transparent py-1.5 ps-6 pe-2 outline-none placeholder:text-zinc-400 hover:border-zinc-200 focus:border-blue-500 dark:hover:border-zinc-700"
        placeholder="+ Add a to-do (press Enter)"
        bind:value={newText}
        onkeydown={onAddKeydown}
      />
    {/if}
  </section>

  <!-- Team notes can be added to today's page and to old pages. -->
  {#if page || isToday}
    <section class="mt-10">
      <h2
        class="ps-6 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
      >
        Team
      </h2>
      {#if page && teamNotes.length > 0}
        <ul class="mt-2">
          {#each teamNotes as entry (entry.id)}
            {@render row(page, entry)}
          {/each}
        </ul>
      {/if}
      <TeamNoteInput onAdd={(text, teammateId) => addTeamNote(date, text, teammateId)} />
    </section>
  {/if}

  {#if page}
    <section class="mt-10">
      <h2
        class="mb-2 ps-6 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
      >
        Notes
      </h2>
      <div class="ps-6">
        {#key page}
          <NotesEditor value={page.notes} onChange={(notes) => page && setNotes(page, notes)} />
        {/key}
      </div>
    </section>
  {/if}
</div>
