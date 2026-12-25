<script lang="ts">
  // Documents: the list, last edited first. Click one to open it; New document makes one and opens it.
  import Plus from "@lucide/svelte/icons/plus";
  import DocumentEditor from "../components/DocumentEditor.svelte";
  import { dateKey, formatShortDate } from "../lib/dates";
  import { createDocument } from "../lib/documents.svelte";
  import { app } from "../lib/state.svelte";

  const PAGE_SIZE = 50;

  let limit = $state(PAGE_SIZE);
  let openId = $state<string | null>(null); // the document open on top of the list

  const documents = $derived(
    [...app.vault!.documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
  const shown = $derived(documents.slice(0, limit));
  const openDocument = $derived(app.vault!.documents.find((d) => d.id === openId));

  async function newDocument() {
    const document = await createDocument();
    if (document) openId = document.id;
  }

  /** "Edited Wed, Dec 30" */
  function edited(updatedAt: string): string {
    return `Edited ${formatShortDate(dateKey(new Date(updatedAt)))}`;
  }
</script>

{#if openDocument}
  {#key openDocument.id}
    <DocumentEditor document={openDocument} onBack={() => (openId = null)} />
  {/key}
{:else}
  <div class="mx-auto max-w-3xl p-8">
    <div class="flex items-center justify-between gap-4">
      <h1 class="text-2xl font-semibold tracking-tight">Documents</h1>
      <button
        class="flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        onclick={newDocument}
      >
        <Plus size={15} /> New document
      </button>
    </div>

    <div class="mt-6">
      {#each shown as document (document.id)}
        <button
          class="flex w-full items-baseline justify-between gap-4 rounded-md px-2 py-1.5 text-start hover:bg-zinc-50 dark:hover:bg-zinc-900"
          onclick={() => (openId = document.id)}
        >
          <span
            dir="auto"
            class={["min-w-0 break-words", !document.title && "text-zinc-400 dark:text-zinc-500"]}
          >
            {document.title || "Untitled"}
          </span>
          <span class="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
            {edited(document.updatedAt)}
          </span>
        </button>
      {:else}
        <p class="px-2 text-sm text-zinc-500 dark:text-zinc-400">No documents yet.</p>
      {/each}
    </div>

    {#if documents.length > limit}
      <button
        class="mt-4 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        onclick={() => (limit += PAGE_SIZE)}
      >
        Load more
      </button>
    {/if}
  </div>
{/if}
