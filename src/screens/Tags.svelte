<script lang="ts">
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import TagColorMenu from "../components/TagColorMenu.svelte";
  import {
    activeTags,
    createTag,
    removeTag,
    renameTag,
    setTagColor,
    tagColorClasses,
  } from "../lib/tags.svelte";
  import type { Tag, TagColor } from "../lib/types";

  const tags = $derived(activeTags());

  let newName = $state("");
  let newColor = $state<TagColor>("blue");
  let message = $state(""); // an error to show, e.g. "already exists"

  let editingId = $state<string | null>(null);
  let draft = $state("");

  async function add() {
    message = (await createTag(newName, newColor)) ?? "";
    if (!message) newName = "";
  }

  function onAddKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.isComposing) add();
  }

  function startRename(tag: Tag) {
    editingId = tag.id;
    draft = tag.name;
    message = "";
  }

  async function finishRename(tag: Tag) {
    if (editingId !== tag.id) return;
    editingId = null;
    message = (await renameTag(tag, draft)) ?? "";
  }

  function onRenameKeydown(event: KeyboardEvent, tag: Tag) {
    if (event.isComposing) return;
    if (event.key === "Enter") finishRename(tag);
    if (event.key === "Escape") editingId = null;
  }

  async function remove(tag: Tag) {
    const yes = await ask(
      `Remove the tag "${tag.name}"?\n\nIt will be hidden from the tag list, but old to-dos keep it.`,
      { title: "Remove tag", kind: "warning" },
    );
    if (yes) await removeTag(tag);
  }

  function focus(input: HTMLInputElement) {
    input.focus();
    input.select();
  }
</script>

<div class="max-w-2xl p-8">
  <h1 class="text-2xl font-semibold tracking-tight">Tags</h1>
  <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
    Add tags to to-dos from the tag button on each row.
  </p>

  <div class="mt-8 flex items-center gap-2">
    <TagColorMenu value={newColor} onChange={(color) => (newColor = color)} />
    <input
      dir="auto"
      class="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 outline-none focus:border-blue-500 dark:border-zinc-700"
      placeholder="New tag name"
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

  {#if tags.length === 0}
    <p class="mt-8 text-sm text-zinc-500 dark:text-zinc-400">No tags yet.</p>
  {:else}
    <ul class="mt-6 divide-y divide-zinc-100 dark:divide-zinc-800">
      {#each tags as tag (tag.id)}
        <li class="group flex items-center gap-2 py-1.5">
          <TagColorMenu value={tag.color} onChange={(color) => setTagColor(tag, color)} />

          {#if editingId === tag.id}
            <input
              dir="auto"
              class="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
              bind:value={draft}
              onkeydown={(event) => onRenameKeydown(event, tag)}
              onblur={() => finishRename(tag)}
              {@attach focus}
            />
          {:else}
            <button
              class="min-w-0 flex-1 text-start"
              title="Rename"
              onclick={() => startRename(tag)}
            >
              <span
                dir="auto"
                class={["rounded px-2 py-0.5 text-sm", tagColorClasses[tag.color].chip]}
              >
                {tag.name}
              </span>
            </button>
          {/if}

          <button
            class="shrink-0 p-1 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-red-600"
            title="Remove"
            onclick={() => remove(tag)}
          >
            <Trash2 size={15} />
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
