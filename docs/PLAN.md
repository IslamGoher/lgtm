# lgtm plan

The whole plan for lgtm, kept up to date as steps are done or changed.
Last updated: 2026-12-26.

## How we work

- **Stages:** 1 idea → 2 features + MVP → 3 entities → 4 architecture + storage → 5 stack → 6 coding. Stages 1–5 are confirmed. We are in stage 6.
- **Each coding step:**
  1. Claude shows a short summary (at most ~5 bullets plus a "Done when" line).
  2. Claude waits for a yes.
  3. Claude codes it, runs the type check, the tests and the real app, then reports.
  4. The user reviews, then asks for fixes or the next step.
- **Code** is as simple as it can be. No over-engineering.
- **Git:** one branch per release (for example `m1-daily-pages`). The user commits and merges. Claude never commits unless asked.
- **Tests:** only a few Vitest tests for core logic (routine, copy unchecked, reminders, brag periods). No UI tests. Ask before writing or changing tests.
- **Two repos:** this repo is the app only. The vault is a separate repo each user owns. Never put vault data here. Test with temporary vaults, never the real one.

## Status

| Step   | What                                              | Status                            |
| ------ | ------------------------------------------------- | --------------------------------- |
| 6.0    | Setup                                             | ✅ Done                           |
| **M1** | **Daily pages** (branch `m1-daily-pages`, merged) | ✅ Done                           |
| 6.1    | Vault                                             | ✅ Done                           |
| 6.2    | Shell                                             | ✅ Done                           |
| 6.3    | Today (6.3a–c)                                    | ✅ Done                           |
| 6.4    | Tags                                              | ✅ Done                           |
| 6.5    | Routine                                           | ✅ Done                           |
| **M2** | **Sync** (branch `m2-git-sync`)                   | ✅ Done                           |
| 6.6    | Git sync                                          | ✅ Done                           |
| **M3** | **Don't forget** (also on `m2-git-sync`)          | ✅ Done                           |
| 6.7    | Tray + quick capture (6.7b–h)                     | ✅ Done                           |
| 6.8    | Reminders (6.8a, 6.8a-2, 6.8b, 6.8c)              | ✅ Done                           |
| 6.9    | `lgtm --capture` + GNOME shortcut                 | ⏭ Skipped, deferred to about 6.16 |
| **M4** | **Find & share**                                  | 🔄 In progress                    |
| 6.10   | Search / History                                  | ✅ Done                           |
| 6.11   | Brag                                              | ⬜                                |
| 6.12   | Documents                                         | ⬜                                |
| 6.13   | Copy search results to a document                 | ⬜                                |
| 6.14   | Export: PDF and Markdown                          | ⬜                                |
| **M5** | **Team**                                          | ⬜                                |
| 6.15   | Team                                              | ⬜                                |
| 6.16   | Release builds                                    | ⬜                                |

## Steps

### 6.0 Setup ✅

- Tauri 2 + Svelte 5 + TypeScript + Vite (plain Svelte, no SvelteKit).
- Tailwind 4, bits-ui, lucide, Prettier, svelte-check, Vitest.
- App icon, `INSTALL.md`, `README.md`, `.gitignore`, MIT license.

### M1: Daily pages ✅

**6.1 Vault**

- First run: pick or create the vault folder. `vault.json` holds `{ version: 1 }`.
- Load every vault file into memory at start.
- Safe writes: write a temp file, then rename it.
- Device settings live in the app's config folder (`~/.config/io.github.islamgoher.lgtm/settings.json`).

**6.2 Shell**

- Sidebar, screens, theme (light / dark / system), `dir="auto"` for Arabic.
- Zoom with Ctrl+= / Ctrl+- / Ctrl+0, saved in device settings.

**6.3 Today**

- To-dos: add, edit, delete, check, drag-and-drop, priority, star, links (bare URLs and `[text](url)`).
- Notes area with TipTap, saved as Markdown, 0.5 s after typing stops.
- A page is saved on its first entry. Delete page, with "Are you sure?".

**6.4 Tags**

- Tags screen: create, rename, recolor (8 fixed colors), remove.
- A removed tag is hidden from pickers but stays on old entries.
- Tag picker on to-dos: existing tags only.

**6.5 Routine**

- One routine: repeat days, to-dos, notes headings, "copy unchecked".
- It runs on start and when the day changes. On its days it creates today's page.
- Unchecked to-dos added by hand move to the new page. The old one turns grey: "Moved to <date>".
- Tests: page creation, copy unchecked.

### M2: Sync ✅

**6.6 Git sync**

- Settings → Sync: on/off, sync on open, on quit, and every N minutes (default 15), plus **Sync now**.
- The remote URL and token are read from and saved to `.git/config`. The user runs `git init` or `git clone`.
- One sync: `git add -A` → commit if changed → `pull --rebase` → `push`.
- Conflict: `rebase --abort`, then a red popup. Automatic syncs stop until a sync works again.
- Only the system `git` may run (shell plugin scope).
- Speed-ups (6.7g): no push when there is nothing to push; on quit, push only and pull only if the push is rejected.

### M3: Don't forget ✅

**6.7 Tray + quick capture**

- Tray menu: Open lgtm, Quick capture, Quit. Closing the window hides it to the tray.
- Quit (tray or Ctrl+Q) syncs first, behind a "Syncing before quit…" popup that can't be closed.
- Quick capture: a small hidden window, created at start and shown by a global hotkey (set in Settings). Enter adds a to-do to today's page.
- The main window opens maximized. The vault shows at once, then syncs in the background, with a "Syncing…" / "Sync finished" note at the top right.

**6.8 Reminders**

