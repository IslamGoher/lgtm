<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import Check from "@lucide/svelte/icons/check";
  import TagIcon from "@lucide/svelte/icons/tag";
  import { app } from "../lib/state.svelte";
  import { activeTags, tagColorClasses } from "../lib/tags.svelte";

  type Props = { selectedIds: string[]; onToggle: (tagId: string) => void };
  let { selectedIds, onToggle }: Props = $props();

  // Active tags, plus removed tags this entry still has (so you can untick them).
  const tags = $derived([
    ...activeTags(),
    ...(app.vault?.tags.filter((tag) => tag.removed && selectedIds.includes(tag.id)) ?? []),
  ]);
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    class="shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 hover:text-zinc-700 data-[state=open]:opacity-100 dark:hover:text-zinc-200"
    title="Tags"
  >
    <TagIcon size={15} />
  </DropdownMenu.Trigger>

  <DropdownMenu.Portal>
    <DropdownMenu.Content
      align="end"
      sideOffset={4}
      class="z-50 max-h-72 min-w-44 overflow-y-auto rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {#each tags as tag (tag.id)}
        <DropdownMenu.Item
          class="flex cursor-default items-center gap-2 rounded px-2 py-1.5 outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800"
          closeOnSelect={false}
          onSelect={() => onToggle(tag.id)}
        >
          <span class={["size-2.5 shrink-0 rounded-full", tagColorClasses[tag.color].dot]}></span>
          <span dir="auto" class="flex-1">{tag.name}</span>
          {#if selectedIds.includes(tag.id)}<Check size={14} />{/if}
        </DropdownMenu.Item>
      {:else}
        <p class="px-2 py-1.5 text-zinc-500 dark:text-zinc-400">No tags yet.</p>
      {/each}

      <DropdownMenu.Separator class="my-1 h-px bg-zinc-200 dark:bg-zinc-700" />
      <DropdownMenu.Item
        class="cursor-default rounded px-2 py-1.5 text-zinc-500 outline-none data-highlighted:bg-zinc-100 dark:text-zinc-400 dark:data-highlighted:bg-zinc-800"
        onSelect={() => (app.screen = "tags")}
      >
        Manage tags…
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
