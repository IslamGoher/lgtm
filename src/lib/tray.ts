// The tray icon, the quick capture window and its hotkey, and quitting the app.
// Closing the main window only hides it (the app keeps running in the tray). Quit really exits.
import { defaultWindowIcon } from "@tauri-apps/api/app";
import { Menu } from "@tauri-apps/api/menu";
import { TrayIcon } from "@tauri-apps/api/tray";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { emitTo } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { ask } from "@tauri-apps/plugin-dialog";
import { register, unregisterAll } from "@tauri-apps/plugin-global-shortcut";
import { exit } from "@tauri-apps/plugin-process";
import { app, errorMessage, showError } from "./state.svelte";
import { sync, syncVault } from "./sync.svelte";
import { activeTeammates } from "./teammates.svelte";

export const CAPTURE_WIDTH = 560;
export const CAPTURE_HEIGHT = 60;

/** What quick capture sends to the main window. */
export type Capture = { kind: "todo" | "team"; text: string; teammateId: string | null };

export async function setupTray(): Promise<void> {
  // A page reload (in development) would make a second icon. Throws when there is none: fine.
  await TrayIcon.removeById("main").catch(() => {});
  const menu = await Menu.new({
    items: [
      { id: "open", text: "Open lgtm", action: showMainWindow },
      { id: "capture", text: "Quick capture", action: openQuickCapture },
      { item: "Separator" },
      { id: "quit", text: "Quit", action: quitApp },
    ],
  });
  await TrayIcon.new({
    id: "main",
    icon: (await defaultWindowIcon()) ?? undefined,
    tooltip: "lgtm",
    menu,
    showMenuOnLeftClick: false,
    action: (event) => {
      if (event.type === "Click" && event.button === "Left") showMainWindow();
    },
  });
}

/** Closing the main window hides it to the tray. */
export function hideOnClose(): void {
  getCurrentWindow().onCloseRequested(async (event) => {
    event.preventDefault();
    if (sync.quitting) return; // keep the "Syncing before quit" popup on screen
    await getCurrentWindow().hide();
  });
}

export async function showMainWindow(): Promise<void> {
  const window = getCurrentWindow();
  await window.show();
  await window.unminimize();
  await window.setFocus();
}

/** Make the quick capture window once, hidden, so the hotkey can show it right away. */
export async function createQuickCapture(): Promise<void> {
  // After a page reload (in development) the window is still there.
  if (await WebviewWindow.getByLabel("capture")) return;
  new WebviewWindow("capture", {
    url: "index.html?capture",
    title: "Quick capture",
    width: CAPTURE_WIDTH,
    height: CAPTURE_HEIGHT,
    resizable: false,
    decorations: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    visible: false,
  });
}

/** Show the quick capture window, with the current theme, zoom and teammates (for @). */
export async function openQuickCapture(): Promise<void> {
  const { theme, zoom } = app.settings;
  const teammates = activeTeammates().map(({ id, name }) => ({ id, name }));
  await emitTo("capture", "show-capture", { theme, zoom, teammates });
}

/** Use a new global hotkey for quick capture, e.g. "Control+Alt+Space". */
export async function setCaptureHotkey(hotkey: string): Promise<void> {
  try {
    await unregisterAll();
    await register(hotkey, (event) => {
      if (event.state === "Pressed") openQuickCapture();
    });
  } catch (e) {
    showError(`Could not use the quick capture hotkey ${hotkey}. Another app may use it.`);
  }
}

/**
 * Tray → Quit: sync first (if that option is on) with a popup, then exit. If sync fails, ask first.
 */
export async function quitApp(): Promise<void> {
  if (sync.quitting) return; // already syncing before quit
  const path = app.settings.vaultPath;
  const { sync: on, syncOnClose } = app.settings;
  if (on && syncOnClose && path && !sync.stopped && app.status === "ready") {
    sync.quitting = true;
    await showMainWindow();
    try {
      await syncVault(path, true);
    } catch (e) {
      sync.quitting = false;
      const yes = await ask(`${errorMessage(e)}\n\nQuit anyway?`, {
        title: "Sync failed",
        kind: "warning",
      });
      if (!yes) {
        showError(e);
        return;
      }
    }
  }
  await exit(0);
}
