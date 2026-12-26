<script lang="ts">
  // "+ Add a team note": type @ to pick a teammate (↑ ↓ and Enter, or a click), then the note.
  import X from "@lucide/svelte/icons/x";
  import { activeTeammates, findTeammate } from "../lib/teammates.svelte";

  type Props = { onAdd: (text: string, teammateId: string | null) => void };
  let { onAdd }: Props = $props();

  let text = $state("");
  let teammateId = $state<string | null>(null);
  let highlighted = $state(0);
  let input: HTMLInputElement;

  const teammate = $derived(findTeammate(teammateId));
  // The "@ah" being typed at the end of the text, or null.
  const query = $derived(/(?:^|\s)@([^\s@]*)$/.exec(text)?.[1] ?? null);
  const matches = $derived(
    query === null
      ? []
      : activeTeammates().filter((t) =>
          t.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        ),
  );

  // A new search starts at the first match.
  $effect(() => {
    void query;
    highlighted = 0;
  });

  function pick(id: string) {
    teammateId = id;
    text = text.replace(/@[^\s@]*$/, "").trimEnd(); // the "@ah" becomes the chip
    if (text) text += " ";
    input.focus();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (query !== null && matches.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        highlighted = (highlighted + step + matches.length) % matches.length;
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        pick(matches[highlighted].id);
        return;
      }
    }
    if (event.key === "Enter") {
      onAdd(text, teammateId);
      text = "";
      teammateId = null;
    }
    if (event.key === "Backspace" && text === "" && teammateId) teammateId = null;
  }
</script>

<div class="relative mt-2">
  <div
    class="flex items-center gap-2 rounded-md border border-transparent py-1.5 ps-6 pe-2 hover:border-zinc-200 focus-within:border-blue-500 dark:hover:border-zinc-700"
  >
    {#if teammate}
      <span
        class="flex shrink-0 items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
      >
        <span dir="auto">@{teammate.name}</span>
        <button title="Remove teammate" onclick={() => (teammateId = null)}><X size={12} /></button>
      </span>
    {/if}
    <input
      dir="auto"
      class="min-w-0 flex-1 bg-transparent outline-none placeholder:text-zinc-400"
      placeholder={teammate
        ? "Write the note (press Enter)"
        : "+ Add a team note (@ picks a teammate)"}
      bind:this={input}
      bind:value={text}
      onkeydown={onKeydown}
    />
  </div>

  {#if query !== null}
    <div
      class="absolute start-6 top-full z-20 mt-1 w-64 rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {#each matches as match, i (match.id)}
        <!-- mousedown, not click: the input keeps focus -->
        <button
          dir="auto"
          class={[
            "block w-full rounded px-2 py-1.5 text-start",
            i === highlighted && "bg-zinc-100 dark:bg-zinc-800",
          ]}
          onmousedown={(event) => {
            event.preventDefault();
            pick(match.id);
          }}
        >
          {match.name}
        </button>
      {:else}
        <p class="px-2 py-1.5 text-zinc-500 dark:text-zinc-400">
          No teammate found. Add teammates on the Team screen.
        </p>
      {/each}
    </div>
  {/if}
</div>
