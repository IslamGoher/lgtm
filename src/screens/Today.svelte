<script lang="ts">
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import EntryRow from "../components/EntryRow.svelte";
  import NotesEditor from "../components/NotesEditor.svelte";
  import { formatPageDate, todayKey } from "../lib/dates";
  import { addTodo, deletePage, moveEntry, setNotes } from "../lib/pages.svelte";
  import { app } from "../lib/state.svelte";

  const date = todayKey();
  const page = $derived(app.vault?.pages[date]);
  const todos = $derived(page?.entries.filter((entry) => entry.kind === "todo") ?? []);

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
    if (!draggedId) return;
    event.preventDefault(); // allow dropping here
    overId = id;
  }

  function onDrop(event: DragEvent, id: string) {
    event.preventDefault();
    if (page && draggedId) moveEntry(page, draggedId, id);
    onDragEnd();
  }

  function onDragEnd() {
    handlePressedId = draggedId = overId = null;
  }

  async function removePage() {
    if (!page) return;
    const yes = await ask(
      `Delete the page for ${formatPageDate(date)}?\n\nAll its to-dos and notes will be deleted.`,
      { title: "Delete page", kind: "warning" },
    );
    if (yes) await deletePage(page);
  }
</script>

<div class="mx-auto max-w-3xl p-8">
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
        {/each}
      </ul>
    {/if}

    <input
      dir="auto"
      class="mt-2 w-full rounded-md border border-transparent bg-transparent py-1.5 ps-6 pe-2 outline-none placeholder:text-zinc-400 hover:border-zinc-200 focus:border-blue-500 dark:hover:border-zinc-700"
      placeholder="+ Add a to-do (press Enter)"
      bind:value={newText}
      onkeydown={onAddKeydown}
    />
  </section>

  {#if page}
    <section class="mt-10">
      <h2
        class="mb-2 ps-6 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
      >
        Notes
      </h2>
      <div class="ps-6">
        {#key page.date}
          <NotesEditor value={page.notes} onChange={(notes) => page && setNotes(page, notes)} />
        {/key}
      </div>
    </section>
  {/if}
</div>
