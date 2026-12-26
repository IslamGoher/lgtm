<script lang="ts">
  // Team → person: all notes about one teammate, newest first, by month. This year by default.
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import X from "@lucide/svelte/icons/x";
  import CopyToDocument from "../components/CopyToDocument.svelte";
  import ExportMenu from "../components/ExportMenu.svelte";
  import TagLabels from "../components/TagLabels.svelte";
  import { yearRange } from "../lib/brag";
  import { formatMonth, formatShortDate } from "../lib/dates";
  import { app } from "../lib/state.svelte";
  import { findTag } from "../lib/tags.svelte";
  import { teamMarkdown, teamNotes, teamTitle, type TeamNote } from "../lib/team";
  import type { Teammate } from "../lib/types";
  import Today from "./Today.svelte";

  type Props = { teammate: Teammate; onBack: () => void };
  let { teammate, onBack }: Props = $props();

  const PAGE_SIZE = 50;
  const year = yearRange(app.today);

  let text = $state("");
  let from = $state(year.from);
  let to = $state(year.to);
  let tagId = $state("");
  let limit = $state(PAGE_SIZE);
  let openDate = $state<string | null>(null); // the page open on top of the list

  const notes = $derived(
    teamNotes(Object.values(app.vault!.pages), teammate.id, { text, from, to, tagId }),
  );
  const title = $derived(teamTitle(teammate.name, { text, from, to, tagId }, app.today));
  const toMarkdown = () => teamMarkdown(notes, (id) => findTag(id)?.name);
  const hasFilters = $derived(text !== "" || tagId !== "" || from !== year.from || to !== year.to);

  // The notes on screen, by month: [{ month: "2026-12", notes }].
  const months = $derived.by(() => {
    const groups: { month: string; notes: TeamNote[] }[] = [];
    for (const note of notes.slice(0, limit)) {
      const month = note.page.date.slice(0, 7);
      if (groups.at(-1)?.month !== month) groups.push({ month, notes: [] });
      groups.at(-1)!.notes.push(note);
    }
    return groups;
  });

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
  <Today {openDate} onBack={() => (openDate = null)} backTo={teammate.name} />
{:else}
  <div class="mx-auto max-w-3xl p-8 print:hidden">
    <button
      class="mb-4 flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      onclick={onBack}
    >
      <ArrowLeft size={14} /> Back to Team
    </button>

    <h1 dir="auto" class="text-2xl font-semibold tracking-tight">{teammate.name}</h1>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      Your team notes about {teammate.name}.
    </p>

    <input
      dir="auto"
      class={[field, "mt-6 w-full"]}
      placeholder="Search notes…"
      bind:value={text}
    />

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
        {notes.length}
        {notes.length === 1 ? "note" : "notes"}
      </p>
      {#if notes.length > 0}
        <!-- Copies all filtered notes, not only the ones on screen. -->
        <div class="flex items-center gap-2">
          <CopyToDocument {title} markdown={toMarkdown} />
          <ExportMenu {title} markdown={toMarkdown} />
        </div>
      {/if}
    </div>

    {#each months as { month, notes: monthNotes } (month)}
      <h2
        class="mt-4 px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
      >
        {formatMonth(month)}
      </h2>
      {#each monthNotes as { page, entry } (entry.id)}
        <button
          class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start hover:bg-zinc-50 dark:hover:bg-zinc-900"
          onclick={() => (openDate = page.date)}
        >
          <span dir="auto" class="min-w-0 flex-1 break-words">{entry.text}</span>
          <TagLabels tagIds={entry.tagIds} />
          <span class="w-28 shrink-0 text-end text-xs text-zinc-500 dark:text-zinc-400">
            {rowDate(page.date)}
          </span>
        </button>
      {/each}
    {:else}
      <p class="px-2 text-sm text-zinc-500 dark:text-zinc-400">
        {hasFilters ? "No notes match." : `No notes about ${teammate.name} this year.`}
      </p>
    {/each}

    {#if notes.length > limit}
      <button
        class="mt-4 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        onclick={() => (limit += PAGE_SIZE)}
      >
        Load more
      </button>
    {/if}
  </div>
  <!-- Printed instead of the screen (Export → Save as PDF): every filtered note, no buttons. -->
  <div class="hidden p-8 print:block">
    <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
    <ul class="mt-6 list-disc space-y-1.5 ps-5">
      {#each notes as { page, entry } (entry.id)}
        <li>
          <div class="flex items-center gap-2">
            <span dir="auto" class="min-w-0 flex-1 break-words">{entry.text}</span>
            <TagLabels tagIds={entry.tagIds} />
            <span class="shrink-0 text-xs text-zinc-500">{rowDate(page.date)}</span>
          </div>
        </li>
      {/each}
    </ul>
  </div>
{/if}
