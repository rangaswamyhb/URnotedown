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

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (local only) |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Unit tests |
| `node e2e/smoke.mjs` | Browser end-to-end test (needs `npm run dev` running) |
| `npm run cap:sync` | Build web assets and sync with native iOS & Android projects |
| `npm run cap:open:ios` | Open native iOS project in Xcode (for iPhone / iPad / Mac) |
| `npm run cap:open:android` | Open native Android project in Android Studio (for Android devices) |
| `npm run notices` | Regenerate `THIRD-PARTY-NOTICES.md` |

## Multi-Platform Apps

### 📱 iPhone (iOS)
1. Run `npm run cap:open:ios` to open the project in Xcode.
2. Select your connected iPhone or simulator and click **Run**.
3. *Alternative (PWA):* Open in mobile Safari and tap **Share > Add to Home Screen**.

### 🤖 Android
1. Run `npm run cap:open:android` to open in Android Studio.
2. Connect your Android phone or emulator and click **Run**.
3. *Alternative (PWA):* Open in Chrome on Android and tap **Install App**.

### 💻 MacBook (macOS) & 🪟 Windows
- **Native Desktop (Tauri / Xcode):** Run via the Tauri configuration (`src-tauri/`) or iOS/macOS Xcode target.
- **PWA Desktop:** Open in Chrome, Edge, or Safari and click the **Install App** icon in the address bar.

## Notes on privacy

The app itself makes no network requests. A note that contains a remote image
(`![alt](https://…)`) makes your browser fetch that image when the note is opened, so the image's
host can see your IP address.

## License

URnotedown is open source under the [MIT License](LICENSE) — Copyright (c) 2026 Rangaswamy H B.

It builds on many open-source packages; their licences are listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Logo: Rangaswamy H B. The wordmark is set in [Rajdhani](https://github.com/google/fonts/tree/main/ofl/rajdhani) (SIL Open Font License 1.1).
