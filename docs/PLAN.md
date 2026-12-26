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

| Step   | What                                              | Status                              |
| ------ | ------------------------------------------------- | ----------------------------------- |
| 6.0    | Setup                                             | ✅ Done                             |
| **M1** | **Daily pages** (branch `m1-daily-pages`, merged) | ✅ Done                             |
| 6.1    | Vault                                             | ✅ Done                             |
| 6.2    | Shell                                             | ✅ Done                             |
| 6.3    | Today (6.3a–c)                                    | ✅ Done                             |
| 6.4    | Tags                                              | ✅ Done                             |
| 6.5    | Routine                                           | ✅ Done                             |
| **M2** | **Sync** (branch `m2-git-sync`)                   | ✅ Done                             |
| 6.6    | Git sync                                          | ✅ Done                             |
| **M3** | **Don't forget** (also on `m2-git-sync`)          | ✅ Done                             |
| 6.7    | Tray + quick capture (6.7b–h)                     | ✅ Done                             |
| 6.8    | Reminders (6.8a, 6.8a-2, 6.8b, 6.8c)              | ✅ Done                             |
| 6.9    | `lgtm --capture` + GNOME shortcut                 | ⏭ Skipped, deferred to about 6.16   |
| **M4** | **Find & share**                                  | ✅ Done                             |
| 6.10   | Search / History                                  | ✅ Done                             |
| 6.11   | Brag                                              | ✅ Done                             |
| 6.12   | Documents                                         | ✅ Done                             |
| 6.12b  | `createdAt` + `updatedAt` on every item           | ✅ Done                             |
| 6.13   | Copy search results to a document                 | ✅ Done                             |
| 6.14   | Export: PDF and Markdown                          | ✅ Done                             |
| **M5** | **Team**                                          | ✅ Done                             |
| 6.15   | Team (a, b, c)                                    | ✅ Done                             |
| 6.16   | Release builds                                    | 🟡 Built, waiting for the first tag |
| 6.17   | Start with the computer                           | ✅ Done                             |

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
- **Filters:** From / To dates (covers day, month or year), tag (removed tags included), sort newest or oldest, and **Clear**. The teammate filter came in 6.15c.
- **Open a page:** the Today layout with a **← Back** link. You can check, edit, move and delete to-dos and edit notes. "Add a to-do" shows only on today's page. The grey "Moved to …" label shows here.
- No new dependencies: it reads the pages in memory. Code: `src/lib/search.ts` (plain logic), `src/screens/Search.svelte`, and `Today.svelte` now takes an `openDate`.

**6.11 Brag** ✅

