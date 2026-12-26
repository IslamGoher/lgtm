// Plain logic (no Svelte, no files) for document files: their names and their text.
import { dateKey, timeKey } from "./dates";
import type { Document } from "./types";

/** The title as it can go in a file name: no `\ / : * ? " < > |`, no dots or spaces at the end. */
export function fileTitle(title: string): string {
  const clean = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 80)
    .replace(/[. ]+$/, "")
    .trim();
  return clean || "Untitled";
}

/**
 * "2026-12-30_1015 Team review.md": the local date and time it was created, then the title.
 * Adds " (2)", " (3)"… when another document already has that name (`taken`, in lower case).
 */
export function documentFileName(title: string, createdAt: string, taken: string[]): string {
  const created = new Date(createdAt);
  const base = `${dateKey(created)}_${timeKey(created).replace(":", "")} ${fileTitle(title)}`;
  let name = `${base}.md`;
  for (let n = 2; taken.includes(name.toLowerCase()); n++) name = `${base} (${n}).md`;
  return name;
}

/** The file's text: frontmatter, a blank line, then the Markdown. */
export function documentText(document: Document): string {
  const frontmatter = [
    "---",
    `id: ${document.id}`,
    `title: ${JSON.stringify(document.title)}`,
    `createdAt: ${document.createdAt}`,
    `updatedAt: ${document.updatedAt}`,
    "---",
  ];
  return `${frontmatter.join("\n")}\n\n${document.content}\n`;
}

/** Read a document file's text. Returns null when its frontmatter has no `id` or `createdAt`. */
export function parseDocument(text: string, fileName: string): Document | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
  if (!match) return null;

  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon > 0) fields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  if (!fields.id || !fields.createdAt) return null;

  // The title is saved in quotes, like "Team review". Accept it without quotes too.
  let title = fields.title ?? "";
  if (title.startsWith('"')) {
    try {
      title = JSON.parse(title);
    } catch {
      // keep it as it is
    }
  }

  return {
    id: fields.id,
    title,
    createdAt: fields.createdAt,
    updatedAt: fields.updatedAt ?? fields.createdAt,
    content: match[2].replace(/^\r?\n/, "").trimEnd(),
    fileName,
  };
}
