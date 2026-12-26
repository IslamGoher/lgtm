<script lang="ts">
  // "Copy to document": puts Markdown into a new document, or at the end of an existing one.
  import ClipboardCopy from "@lucide/svelte/icons/clipboard-copy";
  import { DropdownMenu } from "bits-ui";
  import { appendToDocument, createDocument } from "../lib/documents.svelte";
  import { app } from "../lib/state.svelte";
  import type { Document } from "../lib/types";

  // `markdown` is a function, so the text is only built when you copy.
  type Props = { title: string; markdown: () => string };
  let { title, markdown }: Props = $props();

  let copiedTo = $state(""); // the document's title, shown for a few seconds
  let timer: ReturnType<typeof setTimeout> | undefined;

  const documents = $derived(
    [...app.vault!.documents].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );

  async function copyToNew() {
    const document = await createDocument(title, markdown());
    if (document) showCopied(document);
  }

  async function copyTo(document: Document) {
    await appendToDocument(document, markdown());
    showCopied(document);
  }

  function showCopied(document: Document) {
    copiedTo = document.title || "Untitled";
    clearTimeout(timer);
    timer = setTimeout(() => (copiedTo = ""), 4000);
  }

  const item =
    "flex cursor-default items-center gap-2 rounded px-2 py-1.5 outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800";
</script>

<div class="flex items-center gap-2">
  {#if copiedTo}
    <span dir="auto" class="text-xs text-green-600 dark:text-green-400">
      Copied to “{copiedTo}”.
    </span>
  {/if}

  <DropdownMenu.Root>
    <DropdownMenu.Trigger
      class="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      <ClipboardCopy size={13} /> Copy to document
    </DropdownMenu.Trigger>

    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align="end"
        sideOffset={4}
        class="z-50 max-h-80 w-64 overflow-y-auto rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
      >
        <DropdownMenu.Item class={[item, "font-medium"]} onSelect={copyToNew}>
          New document
        </DropdownMenu.Item>
        {#if documents.length > 0}
          <DropdownMenu.Separator class="my-1 h-px bg-zinc-200 dark:bg-zinc-700" />
          <p class="px-2 py-1 text-xs text-zinc-500 dark:text-zinc-400">Add to the end of</p>
          {#each documents as document (document.id)}
            <DropdownMenu.Item class={item} onSelect={() => copyTo(document)}>
              <span dir="auto" class="truncate">{document.title || "Untitled"}</span>
            </DropdownMenu.Item>
          {/each}
        {/if}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
</div>
