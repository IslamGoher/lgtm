<script lang="ts">
  import type { Component } from "svelte";
  import FolderOpen from "@lucide/svelte/icons/folder-open";
  import Minus from "@lucide/svelte/icons/minus";
  import Monitor from "@lucide/svelte/icons/monitor";
  import Moon from "@lucide/svelte/icons/moon";
  import Plus from "@lucide/svelte/icons/plus";
  import Sun from "@lucide/svelte/icons/sun";
  import type { Theme } from "../lib/deviceSettings";
  import { app, chooseVault, updateSettings } from "../lib/state.svelte";
  import { clampZoom, ZOOM_STEP } from "../lib/zoom";

  const themes: { value: Theme; label: string; icon: Component }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  function changeZoom(step: number) {
    updateSettings({ zoom: clampZoom(app.settings.zoom + step) });
  }
</script>

<div class="max-w-2xl p-8">
  <h1 class="text-2xl font-semibold tracking-tight">Settings</h1>
  <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
    These settings are saved on this computer only.
  </p>

  <section class="mt-8">
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Appearance</h2>

    <div class="mt-3 flex items-center justify-between">
      <span>Theme</span>
      <div class="flex rounded-md border border-zinc-200 p-0.5 dark:border-zinc-700">
        {#each themes as theme (theme.value)}
          <button
            class={[
              "flex items-center gap-1.5 rounded px-3 py-1 text-sm",
              app.settings.theme === theme.value
                ? "bg-blue-600 text-white"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
            ]}
            onclick={() => updateSettings({ theme: theme.value })}
          >
            <theme.icon size={14} />
            {theme.label}
          </button>
        {/each}
      </div>
    </div>

    <div class="mt-4 flex items-center justify-between">
      <div>
        <span>Zoom</span>
        <p class="text-xs text-zinc-500 dark:text-zinc-400">Shortcuts: Ctrl + / Ctrl − / Ctrl 0</p>
      </div>
      <div class="flex items-center gap-1">
        <button
          class="rounded-md border border-zinc-200 p-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          title="Zoom out"
          onclick={() => changeZoom(-ZOOM_STEP)}
        >
          <Minus size={14} />
        </button>
        <button
          class="w-16 rounded-md py-1 text-sm tabular-nums hover:bg-zinc-100 dark:hover:bg-zinc-800"
          title="Reset to 100%"
          onclick={() => updateSettings({ zoom: 1 })}
        >
          {Math.round(app.settings.zoom * 100)}%
        </button>
        <button
          class="rounded-md border border-zinc-200 p-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          title="Zoom in"
          onclick={() => changeZoom(ZOOM_STEP)}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  </section>

  <section class="mt-8">
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Vault</h2>
    <div class="mt-3 flex items-center justify-between gap-4">
      <span dir="auto" class="truncate font-mono text-sm">{app.settings.vaultPath}</span>
      <button
        class="flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        onclick={chooseVault}
      >
        <FolderOpen size={14} />
        Change folder
      </button>
    </div>
    {#if app.error}
      <p
        dir="auto"
        class="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
      >
        {app.error}
      </p>
    {/if}
  </section>
</div>
