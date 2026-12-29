<p align="center">
  <img src="assets/logo-1024.jpg" alt="URnotedown" width="260" />
</p>

<p align="center">
  A markdown notes app with a simple notes-style interface and a VS Code-like layout.<br />
  You see the rendered result while you write, and every note is plain Markdown.
</p>

> **Status: v0.1.** Multi-platform support for **MacBook (macOS)**, **iPhone (iOS)**, **Android**, and **Windows**.

## Features

- **Rendered editing (WYSIWYG)** powered by [Milkdown](https://milkdown.dev) — headings, lists, task lists,
  tables, code blocks, links and images. A **Raw / Preview** button shows the Markdown source (preview is always the default).
- **Notes layout:** folders tree, notes list with search, editor, and an outline of the current note's headings.
- **Resizable panes:** drag the dividers; drag a pane fully closed to hide it.
- **Tables** size their columns to the text, and rows and columns can be dragged to reorder.
- **Emoji:** type or paste `:rocket:` or `:-)` and get 🚀 or 😃.
- **25 colour themes** inspired by well-known VS Code themes (Light/Dark Modern, Solarized, Quiet Light,
  GitHub, Catppuccin, Dracula, Nord, Tokyo Night, Gruvbox, Monokai and more).
- **Private by design:** no accounts, no analytics, no network calls from the app itself.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

### Quick Start with `./urmarkdown`

```bash
# 1. Start working on the project (installs all dependencies, syncs tools, starts dev server)
./urmarkdown workon

# 2. Build application packages for all platforms (macOS .dmg, Windows .exe, Android, iOS, Web)
./urmarkdown build
```

| Command | What it does |
| --- | --- |
| `./urmarkdown workon` | Set up dependencies, verify environment, and launch dev server (`127.0.0.1:5173`) |
| `./urmarkdown build` | Build application packages for all targets |
| `./urmarkdown build mac` | Build macOS Apple installable application (`.dmg` & `.app`) |
| `./urmarkdown build win` | Build Windows executable installer (`.exe` & `.msi`) |
| `./urmarkdown build android` | Build Android APK and Google Play Store AAB |
| `./urmarkdown build ios` | Build iOS App Store archive (`.xcarchive`) |
| `./urmarkdown test` | Run all unit test suites |
| `npm run cap:open:ios` | Open native iOS project in Xcode (for iPhone / iPad / Mac) |
| `npm run cap:open:android` | Open native Android project in Android Studio (for Android devices) |

## Generating Application Installers

### 🪟 Windows Application (`.exe` / `.msi`)
- **Local build:** Run `npm run build:desktop` on a Windows machine (requires Rust & Tauri CLI). Generates `.exe` installer and `.msi` in `src-tauri/target/release/bundle/`.
- **Automated CI/CD:** Push to GitHub — the included GitHub Actions workflow (`.github/workflows/build-all-platforms.yml`) automatically builds the `.exe` and `.msi` on Windows runners and uploads them as downloadable artifacts.

### 🍏 Apple MacBook macOS Application (`.dmg` / `.app`)
- **Local build:** Run `npm run build:desktop` on macOS. Generates `.dmg` installer and `.app` bundle in `src-tauri/target/release/bundle/dmg/`.
- **Automated CI/CD:** The GitHub Actions workflow builds the `.dmg` and `.app` on `macos-latest` runners.

### 📱 iPhone iOS App Store (`.ipa` / `.xcarchive`)
- **Local build:**
  1. Run `npm run cap:open:ios` to launch Xcode, or run `npm run build:ios`.
  2. In Xcode: Select **Product > Archive** to produce the iOS App Store build for TestFlight & App Store distribution.
- **Automated CI/CD:** The GitHub Actions workflow automatically compiles and archives the iOS App (`build/App.xcarchive`).

### 🤖 Android & Google Play Store (`.apk` / `.aab`)
- **Local build:**
  - Run `npm run build:android` to generate both the standalone release APK (`android/app/build/outputs/apk/release/`) and the Google Play Store Android App Bundle AAB (`android/app/build/outputs/bundle/release/`).
  - Or run `npm run cap:open:android` to build and test directly in Android Studio.
- **Automated CI/CD:** The GitHub Actions workflow automatically builds both `.apk` and `.aab` artifacts.

## Notes on privacy

The app itself makes no network requests. A note that contains a remote image
(`![alt](https://…)`) makes your browser fetch that image when the note is opened, so the image's
host can see your IP address.

## License

URnotedown is open source under the [MIT License](LICENSE) — Copyright (c) 2026 Rangaswamy H B.

It builds on many open-source packages; their licences are listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Logo: Rangaswamy H B. The wordmark is set in [Rajdhani](https://github.com/google/fonts/tree/main/ofl/rajdhani) (SIL Open Font License 1.1).
