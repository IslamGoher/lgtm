<script lang="ts">
  import { onMount, untrack } from "svelte";
  import X from "@lucide/svelte/icons/x";
  import { getCurrentWindow } from "@tauri-apps/api/window";
  import { ask } from "@tauri-apps/plugin-dialog";
  import Sidebar from "./components/Sidebar.svelte";
  import {
    app,
    errorMessage,
    showError,
    startApp,
    syncNow,
    updateSettings,
    type Screen,
  } from "./lib/state.svelte";
  import { sync, syncVault } from "./lib/sync.svelte";
  import { applyTheme } from "./lib/theme";
  import { startToday } from "./lib/routine.svelte";
  import { applyZoom, zoomFromKey } from "./lib/zoom";
  import ComingSoon from "./screens/ComingSoon.svelte";
  import Routine from "./screens/Routine.svelte";
  import Settings from "./screens/Settings.svelte";
  import Tags from "./screens/Tags.svelte";
  import Today from "./screens/Today.svelte";
  import Welcome from "./screens/Welcome.svelte";

  // Screens that are not built yet, and the step that builds them.
  const comingSoon: Record<
    Exclude<Screen, "settings" | "today" | "tags" | "routine">,
    { title: string; step: string }
  > = {
    reminders: { title: "Reminders", step: "6.8" },
    search: { title: "Search", step: "6.10" },
    brag: { title: "Brag", step: "6.11" },
    team: { title: "Team", step: "6.15" },
    documents: { title: "Documents", step: "6.12" },
  };

  onMount(() => {
    startApp();
    getCurrentWindow().onCloseRequested(syncBeforeClose);
  });

  /** Push the vault before the window closes. If that fails, ask before closing. */
  async function syncBeforeClose(event: { preventDefault: () => void }) {
    const path = app.settings.vaultPath;
    const { sync: on, syncOnClose } = app.settings;
    if (!on || !syncOnClose || !path || sync.stopped || app.status !== "ready") return;
    try {
      await syncVault(path);
    } catch (e) {
      const yes = await ask(`${errorMessage(e)}\n\nClose anyway?`, {
        title: "Sync failed",
        kind: "warning",
      });
      if (!yes) {
        event.preventDefault();
        showError(e);
      }
    }
  }

  // Sync every N minutes while the app is open. A conflict (sync.stopped) pauses it.
  $effect(() => {
    const { sync: on, syncOnTimer, syncMinutes } = app.settings;
    if (app.status !== "ready" || !on || !syncOnTimer) return;
    const timer = setInterval(() => {
      if (!sync.stopped) syncNow();
    }, syncMinutes * 60_000);
    return () => clearInterval(timer);
  });

  // When a vault is open: make today's page from the routine, and check every minute for a new day.
  $effect(() => {
    if (app.status !== "ready") return;
    untrack(startToday);
    const timer = setInterval(startToday, 60_000);
    return () => clearInterval(timer);
  });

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
      {:else if app.screen === "routine"}
        <Routine />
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
