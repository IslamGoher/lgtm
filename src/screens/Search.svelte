<script lang="ts">
  // Search / History. With an empty search it lists every page by month (History).
  // Text, tag and teammate show only the pages that match, with the matching to-dos and team notes.
  // Click a page to open it.
  import X from "@lucide/svelte/icons/x";
  import CopyToDocument from "../components/CopyToDocument.svelte";
  import TagLabels from "../components/TagLabels.svelte";
  import { formatMonth, formatPageDate } from "../lib/dates";
  import { resultsMarkdown, resultsTitle, searchPages } from "../lib/search";
  import { findTag } from "../lib/tags.svelte";
  import { findTeammate } from "../lib/teammates.svelte";
  import { app } from "../lib/state.svelte";
  import type { Page } from "../lib/types";
  import Today from "./Today.svelte";

  const PAGE_SIZE = 50;

  let text = $state("");
  let from = $state("");
  let to = $state("");
  let tagId = $state("");
  let teammateId = $state("");
  let newestFirst = $state(true);
  let limit = $state(PAGE_SIZE);
  let openDate = $state<string | null>(null); // the page open on top of the results

  const results = $derived(
    searchPages(Object.values(app.vault!.pages), {
      text,
      from,
      to,
      tagId,
      teammateId,
      newestFirst,
    }),
  );
  const shown = $derived(results.slice(0, limit));
  const searching = $derived(text.trim() !== "" || tagId !== "" || teammateId !== "");
  const hasFilters = $derived(searching || from !== "" || to !== "");

  // All tags, removed ones too (old entries keep them).
  const tags = $derived(
    [...app.vault!.tags].sort(
      (a, b) => Number(a.removed) - Number(b.removed) || a.name.localeCompare(b.name),
    ),
  );

  // All teammates, removed ones too (old notes keep them).
  const teammates = $derived(
    [...app.vault!.teammates].sort(
      (a, b) => Number(a.removed) - Number(b.removed) || a.name.localeCompare(b.name),
    ),
  );

  // New filters start the list from the top again.
  $effect(() => {
    void [text, from, to, tagId, teammateId, newestFirst];
    limit = PAGE_SIZE;
  });

  function clearFilters() {
    text = from = to = tagId = teammateId = "";
  }

  /** "5 to-dos · 3 done · 2 team notes · notes" */
  function summary(page: Page): string {
    const todos = page.entries.filter((entry) => entry.kind === "todo");
    const done = todos.filter((entry) => entry.checked).length;
    const teamNotes = page.entries.filter((entry) => entry.kind === "team").length;
    const parts = [`${todos.length} to-do${todos.length === 1 ? "" : "s"}`];
    if (done > 0) parts.push(`${done} done`);
    if (teamNotes > 0) parts.push(`${teamNotes} team note${teamNotes === 1 ? "" : "s"}`);
    if (page.notes.trim()) parts.push("notes");
    return parts.join(" · ");
  }

  const field =
    "rounded-md border border-zinc-200 bg-transparent px-2 py-1.5 outline-none focus:border-blue-500 dark:border-zinc-700";
</script>

{#if openDate}
  <Today {openDate} onBack={() => (openDate = null)} />
{:else}
  <div class="mx-auto max-w-3xl p-8">
    <h1 class="text-2xl font-semibold tracking-tight">Search</h1>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      All your pages. Type or pick a filter to find to-dos, team notes and notes.
    </p>

    <input
      dir="auto"
      class={[field, "mt-6 w-full"]}
      placeholder="Search to-dos, team notes and notes…"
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
      <select class={[field, "dark:bg-zinc-950"]} bind:value={teammateId}>
        <option value="">Any teammate</option>
        {#each teammates as teammate (teammate.id)}
          <option value={teammate.id}>
            {teammate.name}{teammate.removed ? " (removed)" : ""}
          </option>
        {/each}
      </select>
      <select class={[field, "dark:bg-zinc-950"]} bind:value={newestFirst}>
        <option value={true}>Newest first</option>
        <option value={false}>Oldest first</option>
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

    <div class="mt-6 flex items-center justify-between gap-4">
      <p class="text-xs text-zinc-500 dark:text-zinc-400">
        {results.length}
        {results.length === 1 ? "page" : "pages"}
      </p>
      {#if results.length > 0}
        <!-- Copies all results, not only the ones on screen. -->
        <CopyToDocument
          title={resultsTitle(
            { text, from, to, tagId, teammateId, newestFirst },
            findTag(tagId)?.name,
            findTeammate(teammateId)?.name,
          )}
          markdown={() =>
            resultsMarkdown(
              results,
              searching,
              (id) => findTag(id)?.name,
              (id) => findTeammate(id)?.name,
            )}
        />
      {/if}
    </div>

    {#each shown as result, i (result.page.date)}
      <!-- A month heading above the first page of each month. -->
      {#if i === 0 || formatMonth(result.page.date) !== formatMonth(shown[i - 1].page.date)}
        <h2
          class="mt-6 mb-1 px-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400"
        >
          {formatMonth(result.page.date)}
        </h2>
      {/if}

      <button
        class="block w-full rounded-md px-2 py-1.5 text-start hover:bg-zinc-50 dark:hover:bg-zinc-900"
        onclick={() => (openDate = result.page.date)}
      >
        <div class="flex items-baseline justify-between gap-4">
          <span class="font-medium">{formatPageDate(result.page.date)}</span>
          <span class="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
            {summary(result.page)}
          </span>
        </div>

        {#if searching}
          {#each result.todos as entry (entry.id)}
            <div class="mt-1 flex items-center gap-2 ps-4 text-sm">
              <span
                dir="auto"
                class={[
                  "min-w-0 flex-1 break-words",
                  (entry.checked || entry.movedTo) && "text-zinc-400 dark:text-zinc-500",
                  entry.checked && "line-through",
                ]}
              >
                {entry.text}
              </span>
              <TagLabels tagIds={entry.tagIds} />
            </div>
          {/each}
          {#each result.teamNotes as entry (entry.id)}
            <div class="mt-1 flex items-center gap-2 ps-4 text-sm">
              <span
                dir="auto"
                class="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                @{findTeammate(entry.teammateId)?.name ?? "nobody"}
              </span>
              <span dir="auto" class="min-w-0 flex-1 break-words">{entry.text}</span>
              <TagLabels tagIds={entry.tagIds} />
            </div>
          {/each}
          {#if result.notesLine}
            <p dir="auto" class="mt-1 truncate ps-4 text-sm text-zinc-500 dark:text-zinc-400">
              Notes: {result.notesLine}
            </p>
          {/if}
        {/if}
      </button>
    {:else}
      <p class="mt-2 px-2 text-sm text-zinc-500 dark:text-zinc-400">
        {hasFilters ? "No pages match." : "No pages yet."}
      </p>
    {/each}

    {#if results.length > limit}
      <button
        class="mt-4 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        onclick={() => (limit += PAGE_SIZE)}
      >
        Load more
      </button>
    {/if}
  </div>
{/if}
