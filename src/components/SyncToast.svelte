<script lang="ts">
  // A small note at the top right while the vault syncs, and for 3 seconds after it finishes.
  // A conflict shows a red note that stays until you close it. Other sync errors show in the red bar.
  import Check from "@lucide/svelte/icons/check";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
  import X from "@lucide/svelte/icons/x";
  import { syncNow } from "../lib/state.svelte";
  import { sync } from "../lib/sync.svelte";

  let showFinished = $state(false);

  // lastSync changes only when a sync finishes well.
  $effect(() => {
    if (!sync.lastSync) return;
    showFinished = true;
    const timer = setTimeout(() => (showFinished = false), 3000);
    return () => clearTimeout(timer);
  });
</script>

<!-- Quitting has its own popup. -->
{#if !sync.quitting && (sync.running || sync.showConflict || showFinished)}
  <div class="fixed top-4 right-4 z-40 text-sm">
    {#if sync.running}
      <div
        class="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
      >
        <RefreshCw size={16} class="animate-spin text-zinc-500" />
        Syncing…
      </div>
    {:else if sync.showConflict}
      <div
        class="flex w-80 items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800 shadow-lg dark:border-red-900 dark:bg-red-950 dark:text-red-200"
      >
        <TriangleAlert size={16} class="mt-0.5 shrink-0" />
        <div class="flex-1">
          <p class="font-medium">Sync stopped: conflict</p>
          <p class="mt-1">
            Your changes conflict with the remote. Fix it in the vault folder with git, then press
            Sync now.
          </p>
          <button
            class="mt-2 rounded border border-red-300 px-2 py-1 font-medium hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900"
            onclick={syncNow}
          >
            Sync now
          </button>
        </div>
        <button title="Close" onclick={() => (sync.showConflict = false)}><X size={16} /></button>
      </div>
    {:else}
      <div
        class="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
      >
        <Check size={16} class="text-green-600" />
        Sync finished
      </div>
    {/if}
  </div>
{/if}
