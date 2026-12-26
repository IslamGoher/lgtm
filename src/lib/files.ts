import { join } from "@tauri-apps/api/path";
import {
  exists,
  mkdir,
  readDir,
  readTextFile,
  remove,
  rename,
  writeTextFile,
} from "@tauri-apps/plugin-fs";

/** Read a JSON file. Returns `fallback` when the file does not exist. */
export async function readJson<T>(path: string, fallback: T): Promise<T> {
  if (!(await exists(path))) return fallback;
  const text = await readTextFile(path);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`This file is broken (not valid JSON): ${path}`);
  }
}

// The last write started for each file. A new write to the same file waits for it,
// so two quick saves never use the same temp file at the same time.
const lastWrite = new Map<string, Promise<void>>();

/**
 * Write a JSON file safely: write a temp file first, then rename it over the real file.
 * If the app stops in the middle, the old file stays as it was.
 * Writes to the same file run one after another, in the order they were called.
 */
export function writeJson(path: string, data: unknown): Promise<void> {
  const text = JSON.stringify(data, null, 2) + "\n";
  const previous = lastWrite.get(path) ?? Promise.resolve();
  const write = previous
    .catch(() => {}) // a failed earlier write must not block this one
    .then(async () => {
      const tempPath = `${path}.tmp`;
      await writeTextFile(tempPath, text);
      await rename(tempPath, path);
    });
  lastWrite.set(path, write);
  return write;
}

/** Write a text file safely, like `writeJson` (temp file, then rename; one write at a time per file). */
export function writeText(path: string, text: string): Promise<void> {
  const previous = lastWrite.get(path) ?? Promise.resolve();
  const write = previous
    .catch(() => {}) // a failed earlier write must not block this one
    .then(async () => {
      const tempPath = `${path}.tmp`;
      await writeTextFile(tempPath, text);
      await rename(tempPath, path);
    });
  lastWrite.set(path, write);
  return write;
}

/**
 * Rename a file. Waits for writes to both names that are still running, and later writes to
 * either name wait for the rename.
 */
export function moveFile(from: string, to: string): Promise<void> {
  const previous = Promise.allSettled([lastWrite.get(from), lastWrite.get(to)]);
  const move = previous.then(async () => {
    if (await exists(from)) await rename(from, to);
  });
  lastWrite.set(from, move);
  lastWrite.set(to, move);
  return move;
}

/** Wait until every file write that has started is finished. */
export async function waitForWrites(): Promise<void> {
  await Promise.allSettled(lastWrite.values());
}

/** Delete a file. Waits for any write to it that is still running, so that write cannot bring it back. */
export function removeFile(path: string): Promise<void> {
  const previous = lastWrite.get(path) ?? Promise.resolve();
  const removal = previous
    .catch(() => {})
    .then(async () => {
      if (await exists(path)) await remove(path);
    });
  lastWrite.set(path, removal);
  return removal;
}

/** Create a folder (and its parents). Does nothing if it already exists. */
export async function ensureDir(path: string): Promise<void> {
  await mkdir(path, { recursive: true });
}

/** The `.md` files directly inside a folder (not its sub-folders). Empty list if the folder is missing. */
export async function listMarkdownFiles(dir: string): Promise<string[]> {
  if (!(await exists(dir))) return [];
  const items = await readDir(dir);
  return items.filter((item) => item.isFile && item.name.endsWith(".md")).map((item) => item.name);
}

/** All `.json` files inside a folder and its sub-folders. Empty list if the folder is missing. */
export async function listJsonFiles(dir: string): Promise<string[]> {
  if (!(await exists(dir))) return [];
  const files: string[] = [];
  for (const item of await readDir(dir)) {
    const path = await join(dir, item.name);
    if (item.isDirectory) files.push(...(await listJsonFiles(path)));
    else if (item.name.endsWith(".json")) files.push(path);
  }
  return files;
}
