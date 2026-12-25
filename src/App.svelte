<script lang="ts">
  import { onMount } from "svelte";
  import X from "@lucide/svelte/icons/x";
  import Sidebar from "./components/Sidebar.svelte";
  import { app, startApp, updateSettings, type Screen } from "./lib/state.svelte";
  import { applyTheme } from "./lib/theme";
  import { applyZoom, zoomFromKey } from "./lib/zoom";
  import ComingSoon from "./screens/ComingSoon.svelte";
  import Settings from "./screens/Settings.svelte";
  import Tags from "./screens/Tags.svelte";
  import Today from "./screens/Today.svelte";
  import Welcome from "./screens/Welcome.svelte";

  // Screens that are not built yet, and the step that builds them.
  const comingSoon: Record<
    Exclude<Screen, "settings" | "today" | "tags">,
    { title: string; step: string }
  > = {
    reminders: { title: "Reminders", step: "6.8" },
    search: { title: "Search", step: "6.10" },
    brag: { title: "Brag", step: "6.11" },
    team: { title: "Team", step: "6.15" },
    documents: { title: "Documents", step: "6.12" },
    routine: { title: "Routine", step: "6.5" },
  };

  onMount(startApp);

  $effect(() => applyTheme(app.settings.theme));
  $effect(() => {
    applyZoom(app.settings.zoom);
  });

  function onKeydown(event: KeyboardEvent) {
    const zoom = zoomFromKey(app.settings.zoom, event);
    if (zoom === null) return;
    event.preventDefault();
    updateSettings({ zoom });
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if app.status === "welcome"}
  <Welcome />
{:else if app.status === "ready"}
  <div class="flex h-screen">
    <Sidebar />
    <main class="flex-1 overflow-y-auto">
      {#if app.error}
        <div
          class="flex items-start justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          <span dir="auto">{app.error}</span>
          <button title="Close" onclick={() => (app.error = null)}><X size={16} /></button>
        </div>
      {/if}

      {#if app.screen === "today"}
        <Today />
      {:else if app.screen === "tags"}
        <Tags />
      {:else if app.screen === "settings"}
        <Settings />
      {:else}
        <ComingSoon {...comingSoon[app.screen]} />
      {/if}
    </main>
  </div>
{/if}
