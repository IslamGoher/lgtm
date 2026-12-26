<script lang="ts">
  import type { Component } from "svelte";
  import FolderOpen from "@lucide/svelte/icons/folder-open";
  import Minus from "@lucide/svelte/icons/minus";
  import Eye from "@lucide/svelte/icons/eye";
  import EyeOff from "@lucide/svelte/icons/eye-off";
  import Monitor from "@lucide/svelte/icons/monitor";
  import Moon from "@lucide/svelte/icons/moon";
  import Plus from "@lucide/svelte/icons/plus";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Sun from "@lucide/svelte/icons/sun";
  import type { Theme } from "../lib/deviceSettings";
  import type { DeviceSettings } from "../lib/deviceSettings";
  import { app, chooseVault, errorMessage, syncNow, updateSettings } from "../lib/state.svelte";
  import { readRemote, saveRemote, sync, type Remote } from "../lib/sync.svelte";
  import { clampZoom, ZOOM_STEP } from "../lib/zoom";

  const themes: { value: Theme; label: string; icon: Component }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  async function toggleSync(on: boolean) {
    await updateSettings({ sync: on });
    if (on) await syncNow(); // check right away that the vault repo works
  }

  // The vault's `origin` remote (repo URL + token), read from its .git folder.
  let remote = $state<Remote | null>(null);
  let showToken = $state(false);
  let remoteMessage = $state("");
  const remoteDisabled = $derived(!app.settings.sync || !remote?.isRepo);

  $effect(() => {
    const path = app.settings.vaultPath;
    if (path) readRemote(path).then((value) => (remote = value));
  });

  async function saveRepo() {
    const path = app.settings.vaultPath;
    if (!path || !remote) return;
    try {
      await saveRemote(path, remote);
      remote = await readRemote(path);
      remoteMessage = "Saved.";
    } catch (e) {
      remoteMessage = errorMessage(e);
    }
  }

  function setMinutes(value: number) {
    const minutes = Math.min(1440, Math.max(1, Math.round(value) || 15));
    updateSettings({ syncMinutes: minutes });
  }

  // Quick capture hotkey: click the button, then press the new keys.
  let recordingHotkey = $state(false);

  function onHotkeyKeydown(event: KeyboardEvent) {
    if (!recordingHotkey) return;
    event.preventDefault();
    if (event.key === "Escape") {
      recordingHotkey = false;
      return;
    }
    if (["Control", "Alt", "Shift", "Meta"].includes(event.key)) return; // wait for the main key
    if (!event.ctrlKey && !event.altKey && !event.metaKey) return; // needs Ctrl, Alt or Super

    const keys = [
      event.ctrlKey && "Control",
      event.altKey && "Alt",
      event.shiftKey && "Shift",
      event.metaKey && "Super",
      event.code.replace(/^Key|^Digit/, ""), // "KeyN" → "N", "Digit1" → "1", "Space"
    ].filter(Boolean);
    recordingHotkey = false;
    updateSettings({ captureHotkey: keys.join("+") });
  }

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
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Startup</h2>
    <label class="mt-3 flex items-center gap-2">
      <input
        type="checkbox"
        class="size-4 accent-blue-600"
        checked={app.settings.startWithComputer}
        onchange={(event) => updateSettings({ startWithComputer: event.currentTarget.checked })}
      />
      Start lgtm when the computer starts
    </label>
  </section>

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
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Quick capture</h2>
    <div class="mt-3 flex items-center justify-between gap-4">
      <span>Hotkey (works from any app)</span>
      <button
        class={[
          "rounded-md border px-3 py-1.5 font-mono text-sm",
          recordingHotkey
            ? "border-blue-500 text-blue-600 dark:text-blue-400"
            : "border-zinc-200 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800",
        ]}
        title="Click, then press the new keys"
        onclick={() => (recordingHotkey = true)}
        onkeydown={onHotkeyKeydown}
        onblur={() => (recordingHotkey = false)}
      >
        {recordingHotkey
          ? "Press the new keys… (Esc to cancel)"
          : app.settings.captureHotkey.replace("Control", "Ctrl")}
      </button>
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
  </section>

  <section class="mt-8">
    <h2 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Sync</h2>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      Syncs the vault with git (add, commit, pull, push). The vault must be a git repo: run git init
      or git clone in it first.
    </p>

    <div class="mt-3 flex items-center justify-between gap-4">
      <label class="flex items-center gap-2">
        <input
          type="checkbox"
          class="size-4 accent-blue-600"
          checked={app.settings.sync}
          onchange={(event) => toggleSync(event.currentTarget.checked)}
        />
        Sync with git
      </label>

      <button
        class="flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        disabled={!app.settings.sync || sync.running}
        onclick={syncNow}
      >
        <RefreshCw size={14} class={sync.running ? "animate-spin" : ""} />
        {sync.running ? "Syncing…" : "Sync now"}
      </button>
    </div>

    <div class={["mt-3 space-y-2 ps-6", !app.settings.sync && "opacity-50"]}>
      {@render option("syncOnOpen", "When the app opens")}
      {@render option("syncOnClose", "When you quit the app (tray → Quit)")}
      <div class="flex items-center gap-2">
        {@render option("syncOnTimer", "Every")}
        <input
          type="number"
          min="1"
          max="1440"
          class="w-16 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 text-sm outline-none focus:border-blue-500 disabled:opacity-50 dark:border-zinc-700"
          disabled={!app.settings.sync || !app.settings.syncOnTimer}
          value={app.settings.syncMinutes}
          onchange={(event) => setMinutes(event.currentTarget.valueAsNumber)}
        />
        minutes
      </div>
    </div>

    <div class={["mt-6", remoteDisabled && "opacity-50"]}>
      <h3 class="text-sm font-medium text-zinc-500 dark:text-zinc-400">Remote (origin)</h3>
      {#if remote && !remote.isRepo}
        <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          The vault folder is not a git repo yet. Run git init or git clone in it.
        </p>
      {/if}

      {#if remote}
        <label class="mt-3 block text-sm">
          Repo URL
          <input
            class="mt-1 w-full rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 font-mono text-sm outline-none focus:border-blue-500 dark:border-zinc-700"
            placeholder="https://github.com/you/lgtm-vault.git"
            disabled={remoteDisabled}
            bind:value={remote.url}
            oninput={() => (remoteMessage = "")}
          />
        </label>

        <label class="mt-3 block text-sm">
          Token
          <div class="mt-1 flex items-center gap-2">
            <input
              type={showToken ? "text" : "password"}
              class="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 font-mono text-sm outline-none focus:border-blue-500 disabled:opacity-50 dark:border-zinc-700"
              placeholder={remote.isSsh
                ? "Only for https:// URLs (SSH uses your SSH key)"
                : "Personal access token"}
              disabled={remoteDisabled || remote.isSsh}
              bind:value={remote.token}
              oninput={() => (remoteMessage = "")}
            />
            <button
              class="shrink-0 rounded p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-800"
              title={showToken ? "Hide token" : "Show token"}
              disabled={remoteDisabled || remote.isSsh}
              onclick={() => (showToken = !showToken)}
            >
              {#if showToken}<EyeOff size={15} />{:else}<Eye size={15} />{/if}
            </button>
          </div>
        </label>

        <div class="mt-3 flex items-center gap-3">
          <button
            class="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            disabled={remoteDisabled}
            onclick={saveRepo}
          >
            Save
          </button>
          <span class="text-sm whitespace-pre-line text-zinc-500 dark:text-zinc-400">
            {remoteMessage}
          </span>
        </div>
        <p class="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Saved only in the vault's .git/config, never in the vault files.
        </p>
      {/if}
    </div>
  </section>
</div>

{#snippet option(key: keyof DeviceSettings, label: string)}
  <label class="flex items-center gap-2">
    <input
      type="checkbox"
      class="size-4 accent-blue-600"
      disabled={!app.settings.sync}
      checked={app.settings[key] === true}
      onchange={(event) => updateSettings({ [key]: event.currentTarget.checked })}
    />
    {label}
  </label>
{/snippet}
