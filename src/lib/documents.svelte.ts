// Actions on documents. Each change updates memory first, then saves that document's file.
// An empty document (no title, no text) has no file: it is saved once you type something.
import { join } from "@tauri-apps/api/path";
import { documentFileName, documentText } from "./documents";
import { ensureDir, moveFile, removeFile, writeText } from "./files";
import { app, showError } from "./state.svelte";
import type { Document } from "./types";

/**
 * Make a document. With no title and no content it is in memory only (see `saveDocument`).
 * Returns it, so the screen can open it.
 */
export async function createDocument(title = "", content = ""): Promise<Document | null> {
  if (!app.vault) return null;
  const now = new Date().toISOString();
  app.vault.documents.push({
    id: crypto.randomUUID(),
    title,
    createdAt: now,
    updatedAt: now,
    content,
    fileName: documentFileName(title, now, takenNames(null)),
  });
  const document = app.vault.documents.at(-1)!; // the reactive copy
  await saveDocument(document);
  return document;
}

export async function setDocumentContent(document: Document, content: string): Promise<void> {
  if (content === document.content) return;
  document.content = content;
  document.updatedAt = new Date().toISOString();
  await saveDocument(document);
}

/** Add Markdown at the end of a document, after a blank line. */
export async function appendToDocument(document: Document, markdown: string): Promise<void> {
  const before = document.content.trimEnd();
  await setDocumentContent(document, before ? `${before}\n\n${markdown}` : markdown);
}

/** Change the title. The file is renamed: only its title part changes. */
export async function renameDocument(document: Document, title: string): Promise<void> {
  title = title.trim();
  if (title === document.title || !app.vault) return;
  document.title = title;
  document.updatedAt = new Date().toISOString();

  const oldName = document.fileName;
  const newName = documentFileName(title, document.createdAt, takenNames(document));
  if (newName !== oldName) {
    document.fileName = newName;
    try {
      await moveFile(await documentPath(oldName), await documentPath(newName));
    } catch (e) {
      showError(e);
    }
  }
  await saveDocument(document);
}

export async function deleteDocument(document: Document): Promise<void> {
  if (!app.vault) return;
  app.vault.documents = app.vault.documents.filter((d) => d.id !== document.id);
  try {
    await removeFile(await documentPath(document.fileName));
  } catch (e) {
    showError(e);
  }
}

/** No title and no text. */
export function isEmptyDocument(document: Document): boolean {
  return document.title === "" && document.content.trim() === "";
}

/** Leaving a document: an empty one is dropped, so it never shows in the list. */
export async function closeDocument(document: Document): Promise<void> {
  if (isEmptyDocument(document)) await deleteDocument(document);
}

/** The file names of the other documents, in lower case (some systems ignore case in file names). */
function takenNames(document: Document | null): string[] {
  return app
    .vault!.documents.filter((d) => d.id !== document?.id)
    .map((d) => d.fileName.toLowerCase());
}

async function documentPath(fileName: string): Promise<string> {
  return join(app.vault!.path, "documents", fileName);
}

/**
 * Save one document to its file. Skips documents that were deleted (e.g. a late save).
 * An empty document has no file, so its file (if any) is removed.
 */
async function saveDocument(document: Document): Promise<void> {
  if (!app.vault?.documents.some((d) => d.id === document.id)) return;
  try {
    const path = await documentPath(document.fileName);
    if (isEmptyDocument(document)) return await removeFile(path);
    await ensureDir(await join(app.vault.path, "documents"));
    await writeText(path, documentText($state.snapshot(document)));
  } catch (e) {
    showError(e);
  }
}
