// Open, create, and load a vault folder.
import { join } from "@tauri-apps/api/path";
import { exists, readTextFile } from "@tauri-apps/plugin-fs";
import { parseDocument } from "./documents";
import { listJsonFiles, listMarkdownFiles, readJson, writeJson } from "./files";
import { emptyRoutine } from "./newDay";
import type {
  Document,
  Page,
  Reminder,
  Routine,
  Tag,
  Teammate,
  VaultData,
  VaultInfo,
} from "./types";

/** The vault format this app version reads and writes. Raise it when the file format changes. */
export const VAULT_VERSION = 1;

export async function isVault(path: string): Promise<boolean> {
  return exists(await join(path, "vault.json"));
}

/** Turn a folder into an empty vault. */
export async function createVault(path: string): Promise<void> {
  const info: VaultInfo = { version: VAULT_VERSION };
  await writeJson(await join(path, "vault.json"), info);
}

/** Read the whole vault into memory. Throws an Error with a message for the user. */
export async function loadVault(path: string): Promise<VaultData> {
  const info = await readJson<VaultInfo | null>(await join(path, "vault.json"), null);
  if (!info) {
    throw new Error(`This folder is not an lgtm vault (vault.json is missing): ${path}`);
  }
  if (info.version > VAULT_VERSION) {
    throw new Error(
      `This vault was made by a newer lgtm (vault version ${info.version}). Please update the app.`,
    );
  }

  const pageFiles = await listJsonFiles(await join(path, "pages"));
  const pageList = await Promise.all(pageFiles.map((file) => readJson<Page | null>(file, null)));
  const pages: Record<string, Page> = {};
  for (const page of pageList) {
    if (page) pages[page.date] = page;
  }

  const tags = await readJson<Tag[]>(await join(path, "tags.json"), []);

  const teammates = await readJson<Teammate[]>(await join(path, "teammates.json"), []);

  const routine = await readJson<Routine>(await join(path, "routine.json"), emptyRoutine());

  const reminders = await readJson<Reminder[]>(await join(path, "reminders.json"), []);

  // A .md file without our frontmatter (e.g. added by hand) is not a document, so it is skipped.
  const documentsDir = await join(path, "documents");
  const documents: Document[] = [];
  for (const fileName of await listMarkdownFiles(documentsDir)) {
    const text = await readTextFile(await join(documentsDir, fileName));
    const document = parseDocument(text, fileName);
    if (document) documents.push(document);
  }

  addMissingDates(Object.values(pages), tags, routine, reminders);
  return { path, pages, tags, teammates, routine, reminders, documents };
}

type Dated = { createdAt?: string; updatedAt?: string };

/**
 * Files saved before createdAt / updatedAt existed don't have them. Fill them in memory; the
 * file gets them on its next save. Pages and entries already had createdAt. The others use the
 * time the vault was opened, because nothing better is known.
 */
function addMissingDates(pages: Page[], tags: Tag[], routine: Routine, reminders: Reminder[]) {
  const now = new Date().toISOString();
  const fill = (item: Dated) => {
    item.createdAt ??= now;
    item.updatedAt ??= item.createdAt;
  };
  for (const page of pages) {
    fill(page);
    page.entries.forEach(fill);
  }
  tags.forEach(fill);
  fill(routine);
  routine.todos.forEach(fill);
  reminders.forEach(fill);
}
