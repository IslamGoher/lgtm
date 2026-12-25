// Tags: create, rename, recolor, remove. Saved in tags.json in the vault.
import { join } from "@tauri-apps/api/path";
import { touch } from "./dates";
import { writeJson } from "./files";
import { app, showError } from "./state.svelte";
import type { Tag, TagColor } from "./types";

/** Tailwind classes for each tag color: `chip` for the label, `dot` for the color dot. */
export const tagColorClasses: Record<TagColor, { chip: string; dot: string }> = {
  gray: {
    chip: "bg-zinc-100 text-zinc-700 dark:bg-zinc-500/20 dark:text-zinc-300",
    dot: "bg-zinc-500",
  },
  red: { chip: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300", dot: "bg-red-500" },
  orange: {
    chip: "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
    dot: "bg-orange-500",
  },
  green: {
    chip: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
    dot: "bg-green-500",
  },
  teal: {
    chip: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
    dot: "bg-teal-500",
  },
  blue: {
    chip: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  purple: {
    chip: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
    dot: "bg-purple-500",
  },
  pink: {
    chip: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300",
    dot: "bg-pink-500",
  },
};

/** Tags you can still pick (not removed), sorted by name. */
export function activeTags(): Tag[] {
  const tags = app.vault?.tags.filter((tag) => !tag.removed) ?? [];
  return tags.sort((a, b) => a.name.localeCompare(b.name));
}

export function findTag(id: string): Tag | undefined {
  return app.vault?.tags.find((tag) => tag.id === id);
}

/**
 * Create a tag. Returns an error message for the user, or null when it worked.
 * If a removed tag has the same name, it comes back instead of making a second one.
 */
export async function createTag(name: string, color: TagColor): Promise<string | null> {
  if (!app.vault) return null;
  name = cleanName(name);
  if (!name) return "Please type a tag name.";

  const sameName = app.vault.tags.find((tag) => sameText(tag.name, name));
  if (sameName && !sameName.removed) return `The tag "${name}" already exists.`;

  if (sameName) {
    sameName.removed = false;
    sameName.color = color;
    touch(sameName);
  } else {
    const now = new Date().toISOString();
    app.vault.tags.push({
      id: crypto.randomUUID(),
      name,
      color,
      removed: false,
      createdAt: now,
      updatedAt: now,
    });
  }
  await saveTags();
  return null;
}

/** Rename a tag. Returns an error message for the user, or null when it worked. */
export async function renameTag(tag: Tag, name: string): Promise<string | null> {
  name = cleanName(name);
  if (!name || name === tag.name) return null;
  const taken = activeTags().some((other) => other.id !== tag.id && sameText(other.name, name));
  if (taken) return `The tag "${name}" already exists.`;
  tag.name = name;
  touch(tag);
  await saveTags();
  return null;
}

export async function setTagColor(tag: Tag, color: TagColor): Promise<void> {
  tag.color = color;
  touch(tag);
  await saveTags();
}

/** Hide a tag from pickers. It stays on the entries that already have it. */
export async function removeTag(tag: Tag): Promise<void> {
  tag.removed = true;
  touch(tag);
  await saveTags();
}

/** "#Backend " → "Backend" */
function cleanName(name: string): string {
  return name.trim().replace(/^#+/, "").trim();
}

function sameText(a: string, b: string): boolean {
  return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
}

async function saveTags(): Promise<void> {
  if (!app.vault) return;
  try {
    await writeJson(await join(app.vault.path, "tags.json"), $state.snapshot(app.vault.tags));
  } catch (e) {
    showError(e);
  }
}
