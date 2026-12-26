// Teammates: create, rename, remove. Saved in teammates.json in the vault.
import { join } from "@tauri-apps/api/path";
import { touch } from "./dates";
import { writeJson } from "./files";
import { app, showError } from "./state.svelte";
import type { Teammate } from "./types";

/** Teammates you can still pick (not removed), sorted by name. */
export function activeTeammates(): Teammate[] {
  const teammates = app.vault?.teammates.filter((teammate) => !teammate.removed) ?? [];
  return teammates.sort((a, b) => a.name.localeCompare(b.name));
}

export function findTeammate(id: string | null): Teammate | undefined {
  return app.vault?.teammates.find((teammate) => teammate.id === id);
}

/**
 * Add a teammate. Returns an error message for the user, or null when it worked.
 * If a removed teammate has the same name, they come back instead of making a second one.
 */
export async function createTeammate(name: string): Promise<string | null> {
  if (!app.vault) return null;
  name = cleanName(name);
  if (!name) return "Please type a name.";

  const sameName = app.vault.teammates.find((teammate) => sameText(teammate.name, name));
  if (sameName && !sameName.removed) return `"${name}" is already in your team.`;

  if (sameName) {
    sameName.removed = false;
    touch(sameName);
  } else {
    const now = new Date().toISOString();
    app.vault.teammates.push({
      id: crypto.randomUUID(),
      name,
      removed: false,
      createdAt: now,
      updatedAt: now,
    });
  }
  await saveTeammates();
  return null;
}

/** Rename a teammate. Returns an error message for the user, or null when it worked. */
export async function renameTeammate(teammate: Teammate, name: string): Promise<string | null> {
  name = cleanName(name);
  if (!name || name === teammate.name) return null;
  const taken = activeTeammates().some(
    (other) => other.id !== teammate.id && sameText(other.name, name),
  );
  if (taken) return `"${name}" is already in your team.`;
  teammate.name = name;
  touch(teammate);
  await saveTeammates();
  return null;
}

/** Hide a teammate from pickers. Their old notes keep them. */
export async function removeTeammate(teammate: Teammate): Promise<void> {
  teammate.removed = true;
  touch(teammate);
  await saveTeammates();
}

/** "@Ahmed " → "Ahmed" */
function cleanName(name: string): string {
  return name.trim().replace(/^@+/, "").trim();
}

function sameText(a: string, b: string): boolean {
  return a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
}

async function saveTeammates(): Promise<void> {
  if (!app.vault) return;
  try {
    await writeJson(
      await join(app.vault.path, "teammates.json"),
      $state.snapshot(app.vault.teammates),
    );
  } catch (e) {
    showError(e);
  }
}
