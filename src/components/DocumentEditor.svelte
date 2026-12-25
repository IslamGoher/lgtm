<script lang="ts">
  // One open document: its title, the editor, and Delete. Saves as you type.
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { ask } from "@tauri-apps/plugin-dialog";
  import { onDestroy, onMount, untrack } from "svelte";
  import {
    closeDocument,
    deleteDocument,
    renameDocument,
    setDocumentContent,
  } from "../lib/documents.svelte";
  import type { Document } from "../lib/types";
  import ExportMenu from "./ExportMenu.svelte";
  import NotesEditor from "./NotesEditor.svelte";

  type Props = { document: Document; onBack: () => void };
  let { document, onBack }: Props = $props();

  // The title being typed. The screen is keyed by document id, so the first value is enough.
  let title = $state(untrack(() => document.title));
  let titleInput: HTMLInputElement;
  let deleted = false;

  // A new document starts with the cursor in the title.
  onMount(() => {
    if (!document.title && !document.content) titleInput.focus();
  });

  // Leaving the screen saves a title that is still being typed, and drops the document if it is
  // still empty. The drop waits a moment, so the editor can save its last keystrokes first.
  onDestroy(() => {
    if (deleted) return;
    const leaving = document; // props are gone once the screen is destroyed
    renameDocument(leaving, title);
    setTimeout(() => closeDocument(leaving));
  });

  function onTitleKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") titleInput.blur();
  }

  async function remove() {
    const name = document.title || "Untitled";
    const yes = await ask(`Delete the document "${name}"?\n\nIt will be deleted for good.`, {
      title: "Delete document",
      kind: "warning",
    });
    if (!yes) return;
    deleted = true;
    await deleteDocument(document);
    onBack();
  }
</script>

<div class="mx-auto max-w-3xl p-8">
  <button
    class="mb-4 flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 print:hidden dark:text-zinc-400 dark:hover:text-zinc-100"
    onclick={onBack}
  >
    <ArrowLeft size={14} /> Back to documents
  </button>

  <div class="flex items-center justify-between gap-4">
    <input
      dir="auto"
      class="min-w-0 flex-1 bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-zinc-400"
      placeholder="Untitled"
      bind:this={titleInput}
      bind:value={title}
      onblur={() => renameDocument(document, title)}
      onkeydown={onTitleKeydown}
    />
    <ExportMenu title={title.trim() || "Untitled"} markdown={() => document.content} />
    <button
      class="shrink-0 text-zinc-400 hover:text-red-600 print:hidden"
      title="Delete document"
      onclick={remove}
    >
      <Trash2 size={16} />
    </button>
  </div>

  <div class="mt-6">
    <NotesEditor
      value={document.content}
      onChange={(content) => setDocumentContent(document, content)}
      images
      placeholder="Write… (## heading, - list, [ ] checklist)"
    />
  </div>
</div>
