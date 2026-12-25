<script lang="ts">
  import { onMount } from "svelte";
  import { homeDir } from "@tauri-apps/api/path";
  import { ask, open } from "@tauri-apps/plugin-dialog";
  import {
    loadDeviceSettings,
    saveDeviceSettings,
    type DeviceSettings,
  } from "./lib/deviceSettings";
  import { createVault, isVault, loadVault } from "./lib/vault";
  import type { VaultData } from "./lib/types";
  import Welcome from "./screens/Welcome.svelte";

  let status = $state<"loading" | "welcome" | "ready">("loading");
  let error = $state<string | null>(null);
  let vault = $state<VaultData | null>(null);
  let settings: DeviceSettings = { vaultPath: null };

  onMount(async () => {
    try {
      settings = await loadDeviceSettings();
    } catch (e) {
      error = errorMessage(e);
    }
    if (settings.vaultPath) await openVault(settings.vaultPath);
    else status = "welcome";
  });

  async function openVault(path: string) {
    try {
      vault = await loadVault(path);
      error = null;
      status = "ready";
    } catch (e) {
      error = errorMessage(e);
      status = "welcome";
    }
  }

  async function chooseVault() {
    const path = await open({ directory: true, title: "Choose your vault folder" });
    if (!path) return;

    try {
      if (!path.startsWith(await homeDir())) {
        error = "Please choose a folder inside your home folder.";
        return;
      }
      if (!(await isVault(path))) {
        const yes = await ask(`Create a new lgtm vault in this folder?\n\n${path}`, {
          title: "New vault",
          kind: "info",
        });
        if (!yes) return;
        await createVault(path);
      }
      settings.vaultPath = path;
      await saveDeviceSettings(settings);
    } catch (e) {
      error = errorMessage(e);
      return;
    }
    await openVault(path);
  }

  function errorMessage(e: unknown): string {
    return e instanceof Error ? e.message : String(e);
  }
</script>

{#if status === "welcome"}
  <Welcome {error} onChoose={chooseVault} />
{:else if status === "ready" && vault}
  <!-- Temporary screen until step 6.2 adds the sidebar and real screens. -->
  <main class="flex h-screen items-center justify-center bg-zinc-50 p-8 text-zinc-900">
    <div class="text-center">
      <h1 class="text-3xl font-semibold tracking-tight">lgtm</h1>
      <p dir="auto" class="mt-3 text-zinc-600">Vault: {vault.path}</p>
      <p class="mt-1 text-sm text-zinc-500">Pages: {Object.keys(vault.pages).length}</p>
      <button class="mt-6 text-sm text-blue-600 hover:underline" onclick={chooseVault}>
        Choose another folder
      </button>
    </div>
  </main>
{/if}
