<script lang="ts">
  // The quick capture window. It is made once, hidden, when lgtm starts (see tray.ts).
  // The hotkey shows it. It sends the text to the main window, which adds it to today's page.
  import { onMount } from "svelte";
  import { emitTo, listen } from "@tauri-apps/api/event";
  import { LogicalPosition, LogicalSize } from "@tauri-apps/api/dpi";
  import { getCurrentWindow, primaryMonitor } from "@tauri-apps/api/window";
  import type { Theme } from "../lib/deviceSettings";
  import { applyTheme } from "../lib/theme";
  import { CAPTURE_HEIGHT, CAPTURE_WIDTH } from "../lib/tray";
  import { applyZoom } from "../lib/zoom";

  let text = $state("");
  let input: HTMLInputElement;
  const window = getCurrentWindow();

  onMount(() => {
    // The main window asks to show this window, with the current theme and zoom.
    listen<{ theme: Theme; zoom: number }>("show-capture", async (event) => {
      const { theme, zoom } = event.payload;
      applyTheme(theme);
      await applyZoom(zoom);
      await placeWindow(zoom);
      await window.show();
      await window.setFocus();
      input.focus();
    });
    // Clicking outside the window hides it, like Esc.
    window.onFocusChanged(({ payload: focused }) => {
      if (!focused) hide();
    });
    // Alt+F4 hides it too, so the hotkey can show it again.
    window.onCloseRequested((event) => {
      event.preventDefault();
      hide();
    });
  });

  /** Size the window for the zoom, and put it in the middle of the main screen. */
  async function placeWindow(zoom: number) {
    const width = CAPTURE_WIDTH * zoom;
    const height = CAPTURE_HEIGHT * zoom;
    await window.setSize(new LogicalSize(width, height));
    // window.center() does not work on a window that was never shown, so do it by hand.
    const screen = await primaryMonitor();
    if (!screen) return;
    const area = screen.size.toLogical(screen.scaleFactor);
    const start = screen.position.toLogical(screen.scaleFactor);
    const x = start.x + (area.width - width) / 2;
    const y = start.y + (area.height - height) / 2;
    await window.setPosition(new LogicalPosition(x, y));
  }

  async function hide() {
    text = "";
    await window.hide();
  }

  async function onKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Escape") await hide();
    if (event.key === "Enter" && text.trim()) {
      await emitTo("main", "quick-capture", text.trim());
      await hide();
    }
  }
</script>

<div
  class="flex h-screen items-center gap-3 border border-black bg-white px-4 dark:border-zinc-300 dark:bg-zinc-900"
>
  <span class="size-4 shrink-0 rounded border border-zinc-300 dark:border-zinc-600"></span>
  <input
    dir="auto"
    class="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-zinc-400"
    placeholder="Add a to-do to today (Enter to add, Esc to close)"
    bind:this={input}
    bind:value={text}
    onkeydown={onKeydown}
  />
</div>
