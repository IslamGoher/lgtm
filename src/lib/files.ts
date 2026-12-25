import { join } from "@tauri-apps/api/path";
import { exists, mkdir, readDir, readTextFile, rename, writeTextFile } from "@tauri-apps/plugin-fs";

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

/**
 * Write a JSON file safely: write a temp file first, then rename it over the real file.
 * If the app stops in the middle, the old file stays as it was.
 */
export async function writeJson(path: string, data: unknown): Promise<void> {
  const tempPath = `${path}.tmp`;
  await writeTextFile(tempPath, JSON.stringify(data, null, 2) + "\n");
  await rename(tempPath, path);
}

/** Create a folder (and its parents). Does nothing if it already exists. */
export async function ensureDir(path: string): Promise<void> {
  await mkdir(path, { recursive: true });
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
