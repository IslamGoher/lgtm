<script lang="ts">
  // Brag: every starred to-do, newest first. This year by default. Click a row to open its page.
  import Check from "@lucide/svelte/icons/check";
  import Square from "@lucide/svelte/icons/square";
  import SquareCheck from "@lucide/svelte/icons/square-check";
  import Star from "@lucide/svelte/icons/star";
  import X from "@lucide/svelte/icons/x";
  import CopyToDocument from "../components/CopyToDocument.svelte";
  import ExportMenu from "../components/ExportMenu.svelte";
  import TagLabels from "../components/TagLabels.svelte";
  import { bragItems, bragMarkdown, bragTitle, yearRange } from "../lib/brag";
  import { formatShortDate } from "../lib/dates";
  import { toggleStar } from "../lib/pages.svelte";
  import { app } from "../lib/state.svelte";
  import { findTag } from "../lib/tags.svelte";
  import Today from "./Today.svelte";

  const PAGE_SIZE = 50;
  const year = yearRange(app.today);

  let text = $state("");
  let from = $state(year.from);
  let to = $state(year.to);
  let tagId = $state("");
  let limit = $state(PAGE_SIZE);
  let openDate = $state<string | null>(null); // the page open on top of the list

  const items = $derived(bragItems(Object.values(app.vault!.pages), { text, from, to, tagId }));
  const shown = $derived(items.slice(0, limit));
  const title = $derived(bragTitle({ text, from, to, tagId }, app.today));
  const toMarkdown = () => bragMarkdown(items, (id) => findTag(id)?.name);
  const hasFilters = $derived(text !== "" || tagId !== "" || from !== year.from || to !== year.to);

  // All tags, removed ones too (old entries keep them).
  const tags = $derived(
    [...app.vault!.tags].sort(
      (a, b) => Number(a.removed) - Number(b.removed) || a.name.localeCompare(b.name),
    ),
  );

  // New filters start the list from the top again.
  $effect(() => {
    void [text, from, to, tagId];
    limit = PAGE_SIZE;
  });

  /** Back to the defaults: this year, no text, any tag. */
  function clearFilters() {
    text = tagId = "";
    from = year.from;
    to = year.to;
  }

  /** "Fri, Dec 25", with the year when it isn't this year: "Mon, Nov 3, 2025". */
  function rowDate(date: string): string {
    const pageYear = date.slice(0, 4);
    if (pageYear === app.today.slice(0, 4)) return formatShortDate(date);
    return `${formatShortDate(date)}, ${pageYear}`;
  }

  const field =
    "rounded-md border border-zinc-200 bg-transparent px-2 py-1.5 outline-none focus:border-blue-500 dark:border-zinc-700";
</script>

{#if openDate}
  <Today {openDate} onBack={() => (openDate = null)} backTo="Brag" />
{:else}
  <div class="mx-auto max-w-3xl p-8 print:hidden">
    <h1 class="text-2xl font-semibold tracking-tight">Brag</h1>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      Your starred to-dos. Star a to-do on its page to add it here.
    </p>

    <input dir="auto" class={[field, "mt-6 w-full"]} placeholder="Search Brag…" bind:value={text} />

    <div class="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <label class="flex items-center gap-1.5">
        From <input type="date" class={field} bind:value={from} />
      </label>
      <label class="flex items-center gap-1.5">
        To <input type="date" class={field} bind:value={to} />
      </label>
      <select class={[field, "dark:bg-zinc-950"]} bind:value={tagId}>
        <option value="">Any tag</option>
        {#each tags as tag (tag.id)}
          <option value={tag.id}>{tag.name}{tag.removed ? " (removed)" : ""}</option>
        {/each}
      </select>
      {#if hasFilters}
        <button
          class="flex items-center gap-1 rounded-md px-2 py-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          onclick={clearFilters}
        >
          <X size={14} /> Clear
        </button>
      {/if}
    </div>

    <div class="mt-6 mb-2 flex items-center justify-between gap-4">
      <p class="text-xs text-zinc-500 dark:text-zinc-400">
        {items.length}
        {items.length === 1 ? "to-do" : "to-dos"}
      </p>
      {#if items.length > 0}
        <!-- Copies all filtered to-dos, not only the ones on screen. Stars stay as they are. -->
        <div class="flex items-center gap-2">
          <CopyToDocument {title} markdown={toMarkdown} />
          <ExportMenu {title} markdown={toMarkdown} />
        </div>
      {/if}
    </div>

    {#each shown as { page, entry } (entry.id)}
      <div
        class="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-zinc-50 dark:hover:bg-zinc-900"
      >
        <button
          class="flex min-w-0 flex-1 items-center gap-2 text-start"
          onclick={() => (openDate = page.date)}
        >
          <span dir="auto" class="min-w-0 flex-1 break-words">{entry.text}</span>
          <TagLabels tagIds={entry.tagIds} />
          {#if entry.checked}
            <Check size={15} class="shrink-0 text-green-600" aria-label="Done" />
          {/if}
          <span class="w-28 shrink-0 text-end text-xs text-zinc-500 dark:text-zinc-400">
            {rowDate(page.date)}
          </span>
        </button>
        <button
          class="shrink-0 text-amber-500 hover:text-zinc-400"
          title="Remove from Brag"
          onclick={() => toggleStar(page, entry)}
        >
          <Star size={15} fill="currentColor" />
        </button>
      </div>
    {:else}
      <p class="px-2 text-sm text-zinc-500 dark:text-zinc-400">
        {hasFilters ? "No starred to-dos match." : "No starred to-dos this year."}
      </p>
    {/each}

    {#if items.length > limit}
      <button
        class="mt-4 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        onclick={() => (limit += PAGE_SIZE)}
      >
        Load more
      </button>
    {/if}
  </div>
  <!-- Printed instead of the screen (Export → Save as PDF): every filtered to-do, no buttons. -->
  <div class="hidden p-8 print:block">
    <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
    <ul class="mt-6 space-y-1.5">
      {#each items as { page, entry } (entry.id)}
        <li class="flex items-center gap-2">
          {#if entry.checked}
            <SquareCheck size={15} class="shrink-0" aria-label="Done" />
          {:else}
            <Square size={15} class="shrink-0" />
          {/if}
          <span dir="auto" class="min-w-0 flex-1 break-words">{entry.text}</span>
          <TagLabels tagIds={entry.tagIds} />
          <span class="shrink-0 text-xs text-zinc-500">{rowDate(page.date)}</span>
        </li>
      {/each}
    </ul>
  </div>
{/if}
