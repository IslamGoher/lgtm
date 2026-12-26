<script lang="ts">
  import { onMount, untrack } from "svelte";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import X from "@lucide/svelte/icons/x";
  import { listen } from "@tauri-apps/api/event";
  import ReminderToast from "./components/ReminderToast.svelte";
  import Sidebar from "./components/Sidebar.svelte";
  import SyncToast from "./components/SyncToast.svelte";
  import { applyAutostart } from "./lib/autostart";
  import { addTeamNote, addTodo } from "./lib/pages.svelte";
  import { app, showError, startApp, syncNow, updateSettings } from "./lib/state.svelte";
  import { checkReminders, setupReminderButtons } from "./lib/reminders.svelte";
  import { sync } from "./lib/sync.svelte";
  import {
    type Capture,
    createQuickCapture,
    hideOnClose,
    quitApp,
    setCaptureHotkey,
    setupTray,
  } from "./lib/tray";
  import { applyTheme } from "./lib/theme";
  import { startToday } from "./lib/routine.svelte";
  import { applyZoom, zoomFromKey } from "./lib/zoom";
  import Brag from "./screens/Brag.svelte";
  import Documents from "./screens/Documents.svelte";
  import Reminders from "./screens/Reminders.svelte";
  import Routine from "./screens/Routine.svelte";
  import Search from "./screens/Search.svelte";
  import Settings from "./screens/Settings.svelte";
  import Team from "./screens/Team.svelte";
  import Tags from "./screens/Tags.svelte";
  import Today from "./screens/Today.svelte";
  import Welcome from "./screens/Welcome.svelte";

  onMount(() => {
    startApp();
    setupTray().catch(showError);
    createQuickCapture().catch(showError);
    setupReminderButtons().catch(showError);
    hideOnClose();
    // Quick capture sends its to-do or team note here, so only this window writes the vault files.
    const stopListening = listen<Capture>("quick-capture", ({ payload }) =>
      payload.kind === "team"
        ? addTeamNote(app.today, payload.text, payload.teammateId)
        : addTodo(payload.text),
    );
    return () => stopListening.then((stop) => stop());
  });

  $effect(() => {
    setCaptureHotkey(app.settings.captureHotkey);
  });

  // Waits for startApp, so it uses the saved setting, not the default.
  $effect(() => {
    if (app.started) applyAutostart(app.settings.startWithComputer).catch(showError);
  });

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
  // Wait for the sync on open first: the pull may bring today's page from another computer.
  $effect(() => {
    if (app.status !== "ready" || !app.started) return;
    untrack(startToday);
    const timer = setInterval(startToday, 60_000);
    return () => clearInterval(timer);
  });

  // Ring reminders: now (one whose time passed while the app was closed), then every second, so each
  // rings on time. A check only compares numbers, so it costs almost nothing.
  $effect(() => {
    if (app.status !== "ready" || !app.started) return;
    untrack(checkReminders);
    const timer = setInterval(checkReminders, 1000);
    return () => clearInterval(timer);
  });

  $effect(() => applyTheme(app.settings.theme));
  $effect(() => {
    applyZoom(app.settings.zoom);
  });

  function onKeydown(event: KeyboardEvent) {
    // Ctrl+Q (Cmd+Q on Mac) quits, like the tray's Quit.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "q") {
      event.preventDefault();
      quitApp();
      return;
    }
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
  <!-- inert: nothing can be clicked or typed while syncing before quit -->
  <!-- print: the page grows to its full height, so every part of it is printed -->
  <div class="flex h-screen print:block print:h-auto" inert={sync.quitting}>
    <Sidebar />
    <main class="flex-1 overflow-y-auto print:overflow-visible">
      {#if app.error}
        <div
          class="flex items-start justify-between gap-3 print:hidden border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          <span dir="auto">{app.error}</span>
          <button title="Close" onclick={() => (app.error = null)}><X size={16} /></button>
        </div>
      {/if}

      {#if app.screen === "today"}
        <Today />
      {:else if app.screen === "reminders"}
        <Reminders />
      {:else if app.screen === "search"}
        <Search />
      {:else if app.screen === "brag"}
        <Brag />
      {:else if app.screen === "documents"}
        <Documents />
      {:else if app.screen === "routine"}
        <Routine />
      {:else if app.screen === "tags"}
        <Tags />
      {:else if app.screen === "settings"}
        <Settings />
      {:else if app.screen === "team"}
        <Team />
      {/if}
    </main>
  </div>
{/if}

<!-- Notes at the top right: sync first, then ringing reminders. -->
<div class="fixed top-4 right-4 z-40 flex flex-col items-end gap-2 print:hidden">
  <SyncToast />
  <ReminderToast />
</div>

{#if sync.quitting}
  <!-- No close button and no Esc: it goes away when the sync ends (then the app quits). -->
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <div
      class="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white px-6 py-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
    >
      <RefreshCw size={18} class="animate-spin text-zinc-500" />
      <div>
        <p class="font-medium">Syncing before quit…</p>
        <p class="text-sm text-zinc-500">lgtm will close when it is done.</p>
      </div>
    </div>
  </div>
{/if}
