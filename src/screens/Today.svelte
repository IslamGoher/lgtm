<script lang="ts">
  import EntryRow from "../components/EntryRow.svelte";
  import { formatPageDate, todayKey } from "../lib/dates";
  import { addTodo } from "../lib/pages.svelte";
  import { app } from "../lib/state.svelte";

  const date = todayKey();
  const page = $derived(app.vault?.pages[date]);
  const todos = $derived(page?.entries.filter((entry) => entry.kind === "todo") ?? []);

  let newText = $state("");

  async function onAddKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.isComposing) return;
    const text = newText;
    newText = "";
    await addTodo(text);
  }
</script>

<div class="mx-auto max-w-3xl p-8">
  <h1 class="text-2xl font-semibold tracking-tight">{formatPageDate(date)}</h1>

  <section class="mt-8">
    <h2 class="px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
      To-do
    </h2>

    {#if page && todos.length > 0}
      <ul class="mt-2">
        {#each todos as entry (entry.id)}
          <EntryRow {page} {entry} />
        {/each}
      </ul>
    {/if}

    <input
      dir="auto"
      class="mt-2 w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 outline-none placeholder:text-zinc-400 hover:border-zinc-200 focus:border-blue-500 dark:hover:border-zinc-700"
      placeholder="+ Add a to-do (press Enter)"
      bind:value={newText}
      onkeydown={onAddKeydown}
    />
  </section>
</div>
