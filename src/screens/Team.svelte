<script lang="ts">
  // Team: your teammates. Add, rename, remove. Click a name to see your notes about them.
  // Pick them with @ in a page's Team section.
  import Pencil from "@lucide/svelte/icons/pencil";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import {
    activeTeammates,
    createTeammate,
    removeTeammate,
    renameTeammate,
  } from "../lib/teammates.svelte";
  import type { Teammate } from "../lib/types";
  import TeamPerson from "./TeamPerson.svelte";

  const teammates = $derived(activeTeammates());
  const openTeammate = $derived(teammates.find((teammate) => teammate.id === openId));

  let newName = $state("");
  let message = $state(""); // an error to show, e.g. "already in your team"

  let editingId = $state<string | null>(null);
  let openId = $state<string | null>(null); // the teammate whose notes are open
  let draft = $state("");

  async function add() {
    message = (await createTeammate(newName)) ?? "";
    if (!message) newName = "";
  }

  function onAddKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.isComposing) add();
  }

  function startRename(teammate: Teammate) {
    editingId = teammate.id;
    draft = teammate.name;
    message = "";
  }

  async function finishRename(teammate: Teammate) {
    if (editingId !== teammate.id) return;
    editingId = null;
    message = (await renameTeammate(teammate, draft)) ?? "";
  }

  function onRenameKeydown(event: KeyboardEvent, teammate: Teammate) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishRename(teammate);
    if (event.key === "Escape") editingId = null;
  }

  async function remove(teammate: Teammate) {
    const yes = await ask(
      `Remove "${teammate.name}" from your team?\n\nThey will be hidden from the list, but old team notes keep them.`,
      { title: "Remove teammate", kind: "warning" },
    );
    if (yes) await removeTeammate(teammate);
  }

  function focus(input: HTMLInputElement) {
    input.focus();
    input.select();
  }
</script>

{#if openTeammate}
  <TeamPerson teammate={openTeammate} onBack={() => (openId = null)} />
{:else}
  <div class="max-w-2xl p-8">
    <h1 class="text-2xl font-semibold tracking-tight">Team</h1>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      Your teammates. On a page, type @ in the Team section to write a note about one of them.
    </p>

    <div class="mt-8 flex items-center gap-2">
      <input
        dir="auto"
        class="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 outline-none focus:border-blue-500 dark:border-zinc-700"
        placeholder="New teammate's name"
        bind:value={newName}
        oninput={() => (message = "")}
        onkeydown={onAddKeydown}
      />
      <button
        class="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        onclick={add}
      >
        Add
      </button>
    </div>

    {#if message}
      <p class="mt-2 text-sm text-red-600 dark:text-red-400">{message}</p>
    {/if}

    {#if teammates.length === 0}
      <p class="mt-8 text-sm text-zinc-500 dark:text-zinc-400">No teammates yet.</p>
    {:else}
      <ul class="mt-6 divide-y divide-zinc-100 dark:divide-zinc-800">
        {#each teammates as teammate (teammate.id)}
          <li class="group flex items-center gap-2 py-1.5">
            {#if editingId === teammate.id}
              <input
                dir="auto"
                class="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
                bind:value={draft}
                onkeydown={(event) => onRenameKeydown(event, teammate)}
                onblur={() => finishRename(teammate)}
                {@attach focus}
              />
            {:else}
              <button
                dir="auto"
                class="min-w-0 flex-1 px-1.5 py-0.5 text-start hover:text-blue-600 dark:hover:text-blue-400"
                title="Show notes"
                onclick={() => (openId = teammate.id)}
              >
                {teammate.name}
              </button>
              <button
                class="shrink-0 p-1 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-zinc-700 dark:hover:text-zinc-200"
                title="Rename"
                onclick={() => startRename(teammate)}
              >
                <Pencil size={15} />
              </button>
            {/if}

            <button
              class="shrink-0 p-1 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
              title="Remove"
              onclick={() => remove(teammate)}
            >
              <Trash2 size={15} />
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}