- All starred to-dos, newest first (`createdAt`). Each row: text, tags, a green ✓ when done, the page date (with the year when it isn't this year), and a ★ button to remove it from Brag.
- Default date filter: the current year (by page date). Filters: from / to, tag (removed tags included), text. **Clear** goes back to this year.
- Skips the grey "moved" copies, so a to-do isn't shown twice.
- Click a row to open its page, with **← Back to Brag**.
- Export (6.14) prints all filtered results, not only the ones on screen.
- **Copy to document** (added with 6.13): copies all filtered to-dos as a checklist, `- [x] Shipped billing #review (Dec 25, 2026)`. A new document is named "Brag document <year>": the year of From (or To, or today). Stars stay as they are.
- Load more (50). Tests: `src/lib/brag.test.ts` (starred only, moved copies, date range, text and tag).
- Code: `src/lib/brag.ts` (plain logic), `src/screens/Brag.svelte`. `Today.svelte` got a `backTo` prop for the Back label.

**6.12 Documents** ✅

- Create, edit, delete documents with the full TipTap toolbar (bold, italic, heading, list, checkbox, divider, image by URL). Saves 0.5 s after typing stops. Delete asks first.
- List: last edited first, "Edited <date>", Load more (50). A new document opens with the cursor in the title.
- Images are shown by URL only (`![](https://…)`). No image files in the vault. Package: `@tiptap/extension-image` (also shows images in page notes).
- File names: `documents/2026-12-30_1015 Team review.md` (local time it was created). `\ / : * ? " < > |` are removed; " (2)" is added if the name is taken. The `id`, `title`, `createdAt`, `updatedAt` are in the frontmatter, so renaming changes only the title part.
- A `.md` file without that frontmatter (e.g. a README) is skipped.
- **An empty document (no title, no text) has no file.** New document makes it in memory only; it is saved once you type a title or text. Leaving it empty drops it from the list; erasing everything removes its file.
- Code: `src/lib/documents.ts` (plain logic), `src/lib/documents.svelte.ts` (actions), `src/screens/Documents.svelte`, `src/components/DocumentEditor.svelte`. `NotesEditor` got `images` and `placeholder` props; `files.ts` got `writeText`, `moveFile`, `listMarkdownFiles`.

**6.12b createdAt + updatedAt on every item** ✅

- Page, Entry, Reminder, Tag, Routine and RoutineTodo now have both (Document already had them). Teammate has them too (6.15a).
- Every action that changes an item sets its `updatedAt` (`touch` in `dates.ts`). `savePage` sets the page's `updatedAt` on every save.
- Old files: `loadVault` fills missing dates in memory (`updatedAt` = `createdAt`; tags, reminders and routine use the time the vault was opened). The file gets them on its next save.
- The test files' sample objects got the new fields (approved).

**6.13 Copy search results to a document** ✅

- **Copy to document** on Search (when there are results): **New document**, or add to the end of an existing one (last edited first). Copies all results, not only the 50 on screen.
- Markdown: each page is a `## <date>` heading, then its to-dos as a checklist (`- [x]` when done) with tags as `#tag` (spaces → `-`), then `Notes: <line>`. While searching: the matching to-dos and notes line. History (no text or tag): all to-dos of each page, no notes. Moved copies are skipped; pages with nothing left are skipped.
- New document title: `Search: billing #review`, `Dec 1, 2026 – Dec 26, 2026`, `From …`, `Until …`, or `All pages`.
- You stay on Search and see "Copied to “<title>”." for 4 s.
- Code: `resultsMarkdown` and `resultsTitle` in `src/lib/search.ts`, `src/components/CopyToDocument.svelte`, `createDocument(title, content)` and `appendToDocument` in `documents.svelte.ts`, `formatDate` in `dates.ts`.

**6.14 Export: PDF and Markdown** ✅

- **Export** menu (`src/components/ExportMenu.svelte`) on an open document and on Brag: **Save as PDF…** and **Save as Markdown…**. Team → person view gets it in 6.15.
- PDF: `window.print()` opens the system print dialog ("Print to File"). While printing: light colors, and the sidebar, toasts, errors, editor toolbar and buttons are hidden (`print:hidden`). The page grows to full height, so long pages print whole. Brag prints a print-only list of all filtered to-dos under "Brag document <year>". No JavaScript PDF library, so Arabic stays correct.
- Known limit: the Linux print dialog suggests `output.pdf`, not the title (WebKitGTK ignores the page title; changing it needs Rust).
- Known limit: with no default printer, the dialog selects "Print to LPR"; pressing Print then fails with `lpr: Error - No default destination.` and makes no PDF. Pick "Print to File" first.
- Known limit, now worked around by the user: pick "Print to File" in the dialog (it then saves fine).
- **Look (after 6.14), all in `app.css`:** dark mode is a softer blue-grey and light mode a pale blue (page `#f3f7fc`, sidebar `#e9f0f9`); both give the zinc colors new values, on screen only. The `dark:` variant is screen-only too, so printing is always light and no JS switches the theme for print (fixes: Esc in the print dialog left the app in light mode).
- **Startup:** the main window starts hidden (`"visible": false` in `tauri.conf.json`); `startApp` shows it once the saved theme is applied, so there is no transparent or white flash.
- Markdown: a save dialog with `<title>.md`, then `# <title>` and the content (no frontmatter). Written straight to the chosen file, because the dialog allows only that path (no temp file).
- Code: `src/lib/export.ts` (`printToPdf`, `saveMarkdown`).
- docx is skipped for now (Word can open PDFs).

### M5: Team

**6.15 Team** (split in 3 parts)

**6.15a Teammates and the Team section** ✅

- **Team screen** (`src/screens/Team.svelte`): add, rename (click the name), remove. Like Tags, without colors. A duplicate name is refused; adding a removed teammate's name brings them back.
- Saved in `teammates.json` as `{ id, name, removed, createdAt, updatedAt }` (`src/lib/teammates.svelte.ts`). A removed teammate is hidden from pickers but stays on old notes.
- **Team section on each page**, between To-do and Notes, on today's page and old pages (`src/components/TeamNoteInput.svelte`): type `@` to open a filtered teammate list (↑ ↓, Enter or Tab, or a click). The pick becomes a chip; Backspace on an empty box removes it. A note without a teammate is allowed.
- **Team note row:** `EntryRow` with a teammate chip menu (`TeammateMenu.svelte`, can switch or set "Nobody") instead of the checkbox; text, tags, drag and delete. No reminder, priority or star.
- Saved in the page file as `kind: "team"` with `teammateId` (`addTeamNote`, `setTeammate` in `pages.svelte.ts`). Team notes never move to the next day.
- Drag and drop works only inside a section (a to-do can't be dropped among team notes).
- The "Coming soon" screen is gone: every screen is built.

**6.15b Team → person view** ✅

- On the Team screen, click a name to open their notes (`src/screens/TeamPerson.svelte`); rename moved to a ✏️ button on the row.
- All their team notes, newest page first, grouped by month. Filters: text, tag, From / To (this year by default, like Brag), Clear. Load more after 50. Click a note to open its page ("Back to <name>").
- Copy to document and Export (PDF, Markdown). Title "Team notes: Ahmed Ali 2026" (the From year, or To, or today). Lines: `- text #tag (Dec 25, 2026)`. The PDF lists all filtered notes.
- Code: `src/lib/team.ts` (`teamNotes`, `teamMarkdown`, `teamTitle`); reuses `BragFilters` and `yearRange`.
- Removed teammates are not listed, so their view can't be opened; their notes stay on their pages.

**6.15c Quick capture and Search** ✅

- **Quick capture:** a To-do / Team switch at the start of the box (Tab, or a click); it starts as To-do each time. In Team mode `@` opens a teammate list (↑ ↓, Enter or Tab, or a click; at most 5 names) and the window grows down for it, then shrinks back. The main window sends the active teammates with the theme and zoom (`openQuickCapture`), and gets back a `Capture` `{ kind, text, teammateId }` (`src/lib/tray.ts`).
- `#tag` in quick capture is not built (it never was for to-dos either).
- **Search:** team notes are searched by text and tag, and shown under the page's to-dos with their `@name` chip. New **teammate** filter (removed teammates marked): it matches only that teammate's team notes. The page summary counts team notes.
- **Copy to document** writes team notes as `- @Ahmed Ali: text #tag` (`- text` with no teammate), after the page's to-dos. The title adds `@Ahmed Ali` when the filter is set.
- Code: `PageResult.teamNotes`, `SearchFilters.teammateId`, `resultsMarkdown` and `resultsTitle` take a teammate name lookup (`src/lib/search.ts`).

**6.16 Release builds** 🟡

- `.github/workflows/release.yml` with `tauri-apps/tauri-action@v0`: pushing a `v*` tag builds Windows (`.msi`, `.exe`), Mac (one universal `.dmg`) and Linux on Ubuntu 22.04 (`.AppImage`, `.deb`, `.rpm`), and makes a **draft** release. The user reviews and publishes it.
- One version: `tauri.conf.json` reads it from `package.json` (`"version": "../package.json"`). Release with `npm version X.Y.Z` + `git push --follow-tags` (INSTALL.md §6). `Cargo.toml`'s crate version stays 0.1.0 (not shown to users).
- `"targets": "all"` also makes an Arch package. `tauri-action` doesn't upload it, so an extra step (Ubuntu job, `gh release upload`) adds `bundle/pacman/*.tar.gz` and `PKGBUILD` to the same draft release.
- README "Download and install": a file table and steps for Windows, macOS, Ubuntu / Debian, Fedora, Arch (`makepkg -si`) and AppImage, each with git, plus the unsigned-app warnings (macOS "unidentified developer" / "damaged", Windows SmartScreen) and the GNOME tray extension.
- 6.9 stays skipped (needs custom Rust). INSTALL.md now says: on Wayland, open quick capture from the tray menu.
- Not in scope: auto-updater (see Open items).

**6.17 Start with the computer** ✅

- Official autostart plugin (`tauri add autostart`: one plugin line in `lib.rs`; `autostart:default` in `capabilities/default.json`).
- Settings → **Startup** (first section): "Start lgtm when the computer starts". Saved per computer as `startWithComputer`, **on by default** (also for existing settings files without it).
- `src/lib/autostart.ts` `applyAutostart`: an `$effect` in `App.svelte` (after `app.started`, so the saved value is used) turns the system entry on or off to match. Linux: `~/.config/autostart/lgtm.desktop`; macOS: a Launch Agent; Windows: the Run registry key.
- Skipped in `tauri dev`, so the debug build never starts at login.
- At login the main window opens (the user's choice), like a normal start.
- Tested with the release binary: default on made the entry; untick removed it, tick added it back; a restart with it off left no entry.

## Open items

From the original plan, not built yet. Decide when and if:

- **Tray count:** today's unchecked to-do count on the tray icon (planned for 6.7, not in the approved 6.7).
- **Routine to-do drag-and-drop** to reorder them. Only if wanted.
- **Auto-updater:** the official updater plugin. Needs an update signing key (a GitHub secret) and a `latest.json` on each release.
- **Code signing:** Apple Developer ID ($99/year) and a Windows certificate, to remove the first-run warnings.
- **6.9 `lgtm --capture`** for the hotkey on Wayland (needs the single-instance plugin and a few lines of Rust).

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
