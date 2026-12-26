<script lang="ts">
  // The teammate chip on a team note. Click it to pick another teammate, or none.
  import Check from "@lucide/svelte/icons/check";
  import { DropdownMenu } from "bits-ui";
  import { activeTeammates, findTeammate } from "../lib/teammates.svelte";

  type Props = { value: string | null; onChange: (teammateId: string | null) => void };
  let { value, onChange }: Props = $props();

  const current = $derived(findTeammate(value));
  // Active teammates, plus a removed one this note still has (so it shows as picked).
  const teammates = $derived([...activeTeammates(), ...(current?.removed ? [current] : [])]);

  const item =
    "flex cursor-default items-center gap-2 rounded px-2 py-1.5 outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800";
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    class={[
      "max-w-40 shrink-0 truncate rounded px-1.5 py-0.5 text-xs",
      current
        ? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
        : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800",
    ]}
    title="Teammate"
  >
    <span dir="auto">@{current?.name ?? "nobody"}</span>
  </DropdownMenu.Trigger>

  <DropdownMenu.Portal>
    <DropdownMenu.Content
      align="start"
      sideOffset={4}
      class="z-50 max-h-72 min-w-44 overflow-y-auto rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {#each teammates as teammate (teammate.id)}
        <DropdownMenu.Item class={item} onSelect={() => onChange(teammate.id)}>
          <span dir="auto" class="flex-1">{teammate.name}</span>
          {#if teammate.id === value}<Check size={14} />{/if}
        </DropdownMenu.Item>
      {/each}
      <DropdownMenu.Item
        class={[item, "text-zinc-500 dark:text-zinc-400"]}
        onSelect={() => onChange(null)}
      >
        <span class="flex-1">Nobody</span>
        {#if !current}<Check size={14} />{/if}
      </DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
