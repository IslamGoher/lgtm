<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Entry } from "../lib/types";

  type Priority = Entry["priority"];
  type Props = { value: Priority; onChange: (priority: Priority) => void };
  let { value, onChange }: Props = $props();

  const options: { value: Priority; label: string; dot: string }[] = [
    { value: "high", label: "High", dot: "bg-red-500" },
    { value: "medium", label: "Medium", dot: "bg-amber-500" },
    { value: "low", label: "Low", dot: "bg-blue-500" },
    { value: null, label: "None", dot: "border border-zinc-400" },
  ];

  const current = $derived(options.find((option) => option.value === value) ?? options[3]);
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger
    class={[
      "flex size-6 shrink-0 items-center justify-center rounded hover:bg-zinc-200/60 dark:hover:bg-zinc-800",
      value === null && "opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100",
    ]}
    title="Priority: {current.label}"
  >
    <span class={["size-2.5 rounded-full", current.dot]}></span>
  </DropdownMenu.Trigger>

  <DropdownMenu.Portal>
    <DropdownMenu.Content
      align="end"
      sideOffset={4}
      class="z-50 min-w-32 rounded-md border border-zinc-200 bg-white p-1 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
    >
      {#each options as option (option.label)}
        <DropdownMenu.Item
          class="flex cursor-default items-center gap-2 rounded px-2 py-1.5 outline-none data-highlighted:bg-zinc-100 dark:data-highlighted:bg-zinc-800"
          onSelect={() => onChange(option.value)}
        >
          <span class={["size-2.5 rounded-full", option.dot]}></span>
          {option.label}
        </DropdownMenu.Item>
      {/each}
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
