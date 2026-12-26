<script lang="ts">
  import type { Component } from "svelte";
  import Bell from "@lucide/svelte/icons/bell";
  import CalendarCheck from "@lucide/svelte/icons/calendar-check";
  import FileText from "@lucide/svelte/icons/file-text";
  import Repeat from "@lucide/svelte/icons/repeat";
  import Search from "@lucide/svelte/icons/search";
  import Settings from "@lucide/svelte/icons/settings";
  import Star from "@lucide/svelte/icons/star";
  import Tag from "@lucide/svelte/icons/tag";
  import Users from "@lucide/svelte/icons/users";
  import { app, type Screen } from "../lib/state.svelte";
  import { sync } from "../lib/sync.svelte";

  type Item = { screen: Screen; label: string; icon: Component };

  const mainItems: Item[] = [
    { screen: "today", label: "Today", icon: CalendarCheck },
    { screen: "reminders", label: "Reminders", icon: Bell },
    { screen: "search", label: "Search", icon: Search },
    { screen: "brag", label: "Brag", icon: Star },
    { screen: "team", label: "Team", icon: Users },
    { screen: "documents", label: "Documents", icon: FileText },
  ];

  const setupItems: Item[] = [
    { screen: "routine", label: "Routine", icon: Repeat },
    { screen: "tags", label: "Tags", icon: Tag },
    { screen: "settings", label: "Settings", icon: Settings },
  ];
</script>

{#snippet navItem(item: Item)}
  <button
    class={[
      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm",
      app.screen === item.screen
        ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
        : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
    ]}
    onclick={() => (app.screen = item.screen)}
  >
    <item.icon size={16} />
    {item.label}
  </button>
{/snippet}

<nav
  class="flex w-52 shrink-0 flex-col gap-0.5 border-r border-zinc-200 bg-zinc-50 p-3 select-none print:hidden dark:border-zinc-800 dark:bg-zinc-900"
>
  <div class="mb-3 px-2.5 pt-1 text-lg font-semibold tracking-tight">lgtm</div>

  {#each mainItems as item (item.screen)}
    {@render navItem(item)}
  {/each}

  <hr class="my-2 border-zinc-200 dark:border-zinc-800" />

  {#each setupItems as item (item.screen)}
    {@render navItem(item)}
  {/each}

  {#if app.settings.sync}
    <div class="mt-auto px-2.5 text-xs text-zinc-500 dark:text-zinc-400">
      {#if sync.running}
        Syncing…
      {:else if sync.stopped}
        <span class="text-red-600 dark:text-red-400">Sync stopped</span>
      {:else if sync.lastSync}
        Synced at {sync.lastSync.toLocaleTimeString(undefined, { timeStyle: "short" })}
      {/if}
    </div>
  {/if}
</nav>
