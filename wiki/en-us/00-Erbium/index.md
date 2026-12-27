---
title: Erbium
description: What Erbium is, download links, supported versions, reading guide, FAQ, and how to contribute.
---

## What is Erbium?

If you play Minecraft—especially large modpacks—you know the pain of red keybind conflicts, hunting for a free key, and scrolling endlessly through controls. Erbium is built to make that painless.

It is a modern keybinding manager and developer API for Minecraft Java Edition:

- **Find and fix conflicts fast**: Search by action name or category, inspect your layout on the Visual Keybinder, and spot exact conflicts, timing conflicts, key overlaps, and unknown scopes at a glance.
- **Do more with fewer keys**: Bind unlimited multi-key chords, choose from five gestures (Single, Double, Hold, Release, Change), attach extra **sub-bindings** to any action, or merge shared shortcuts into an 8-slot **Action Wheel** with a tap-default action.
- **Switch setups effortlessly**: Keep multiple profiles, switch via shortcuts or the Profile Wheel, bundle `_default` presets with modpacks, and share profiles by dragging ZIP archives.
- **Multiplayer friendly**: Servers can offer optional command shortcuts or key redirects—and **players always stay in control**, able to rebind or disable any server shortcut locally.

### Downloads

- **CurseForge**: [Erbium on CurseForge](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm)
- **GitHub Releases**: [ZCT-Studio/erbium Releases](https://github.com/ZCT-Studio/erbium/releases)

### Supported Versions

| Platform                                 | Minecraft versions                                       | Install folder |
| ---------------------------------------- | -------------------------------------------------------- | -------------- |
| Fabric / Quilt                           | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `mods/`        |
| Forge                                    | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `mods/`        |
| NeoForge                                 | 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1               | `mods/`        |
| Bukkit / Spigot / Paper / Purpur / Folia | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `plugins/`     |

## Where Should I Start?

This wiki is actively growing. Pick the path that fits you best:

- **Players**: Installation, Visual Keybinder & conflict alerts, unlimited chords & gestures, sub-bindings & action wheels, profiles, achievements, and themes.
- **Modpack authors**: Bundling `config/erbium/profiles/_default/`, custom JSON/JSON5 profile icons, and compatibility with external keybind libraries (EMI, REI, MaLiLib, libIPN, Kuma).
- **Server admins**: Installing the mod in `mods/` or the plugin in `plugins/`, and configuring optional shortcuts in `config/erbium/server.json`.
- **Developers**: Using the public API to register shortcuts, set default gestures, query key states, or receive press/release events with player UUIDs on servers.

## Common Questions & Notes (FAQ)

### Why does one release file cover multiple versions?
Erbium bundles compatible Minecraft versions and loaders together. Just pick the release file tagged with your Minecraft version and loader—even if the filename starts with the lowest supported version in that group.

### Does the server need Erbium installed?
Not for local keybinding management. You only need Erbium on the server if the server wants to offer optional shortcuts, key redirects, or plugin keybind events.

### Can a server force or lock my keybinds?
No. Every server-offered shortcut is shown in your client Erbium screen so you can review, rebind locally, or turn it off anytime.

### Where are my configs and achievement unlocks stored?
- **Bindings & profiles** (per game instance): `config/erbium/profiles/` (`_user/` for your personal profile, `_default/` for modpack defaults).
- **Achievements & unlocked themes** (shared across instances on your computer):
  - Windows: `%APPDATA%\io.github.zct_studio.erbium\data\`
  - Linux: `$XDG_DATA_HOME/io.github.zct_studio.erbium/data/` or `~/.local/share/io.github.zct_studio.erbium/data/`
  - macOS: `~/Library/Application Support/io.github.zct_studio.erbium/data/`

## Feedback & Contributing

### How Can I Support Erbium?

Erbium currently does not accept monetary sponsorship or donations from any source, nor does it accept advertising revenue (excluding platform creator rewards). All creator rewards will be donated to charitable organizations once the payout threshold is reached.

If Erbium has been helpful to you, you are welcome to support the project by:

- Giving Erbium a Star on [GitHub](https://github.com/ZCT-Studio/erbium).
- Sharing Erbium with players or modpack authors who might find it useful.
- Opening an [issue](https://github.com/ZCT-Studio/erbium/issues) to report a bug or suggest an improvement.
- Submitting a pull request to improve the code, documentation, translations, or compatibility data.

Using Erbium, sharing feedback, and contributing are all meaningful ways to support the project.

### Reporting a Bug
Open an issue on [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues) and please include:

1. Your Minecraft version and loader/server platform (e.g., Fabric, NeoForge, Paper).
2. The exact Erbium JAR filename you installed.
3. Steps to reproduce (for server shortcuts, include both client and server details).

### Helping Improve This Wiki
This documentation lives in [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki). Click **Edit page** at the bottom or **Edit on GitHub** in the sidebar to submit a PR—just add or edit Markdown files inside `wiki/zh-cn/` or `wiki/en-us/`, with zero config changes needed.
