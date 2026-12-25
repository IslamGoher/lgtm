// Settings for this computer only. Saved in the app's config folder, never in the vault.
// Linux: ~/.config/io.github.islamgoher.lgtm/settings.json
import { appConfigDir, join } from "@tauri-apps/api/path";
import { ensureDir, readJson, writeJson } from "./files";

export type DeviceSettings = {
  vaultPath: string | null;
};

const defaults: DeviceSettings = {
  vaultPath: null,
};

async function settingsPath(): Promise<string> {
  return join(await appConfigDir(), "settings.json");
}

export async function loadDeviceSettings(): Promise<DeviceSettings> {
  const saved = await readJson<Partial<DeviceSettings>>(await settingsPath(), {});
  return { ...defaults, ...saved };
}

export async function saveDeviceSettings(settings: DeviceSettings): Promise<void> {
  await ensureDir(await appConfigDir());
  await writeJson(await settingsPath(), settings);
}
