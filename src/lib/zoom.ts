// Page zoom with Ctrl + / Ctrl - / Ctrl 0 (Cmd on Mac).
import { getCurrentWebview } from "@tauri-apps/api/webview";

export const ZOOM_STEP = 0.1;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;

/** Keep the zoom in range and round it to one decimal (1.2, not 1.2000000002). */
export function clampZoom(zoom: number): number {
  return Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom)) * 10) / 10;
}

/** The new zoom for a zoom shortcut, or null when the key is not a zoom shortcut. */
export function zoomFromKey(current: number, event: KeyboardEvent): number | null {
  if (!(event.ctrlKey || event.metaKey)) return null;
  if (event.key === "=" || event.key === "+") return clampZoom(current + ZOOM_STEP);
  if (event.key === "-") return clampZoom(current - ZOOM_STEP);
  if (event.key === "0") return 1;
  return null;
}

export async function applyZoom(zoom: number): Promise<void> {
  await getCurrentWebview().setZoom(zoom);
}
