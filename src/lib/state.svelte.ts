// The app's shared state, and the actions that change it.
// Screens import `app` to read state, and call these functions to change it.
import { homeDir } from "@tauri-apps/api/path";
import { ask, open } from "@tauri-apps/plugin-dialog";
import {
  defaultSettings,
  loadDeviceSettings,
  saveDeviceSettings,
  type DeviceSettings,
} from "./deviceSettings";
import { todayKey } from "./dates";
import { createVault, isVault, loadVault } from "./vault";
import type { VaultData } from "./types";

export type Screen =
  | "today"
  | "reminders"
  | "search"
  | "brag"
  | "team"
  | "documents"
  | "routine"
  | "tags"
  | "settings";

export const app = $state({
  status: "loading" as "loading" | "welcome" | "ready",
  error: null as string | null,
  screen: "today" as Screen,
  today: todayKey(), // today's page date; updated when the date changes (see startToday)
  settings: { ...defaultSettings } as DeviceSettings,
  vault: null as VaultData | null,
});

/** Load this computer's settings, then open the saved vault (if any). */
export async function startApp(): Promise<void> {
  try {
    app.settings = await loadDeviceSettings();
  } catch (e) {
    app.error = errorMessage(e);
  }
  if (app.settings.vaultPath) await openVault(app.settings.vaultPath);
  else app.status = "welcome";
}

export async function openVault(path: string): Promise<void> {
  try {
    app.vault = await loadVault(path);
    app.error = null;
    app.status = "ready";
  } catch (e) {
    app.error = errorMessage(e);
    app.status = "welcome";
  }
}

/** Ask the user for a vault folder. Creates a new vault there if needed, then opens it. */
export async function chooseVault(): Promise<void> {
  const path = await open({ directory: true, title: "Choose your vault folder" });
  if (!path) return;

  try {
    if (!path.startsWith(await homeDir())) {
      app.error = "Please choose a folder inside your home folder.";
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
    await updateSettings({ vaultPath: path });
  } catch (e) {
    app.error = errorMessage(e);
    return;
  }
  await openVault(path);
}

/** Change some settings and save them on this computer. */
export async function updateSettings(change: Partial<DeviceSettings>): Promise<void> {
  Object.assign(app.settings, change);
  await saveDeviceSettings($state.snapshot(app.settings));
}

/** Show an error to the user (in the red bar at the top of the window). */
export function showError(e: unknown): void {
  app.error = errorMessage(e);
}

function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
