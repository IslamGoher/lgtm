// Git sync of the vault: add, commit, pull --rebase, push. Runs the system `git`.
// The vault repo is set up by you (git init or git clone). The app only reads and updates the
// `origin` remote (repo URL + token), which lives in the vault's .git/config.
import { Command } from "@tauri-apps/plugin-shell";
import { waitForWrites } from "./files";

export const sync = $state({
  running: false,
  lastSync: null as Date | null,
  stopped: false, // true after a conflict: no automatic sync until "Sync now" works again
});

let current: Promise<boolean> | null = null;

/**
 * Sync the vault folder. Returns true when the pull brought new changes (so the vault must be read
 * again). Throws an Error with a message for the user. Two calls at once share one run.
 */
export function syncVault(vaultPath: string): Promise<boolean> {
  current ??= runSync(vaultPath).finally(() => (current = null));
  return current;
}

async function runSync(vaultPath: string): Promise<boolean> {
  sync.running = true;
  try {
    await waitForWrites(); // don't commit a half-written file
    if (!(await isRepo(vaultPath))) {
      throw new Error(
        "Sync: the vault folder is not a git repository. Run git init or git clone first.",
      );
    }

    await git(vaultPath, ["add", "-A"]);
    const changes = await git(vaultPath, ["status", "--porcelain"]);
    if (changes.trim()) {
      await git(vaultPath, ["commit", "-m", `lgtm sync ${new Date().toLocaleString()}`]);
    }

    // First sync of a "git init" vault: the branch has no upstream yet, so push it and stop.
    const hasUpstream = await git(vaultPath, ["rev-parse", "--abbrev-ref", "@{u}"]).then(
      () => true,
      () => false,
    );
    if (!hasUpstream) {
      await git(vaultPath, ["push", "-u", "origin", "HEAD"]);
      sync.stopped = false;
      sync.lastSync = new Date();
      return false;
    }

    const headBefore = await git(vaultPath, ["rev-parse", "HEAD"]);
    try {
      await git(vaultPath, ["pull", "--rebase"]);
    } catch (e) {
      // A conflict leaves a rebase in progress. If "rebase --abort" works, that's what happened:
      // undo it and stop. You fix it yourself with git.
      const wasConflict = await git(vaultPath, ["rebase", "--abort"]).then(
        () => true,
        () => false,
      );
      if (wasConflict) {
        sync.stopped = true;
        throw new Error(
          "Sync stopped: your changes conflict with the remote. Fix it in the vault folder with git, then press Sync now.",
        );
      }
      throw e;
    }
    const headAfter = await git(vaultPath, ["rev-parse", "HEAD"]);

    await git(vaultPath, ["push"]);
    sync.stopped = false;
    sync.lastSync = new Date();
    return headBefore !== headAfter;
  } finally {
    sync.running = false;
  }
}

/** The `origin` remote, split into the URL you see and the token inside it. */
export type Remote = {
  isRepo: boolean; // false: no .git yet, so the fields are dimmed
  url: string; // without the token, e.g. https://github.com/me/lgtm-vault.git
  token: string;
  user: string; // only for "https://user:token@…" URLs; kept as it is
  isSsh: boolean; // git@github.com:… URLs have no token
};

export async function readRemote(vaultPath: string): Promise<Remote> {
  const remote: Remote = { isRepo: false, url: "", token: "", user: "", isSsh: false };
  if (!(await isRepo(vaultPath))) return remote;
  remote.isRepo = true;

  const raw = (await git(vaultPath, ["remote", "get-url", "origin"]).catch(() => "")).trim();
  if (!/^https?:\/\//.test(raw)) {
    remote.url = raw;
    remote.isSsh = raw !== "";
    return remote;
  }

  // "https://TOKEN@host/path" or "https://USER:TOKEN@host/path"
  const url = new URL(raw);
  remote.token = decodeURIComponent(url.password || url.username);
  remote.user = url.password ? decodeURIComponent(url.username) : "";
  url.username = "";
  url.password = "";
  remote.url = url.toString();
  return remote;
}

/** Save the repo URL (with the token inside it) as `origin`. Adds `origin` if it is missing. */
export async function saveRemote(vaultPath: string, remote: Remote): Promise<void> {
  let full = remote.url.trim();
  if (/^https?:\/\//.test(full) && remote.token.trim()) {
    const url = new URL(full);
    if (remote.user) {
      url.username = encodeURIComponent(remote.user);
      url.password = encodeURIComponent(remote.token.trim());
    } else {
      url.username = encodeURIComponent(remote.token.trim());
    }
    full = url.toString();
  }

  const hasOrigin = await git(vaultPath, ["remote", "get-url", "origin"]).then(
    () => true,
    () => false,
  );
  await git(vaultPath, ["remote", hasOrigin ? "set-url" : "add", "origin", full]);
}

async function isRepo(vaultPath: string): Promise<boolean> {
  return git(vaultPath, ["rev-parse", "--git-dir"]).then(
    () => true,
    () => false,
  );
}

/** Run git in the vault folder and return its output. Throws git's own error message when it fails. */
async function git(vaultPath: string, args: string[]): Promise<string> {
  const command = Command.create("git", args, {
    cwd: vaultPath,
    env: { GIT_TERMINAL_PROMPT: "0" }, // never wait for a password prompt
  });
  const result = await command.execute().catch(() => {
    throw new Error("Sync: could not run git. Please install git.");
  });
  if (result.code === 0) return result.stdout.trim();

  const output = hideTokens((result.stderr || result.stdout).trim());
  if (
    /authentication failed|could not read username|invalid username or password|403|401/i.test(
      output,
    )
  ) {
    throw new Error(`Git sign-in failed. Update the token in Settings → Sync.\n${output}`);
  }
  throw new Error(`Sync: git ${args[0]} failed.\n${output}`);
}

/** "https://TOKEN@github.com/…" → "https://***@github.com/…", so tokens never show in messages. */
function hideTokens(text: string): string {
  return text.replace(/\/\/[^@/\s]+@/g, "//***@");
}
