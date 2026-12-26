# lgtm

A small desktop app for software engineers: plan your work day, get reminded of what you forget, and keep a brag document of everything you did.

- **Daily pages** with to-dos, team notes, and free notes.
- **One routine** that creates each workday's page for you.
- **Reminders** that nag until the to-do is checked.
- **Brag**: star a to-do and it shows up in your brag list. Export it to PDF or Markdown.
- **Your data is yours**: everything is saved as plain files in a separate folder (the _vault_), which you can sync to any git host.

> Status: early development. Not ready for daily use yet.

## App + vault

lgtm works like Obsidian: the app and your data live in two places.

- **This repo** is the app code only.
- **Your vault** is a separate folder (for example `lgtm-vault`). You choose it on first run. You can make it a git repo and push it to GitHub, GitLab, or any git host.

## Download and install

Download the file for your system from the [Releases](https://github.com/IslamGoher/lgtm/releases) page.
In the names below, `0.2.0` is the version.

| System          | File                                                       |
| --------------- | ---------------------------------------------------------- |
| Windows         | `lgtm_0.2.0_x64_en-US.msi` (or `lgtm_0.2.0_x64-setup.exe`) |
| macOS           | `lgtm_0.2.0_universal.dmg` (Apple Silicon and Intel)       |
| Ubuntu / Debian | `lgtm_0.2.0_amd64.deb`                                     |
| Fedora          | `lgtm-0.2.0-1.x86_64.rpm`                                  |
| Arch            | `lgtm_0.2.0_x86_64.tar.gz` + `PKGBUILD`                    |
| Any Linux       | `lgtm_0.2.0_amd64.AppImage`                                |

lgtm also needs **git**, for vault sync. The steps below include it.

The installers are not signed yet, so Windows and macOS warn you the first time. The steps below show how to get past it.

### Windows

1. Install git from <https://git-scm.com/download/win>.
2. Double-click the `.msi` file.
3. If you see "Windows protected your PC", click **More info** → **Run anyway**.
4. Follow the installer. Then open **lgtm** from the Start menu.

The `-setup.exe` file installs the same app; use it if the `.msi` doesn't work for you.

### macOS

1. Install git: open Terminal and run `xcode-select --install`.
2. Double-click the `.dmg` file, then drag **lgtm** into **Applications**.
3. The first time, open it with a right-click on **lgtm** in Applications → **Open** → **Open**.
   (A normal double-click says "lgtm can't be opened because it is from an unidentified developer".)
4. If macOS says the app "is damaged and can't be opened", run this in Terminal, then open it again:

   ```bash
   xattr -cr /Applications/lgtm.app
   ```

### Ubuntu / Debian

In the folder where you downloaded the file:

```bash
sudo apt install git ./lgtm_0.2.0_amd64.deb
```

Then open **lgtm** from the app menu.

### Fedora

In the folder where you downloaded the file:

```bash
sudo dnf install git ./lgtm-0.2.0-1.x86_64.rpm
```

Then open **lgtm** from the app menu.

### Arch

Download both `lgtm_0.2.0_x86_64.tar.gz` and `PKGBUILD` into the same, empty folder. In that folder:

```bash
sudo pacman -S --needed git base-devel
makepkg -si
```

`makepkg` builds the package from the two files, and `-si` installs it and the libraries it needs.

### Any Linux (AppImage)

The AppImage runs without installing. Install git with your package manager, then in the folder
where you downloaded the file:

```bash
chmod +x lgtm_0.2.0_amd64.AppImage
./lgtm_0.2.0_amd64.AppImage
```

If it says FUSE is missing, install it: `sudo apt install libfuse2` (Ubuntu 22.04), `sudo apt install libfuse2t64` (Ubuntu 24.04 and newer), or `sudo dnf install fuse-libs` (Fedora).

### Linux: tray icon on GNOME

GNOME has no tray by default. Install the
[AppIndicator and KStatusNotifierItem Support](https://extensions.gnome.org/extension/615/appindicator-support/) extension to see lgtm's tray icon.

## Build from source

See [INSTALL.md](INSTALL.md).

## License

[MIT](LICENSE)
