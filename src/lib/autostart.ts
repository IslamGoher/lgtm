// Start lgtm when the computer starts: turns the system's autostart on or off to match the
// startWithComputer setting. Linux: ~/.config/autostart/lgtm.desktop. macOS: a Launch Agent.
import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart";

export async function applyAutostart(on: boolean): Promise<void> {
  if (import.meta.env.DEV) return; // the debug build (tauri dev) must not start at every login
  if (on === (await isEnabled())) return;
  if (on) await enable();
  else await disable();
}
