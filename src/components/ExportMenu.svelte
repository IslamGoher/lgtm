<script lang="ts">
  // "Export": Save as PDF (the system print dialog) or Save as Markdown (a .md file).
  import Download from "@lucide/svelte/icons/download";
  import { DropdownMenu } from "bits-ui";
  import { printToPdf, saveMarkdown } from "../lib/export";
  import { showError } from "../lib/state.svelte";

  // `markdown` is a function, so the text is only built when you export.
  type Props = { title: string; markdown: () => string };
  let { title, markdown }: Props = $props();

  async function exportMarkdown() {
    try {
      await saveMarkdown(title, markdown());
    } catch (e) {
      showError(e);
    }
  }

  const item =
    "flex cursor-default items-center gap-2 rounded px-2 py-1.5 outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800";
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    class="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2 py-1 text-xs hover:bg-zinc-100 print:hidden dark:border-zinc-700 dark:hover:bg-zinc-800"
  >
    <Download size={13} /> Export
  </DropdownMenu.Trigger>

  <DropdownMenu.Portal>
    <DropdownMenu.Content
      align="end"
      sideOffset={4}
      class="z-50 w-44 rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      <!-- The menu must close before printing, or it shows in the PDF. -->
      <DropdownMenu.Item class={item} onSelect={() => setTimeout(() => printToPdf(title), 100)}>
        Save as PDF…
      </DropdownMenu.Item>
      <DropdownMenu.Item class={item} onSelect={exportMarkdown}>
        Save as Markdown…
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