- **On a to-do:** a bell sets the time, "remind again every N min" (nag) and snooze minutes (default 10). It rings only while the to-do is on today's page and unchecked. Routine to-dos can have one too, copied to each day's page.
- **Reminders screen:** reminders not tied to a to-do, each with its own date, time, nag and snooze. Saved in `reminders.json`. Lists Upcoming and Done. A new reminder can't be in the past.
- **Ringing:** checked every second. A system notification with **Snooze** and **Stop**, plus a popup at the top right. The notification's third button (✓ on xfce) opens lgtm.
- Stop is saved in the file. Snooze and nag times are kept in memory only.
- A reminder whose time passed while lgtm was closed rings once when it opens.
- Tests: reminder timing.

**6.9 `lgtm --capture` ⏭ skipped**

- It was for Wayland (GNOME), where apps can't grab a global hotkey: the desktop's own shortcut would run `lgtm --capture`.
- It needs the single-instance plugin with a few lines of Rust.
- The user is on XFCE / X11, where the hotkey works. Deferred to about 6.16.

### M4: Find & share

**6.10 Search / History** ✅

- **History (empty search):** all pages, newest first, grouped by month. Each row shows the date and a count, like "5 to-dos · 3 done · notes". 50 pages, then **Load more**.
- **Search:** text matches to-do text and page notes (case-insensitive, Arabic too). Only matching pages show, with the matching to-dos under each. A notes match shows the matching line, without its Markdown marks.
- **Filters:** From / To dates (covers day, month or year), tag (removed tags included), sort newest or oldest, and **Clear**. The teammate filter comes in 6.15.
- **Open a page:** the Today layout with a **← Back** link. You can check, edit, move and delete to-dos and edit notes. "Add a to-do" shows only on today's page. The grey "Moved to …" label shows here.
- No new dependencies: it reads the pages in memory. Code: `src/lib/search.ts` (plain logic), `src/screens/Search.svelte`, and `Today.svelte` now takes an `openDate`.

**6.11 Brag**

- All starred to-dos, newest first (`createdAt`).
- Default date filter: the current year. Filters: from / to, tag, text.
- Skips the grey "moved" copies, so a to-do isn't shown twice.
- Export prints all filtered results, not only the ones on screen.
- Load more (50). Tests: brag date filtering.

**6.12 Documents**

- Create, edit, delete documents with the full TipTap toolbar (bold, italic, heading, list, checkbox, divider, image by URL).
- Images are shown by URL only (`![](url)`). No image files in the vault.
- File names: `documents/2026-12-30_1015 Team review.md`. The `id` is in the frontmatter, so renaming changes only the title part.

**6.13 Copy search results to a document**

- Copy the Search results into a new or existing document.

**6.14 Export: PDF and Markdown**

- PDF: a print-friendly layout and the system print dialog ("Save as PDF"). No JavaScript PDF library, so Arabic stays correct.
- Markdown: save as a `.md` file.
- For documents, Brag and the Team → person view.
- docx is skipped for now (Word can open PDFs).

### M5: Team

**6.15 Team**

- Teammates screen: add, rename, remove (a removed teammate stays on old notes). Saved in `teammates.json`.
- The Team section on pages: team notes, each with a teammate picked with `@`.
- Team → person view: all notes for one teammate, with filters and export.
- A To-do / Team switch in quick capture.
- The teammate filter in Search.

**6.16 Release builds**

- GitHub Actions with `tauri-action`: Windows (`.msi`), Mac (`.dmg`), Linux (`.AppImage`, `.deb`, `.rpm`).
- Look again at 6.9 (`lgtm --capture`) here.

## Open items

From the original plan, not built yet. Decide when and if:

- **Tray count:** today's unchecked to-do count on the tray icon (planned for 6.7, not in the approved 6.7).
- **Start with the computer:** a setting, with the official autostart plugin (planned for 6.7, not in the approved 6.7).
- **Routine to-do drag-and-drop** to reorder them. Only if wanted.

Known edge case:

- Adding a to-do during the sync on open, while another computer already pushed today's page, can make the pull fail. Sync now fixes it.

## Not now

Jira, Zoho and calendar links, AI, Claude connector, mobile, trash (git history is the backup), a missed-reminders list, sub-entries, page tags, conflict fixing inside the app, edit history inside the app, docx export.

## Decisions

**Product**

- Desktop only: Windows, Linux, Mac. English UI that handles mixed Arabic and English text.
- One page per day; the date is its id. Fixed layout: To-do, Team, Notes.
- One routine only. Edits apply from the next new page.
- Star, priority and reminder are for to-dos only.
- Removing a tag or teammate hides it but keeps it on old entries.
- Delete always asks "Are you sure?". No trash.
- Lists show 50 rows with **Load more**.
- Design: clean, modern, neutral; neutral blue accent; system fonts and the OS date/time format.

**Architecture**

- Tauri 2 with official plugins only and no custom Rust. `lib.rs` only registers plugins. All logic is TypeScript.
- Plugins in use: dialog, fs, global-shortcut, notification, opener, process, shell (git only). Tray via Tauri's `tray-icon` feature.
- The whole vault is loaded into memory. A change updates memory, then writes only the changed file.
- Svelte 5 runes, no router (one `app.screen` value), Tailwind 4, bits-ui, lucide, TipTap + Markdown, no date library, npm.

**Vault files**

```
lgtm-vault/
  vault.json                    { version: 1 }
  tags.json
  routine.json
  reminders.json
  pages/2026/12/2026-12-30.json
  teammates.json                (6.15)
  documents/<date>_<time> <title>.md   (6.12)
  .git/
```

- The remote URL and token live only in `.git/config`. Device settings (vault path, theme, zoom, sync options, hotkey) live outside the vault.
- The data types are in [`src/lib/types.ts`](../src/lib/types.ts).
