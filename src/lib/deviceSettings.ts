// Settings for this computer only. Saved in the app's config folder, never in the vault.
// Linux: ~/.config/io.github.islamgoher.lgtm/settings.json
import { appConfigDir, join } from "@tauri-apps/api/path";
import { ensureDir, readJson, writeJson } from "./files";

export type Theme = "light" | "dark" | "system";

export type DeviceSettings = {
  startWithComputer: boolean; // start lgtm when the computer starts (see autostart.ts)
  vaultPath: string | null;
  theme: Theme;
  zoom: number; // 1 = 100%
  sync: boolean; // sync the vault with git (see sync.svelte.ts); turns all options below on/off
  syncOnOpen: boolean;
  syncOnClose: boolean;
  syncOnTimer: boolean;
  syncMinutes: number; // how often, when syncOnTimer is on
  captureHotkey: string; // global hotkey for quick capture, e.g. "Control+Alt+Space"
};

export const defaultSettings: DeviceSettings = {
  startWithComputer: true,
  vaultPath: null,
  theme: "system",
  zoom: 1,
  sync: false,
  syncOnOpen: true,
  syncOnClose: true,
  syncOnTimer: true,
  syncMinutes: 15,
  captureHotkey: "Control+Alt+Space",
};

async function settingsPath(): Promise<string> {
  return join(await appConfigDir(), "settings.json");
}

export async function loadDeviceSettings(): Promise<DeviceSettings> {
  const saved = await readJson<Partial<DeviceSettings>>(await settingsPath(), {});
  return { ...defaultSettings, ...saved };
}

export async function saveDeviceSettings(settings: DeviceSettings): Promise<void> {
  await ensureDir(await appConfigDir());
  await writeJson(await settingsPath(), settings);
}
