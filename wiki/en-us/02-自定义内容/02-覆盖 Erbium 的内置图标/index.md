---
title: Overriding Built-in Icons
description: Replace Erbium's bundled UI, profile, settings, achievement, and theme icons via a resource pack without triggering duplicate-icon warnings.
---

All of Erbium's own UI icons are loaded from the standard resource path `assets/erbium/erbium/icons/`. By placing a replacement file at the **same `erbium` namespace and path** inside a higher-priority resource pack, you can cleanly override any built-in icon.

## How Overriding Works

Erbium scans enabled resource packs in Minecraft's pack order from lowest to highest priority, so higher-priority packs replace lower-priority icons with the same ID.

### Avoiding the Duplicate Icon Warning

All of Erbium's built-in icons use the **`.json` extension** (the parser accepts JSON5 comments and trailing commas inside `.json` files as well).

- **Recommended**: Keep the **exact `.json` extension** when overriding a built-in icon (e.g. `assets/erbium/erbium/icons/profile/user.json`). This replaces the icon cleanly with no warnings.
- **Overriding with `.png` or `.json5`**: The higher-priority pack still takes effect visually, but because Erbium checks whether the same icon ID has multiple file extensions across packs (e.g. both `user.json` and `user.png`), it will display a one-time duplicate-icon toast warning.

## Built-in Icon Path Reference

All built-in icons live under `assets/erbium/erbium/icons/` (browse the full list in the [Erbium repository](https://github.com/ZCT-Studio/erbium/tree/main/platforms/minecraft/src/main/resources/assets/erbium/erbium/icons)):

| Group                     | Example paths (relative to `erbium/icons/`)                                                                                                                                                   | Usage                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Root UI icons             | `erbium.json`, `keyboard.json`, `about.json`, `close.json`, `confirm.json`, `plus.json`, `enter.json`, `action_arrow.json`                                                                    | Main UI, dialogs, and common actions  |
| Platforms & external libs | `minecraft.json`, `fabric.json`, `forge.json`, `neoforge.json`, `emi.json`, `malilib.json`, `libipn.json`                                                                                     | Source and external keybinding badges |
| `profile/`                | `profile/user.json`, `profile/default.json`, `profile/add.json`, `profile/import.json`, `profile/keyboard.json`, `profile/shortcut.json`                                                      | Profile cards and toolbar actions     |
| `filter/`                 | `filter/all.json`, `filter/conflicts.json`, `filter/unbound.json`                                                                                                                             | List filter buttons                   |
| `sort/`                   | `sort/minecraft_first.json`, `sort/mod_first.json`, `sort/text_asc.json`, `sort/text_desc.json`                                                                                               | Sort mode icons                       |
| `settings/`               | `settings/general.json`, `settings/bindings.json`, `settings/conflicts.json`, `settings/profiles.json`, `settings/personalization.json`, `settings/themes.json`, `settings/achievements.json` | Settings sidebar sections             |
| `theme/`                  | `theme/er2o3.json`, `theme/erbium_encounter.json`, `theme/optical_fiber.json`                                                                                                                 | Theme selector icons                  |
| `achievement/`            | `achievement/sparkle.json`, `achievement/hourglass.json`, `achievement/mouse.json`, etc.                                                                                                      | Achievement card icons                |
| `key/`                    | `key/windows.json`, `key/command.json`, `key/menu.json`                                                                                                                                       | Special key cap icons                 |

> **Dynamic Player Head**: `erbium:player_head` dynamically renders the current player's head by default, and can also be overridden by providing `assets/erbium/erbium/icons/player_head.json` (or `.png`).

## Example Pack Layout

```text
my-erbium-override.zip
├── pack.mcmeta
└── assets/
    └── erbium/
        └── erbium/
            └── icons/
                ├── erbium.json              # Overrides erbium:erbium
                └── profile/
                    └── user.json            # Overrides erbium:profile/user
```

If you use the **[Icon Pack Studio](https://studio.er.zct-studio.cn/en-us/)**, simply set the **Namespace** to `erbium`, set the icon path ID (e.g. `profile/user`), and keep the default `.json` export format for a warning-free override pack.
