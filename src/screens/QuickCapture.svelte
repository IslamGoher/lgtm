<script lang="ts">
  // The quick capture window. It is made once, hidden, when lgtm starts (see tray.ts).
  // The hotkey shows it. It sends the text to the main window, which adds it to today's page.
  // Tab switches To-do / Team note. In a team note, @ picks a teammate (the window grows for the list).
  import Users from "@lucide/svelte/icons/users";
  import X from "@lucide/svelte/icons/x";
  import { onMount } from "svelte";
  import { emitTo, listen } from "@tauri-apps/api/event";
  import { LogicalPosition, LogicalSize } from "@tauri-apps/api/dpi";
  import { getCurrentWindow, primaryMonitor } from "@tauri-apps/api/window";
  import type { Theme } from "../lib/deviceSettings";
  import { applyTheme } from "../lib/theme";
  import { CAPTURE_HEIGHT, CAPTURE_WIDTH, type Capture } from "../lib/tray";
  import { applyZoom } from "../lib/zoom";

  type Teammate = { id: string; name: string };

  const LIST_ROW = 32; // the height of one name in the @ list
  const LIST_ROWS = 5; // at most this many names show

  let text = $state("");
  let kind = $state<Capture["kind"]>("todo");
  let teammates = $state<Teammate[]>([]); // sent by the main window
  let teammateId = $state<string | null>(null);
  let highlighted = $state(0);
  let zoomLevel = 1;
  let input: HTMLInputElement;

  const teammate = $derived(teammates.find((t) => t.id === teammateId));
  // The "@ah" being typed at the end of a team note, or null.
  const query = $derived(kind === "team" ? (/(?:^|\s)@([^\s@]*)$/.exec(text)?.[1] ?? null) : null);
  const matches = $derived(
    query === null
      ? []
      : teammates
          .filter((t) => t.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
          .slice(0, LIST_ROWS),
  );
  // Rows the @ list needs: one per name, or one for "No teammate found".
  const listRows = $derived(query === null ? 0 : Math.max(matches.length, 1));
  const window = getCurrentWindow();

  onMount(() => {
    // The main window asks to show this window, with the current theme and zoom.
    listen<{ theme: Theme; zoom: number; teammates: Teammate[] }>("show-capture", async (event) => {
      const { theme, zoom } = event.payload;
      teammates = event.payload.teammates;
      zoomLevel = zoom;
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

  // The window grows down while the @ list is open, and shrinks back after.
  $effect(() => {
    const height = (CAPTURE_HEIGHT + (listRows > 0 ? listRows * LIST_ROW + 8 : 0)) * zoomLevel;
    window.setSize(new LogicalSize(CAPTURE_WIDTH * zoomLevel, height));
  });

  // A new search starts at the first match.
  $effect(() => {
    void query;
    highlighted = 0;
  });

  async function hide() {
    text = "";
    kind = "todo";
    teammateId = null;
    await window.hide();
  }

  function pick(id: string) {
    teammateId = id;
    text = text.replace(/@[^\s@]*$/, "").trimEnd(); // the "@ah" becomes the chip
    if (text) text += " ";
    input.focus();
  }

  async function onKeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (matches.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        highlighted = (highlighted + step + matches.length) % matches.length;
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        pick(matches[highlighted].id);
        return;
      }
    }
    if (event.key === "Tab") {
      event.preventDefault();
      kind = kind === "todo" ? "team" : "todo";
    }
    if (event.key === "Escape") await hide();
    if (event.key === "Backspace" && text === "" && teammateId) teammateId = null;
    if (event.key === "Enter" && text.trim()) {
      const capture: Capture = {
        kind,
        text: text.trim(),
        teammateId: kind === "team" ? teammateId : null,
      };
      await emitTo("main", "quick-capture", capture);
      await hide();
    }
  }
</script>

<div class="h-screen border border-black bg-white px-4 dark:border-zinc-300 dark:bg-zinc-900">
  <div class="flex items-center gap-3" style="height: {CAPTURE_HEIGHT - 2}px">
    <!-- To-do / Team note (Tab switches) -->
    <button
      class="flex shrink-0 items-center gap-1.5 rounded px-1.5 py-0.5 text-xs text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      title="Switch To-do / Team note (Tab)"
      onmousedown={(event) => {
        event.preventDefault(); // the input keeps focus
        kind = kind === "todo" ? "team" : "todo";
      }}
    >
      {#if kind === "todo"}
        <span class="size-4 rounded border border-zinc-300 dark:border-zinc-600"></span> To-do
      {:else}
        <Users size={16} /> Team
      {/if}
    </button>
    {#if kind === "team" && teammate}
      <span
        class="flex shrink-0 items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
      >
        <span dir="auto">@{teammate.name}</span>
        <button
          title="Remove teammate"
          onmousedown={(event) => {
            event.preventDefault();
            teammateId = null;
          }}
        >
          <X size={12} />
        </button>
      </span>
    {/if}
    <input
      dir="auto"
      class="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-zinc-400"
      placeholder={kind === "todo"
        ? "Add a to-do to today (Tab: team note, Esc: close)"
        : "Add a team note (@ picks a teammate, Tab: to-do)"}
      bind:this={input}
      bind:value={text}
      onkeydown={onKeydown}
    />
  </div>

  {#if query !== null}
    <div class="pb-2 text-sm">
      {#each matches as match, i (match.id)}
        <!-- mousedown, not click: the input keeps focus -->
        <button
          dir="auto"
          class={[
            "block w-full rounded px-2 text-start",
            i === highlighted && "bg-zinc-100 dark:bg-zinc-800",
          ]}
          style="height: {LIST_ROW}px"
          onmousedown={(event) => {
            event.preventDefault();
            pick(match.id);
          }}
        >
          {match.name}
        </button>
      {:else}
        <p
          class="flex items-center px-2 text-zinc-500 dark:text-zinc-400"
          style="height: {LIST_ROW}px"
        >
          No teammate found. Add teammates on the Team screen.
        </p>
      {/each}
    </div>
  {/if}
</div>
