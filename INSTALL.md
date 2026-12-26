# Install and run lgtm

lgtm is a [Tauri 2](https://v2.tauri.app) app: a Rust shell with a Svelte + TypeScript UI.

## 1. Requirements (all systems)

| Tool    | Version                          | Check with        |
| ------- | -------------------------------- | ----------------- |
| Node.js | 20.19 or newer (LTS recommended) | `node --version`  |
| Rust    | stable                           | `rustc --version` |
| git     | any recent version               | `git --version`   |

- Node.js: <https://nodejs.org>
- Rust: <https://rustup.rs> (or your Linux package manager)
- git is also needed at runtime, for vault sync.

## 2. System packages

### Fedora

```bash
sudo dnf install webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel
sudo dnf group install "c-development"
```

### Ubuntu / Debian

```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

### Windows

- Install [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) and select **Desktop development with C++**.
- WebView2 is already part of Windows 10 (1803+) and 11.

### macOS

```bash
xcode-select --install
```

For other Linux systems, see Tauri's list: <https://v2.tauri.app/start/prerequisites/>

## 3. Get the code and install packages

```bash
git clone git@github.com:IslamGoher/lgtm.git
cd lgtm
npm install
```

## 4. Commands

| Command               | What it does                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run tauri dev`   | Run the app in development mode (hot reload). The first run compiles Rust and takes a few minutes. |
| `npm run tauri build` | Build the installers. Output: `src-tauri/target/release/bundle/`                                   |
| `npm run check`       | Type check the Svelte and TypeScript code.                                                         |
| `npm test`            | Run the tests.                                                                                     |
| `npm run format`      | Format the code with Prettier.                                                                     |

## 5. Linux notes

- **Tray icon on GNOME**: GNOME has no tray by default. Install the
  [AppIndicator and KStatusNotifierItem Support](https://extensions.gnome.org/extension/615/appindicator-support/) extension.
- **Quick-capture hotkey on Wayland**: Wayland does not let apps listen to global keys, so the
  hotkey works on X11 only. On Wayland, open quick capture from the tray menu.

## 6. Make a release

The version lives in `package.json` only (`tauri.conf.json` reads it from there).

```bash
npm version 0.2.0
git push --follow-tags
```

`npm version` sets the version, commits it, and makes the tag `v0.2.0`. Pushing the tag starts the
**Release** workflow (`.github/workflows/release.yml`). It builds the installers on Windows, macOS and
Linux (about 15–20 minutes) and puts them on a **draft** release. Check the draft on GitHub, then
click **Publish release**.
