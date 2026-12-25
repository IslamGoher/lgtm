<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import { tagColorClasses } from "../lib/tags.svelte";
  import { TAG_COLORS, type TagColor } from "../lib/types";

  type Props = { value: TagColor; onChange: (color: TagColor) => void };
  let { value, onChange }: Props = $props();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    class="flex size-7 shrink-0 items-center justify-center rounded hover:bg-zinc-100 dark:hover:bg-zinc-800"
    title="Color"
  >
    <span class={["size-3 rounded-full", tagColorClasses[value].dot]}></span>
  </DropdownMenu.Trigger>

  <DropdownMenu.Portal>
    <DropdownMenu.Content
      align="start"
      sideOffset={4}
      class="z-50 grid grid-cols-4 gap-1 rounded-md border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {#each TAG_COLORS as color (color)}
        <DropdownMenu.Item
          class={[
            "flex size-7 items-center justify-center rounded outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800",
            color === value && "ring-1 ring-zinc-400",
          ]}
          title={color}
          onSelect={() => onChange(color)}
        >
          <span class={["size-3 rounded-full", tagColorClasses[color].dot]}></span>
        </DropdownMenu.Item>
      {/each}
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
