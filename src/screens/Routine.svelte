<script lang="ts">
  import NotesEditor from "../components/NotesEditor.svelte";
  import RoutineTodoRow from "../components/RoutineTodoRow.svelte";
  import { updateRoutine } from "../lib/routine.svelte";
  import { app } from "../lib/state.svelte";

  const routine = $derived(app.vault!.routine);

  // 0 = Sunday … 6 = Saturday, named in the system's language. 2026-01-04 is a Sunday.
  const dayNames = [0, 1, 2, 3, 4, 5, 6].map((day) =>
    new Date(2026, 0, 4 + day).toLocaleDateString(undefined, { weekday: "short" }),
  );

  let newText = $state("");

  function toggleDay(day: number) {
    updateRoutine((r) => {
      r.days = r.days.includes(day) ? r.days.filter((d) => d !== day) : [...r.days, day].sort();
    });
  }

  function onAddKeydown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.isComposing) return;
    const text = newText.trim();
    newText = "";
    if (!text) return;
    const now = new Date().toISOString();
    updateRoutine((r) =>
      r.todos.push({
        id: crypto.randomUUID(),
        text,
        priority: null,
        tagIds: [],
        createdAt: now,
        updatedAt: now,
      }),
    );
  }
</script>

<div class="max-w-3xl p-8">
  <h1 class="text-2xl font-semibold tracking-tight">Routine</h1>
  <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
    On the days you pick, the routine creates the day's page. Changes apply from the next new page.
  </p>

  <section class="mt-8">
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Days</h2>
    <div class="mt-2 flex gap-1.5">
      {#each dayNames as name, day (day)}
        <button
          class={[
            "w-14 rounded-md border py-1 text-sm",
            routine.days.includes(day)
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
          ]}
          onclick={() => toggleDay(day)}
        >
          {name}
        </button>
      {/each}
    </div>

    <label class="mt-4 flex items-center gap-2">
      <input
        type="checkbox"
        class="size-4 accent-blue-600"
        checked={routine.copyUnchecked}
        onchange={(event) => updateRoutine((r) => (r.copyUnchecked = event.currentTarget.checked))}
      />
      Move unchecked to-dos from the last page
    </label>
  </section>

  <section class="mt-8">
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">To-dos</h2>
    <ul class="mt-2">
      {#each routine.todos as todo (todo.id)}
        <li><RoutineTodoRow {todo} /></li>
      {/each}
    </ul>
    <input
      dir="auto"
      class="mt-1 w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 outline-none placeholder:text-zinc-400 focus:border-zinc-300 dark:focus:border-zinc-700"
      placeholder="+ Add a routine to-do (press Enter)"
      bind:value={newText}
      onkeydown={onAddKeydown}
    />
  </section>

  <section class="mt-8">
    <h2 class="mb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">Notes template</h2>
    {#key routine}
      <NotesEditor
        value={routine.notes}
        onChange={(notes) => updateRoutine((r) => (r.notes = notes))}
      />
    {/key}
  </section>
</div>
