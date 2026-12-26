// Export: PDF through the system print dialog, and Markdown through a save dialog.
import { save } from "@tauri-apps/plugin-dialog";
import { writeTextFile } from "@tauri-apps/plugin-fs";
import { fileTitle } from "./documents";

/**
 * Open the system print dialog, where "Save as PDF" (or "Print to File") makes the PDF.
 * It prints in light colors (dark mode is for the screen only, see app.css). Parts with
 * Tailwind's `print:hidden` class are left out. `title` is the suggested file name, where the
 * system uses it (macOS, Windows).
 */
export function printToPdf(title: string): void {
  const oldTitle = document.title;
  document.title = fileTitle(title);
  window.print();
  document.title = oldTitle;
}

/** Ask where to save, then write "# title" and the Markdown there. Returns false if cancelled. */
export async function saveMarkdown(title: string, markdown: string): Promise<boolean> {
  const path = await save({
    defaultPath: `${fileTitle(title)}.md`,
    filters: [{ name: "Markdown", extensions: ["md"] }],
  });
  if (!path) return false;
  // Written straight to the file (no temp file): the dialog allows only the path you picked.
  await writeTextFile(path, `# ${title}\n\n${markdown.trim()}\n`);
  return true;
}
