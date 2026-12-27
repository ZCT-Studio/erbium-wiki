---
title: Icon Packs
description: Create custom Erbium icon resource packs with the online Icon Pack Studio, pack structure, PNG & JSON5 pixel format, and optional translations.
---

Want custom icons for your **Profile cards** or **Action Wheel** in Erbium? Package them as a standard Minecraft resource pack and enable it in `resourcepacks/`.

> **Prefer a visual workflow?** Open the **[Erbium Icon Pack Studio](https://studio.er.zct-studio.cn/en-us/)** — 100% local in your browser. Upload and rename PNGs, paint JSON5 pixel grids with live two-way code sync, upload a `pack.png` cover image, set your pack description and optional translations, and download a ready-to-use `.zip` pack.

## Resource Pack Structure

Erbium scans `assets/<namespace>/erbium/icons/` across all enabled resource packs:

```text
my-erbium-icons.zip
├── pack.mcmeta
├── pack.png                                 # Optional pack cover image
└── assets/
    └── my_icons/                            # Your namespace (lowercase, digits, _)
        ├── erbium/
        │   └── icons/
        │       ├── star.json5               # Icon ID: my_icons:star
        │       └── combat/
        │           └── sword.png            # Icon ID: my_icons:combat/sword
        └── lang/                            # Optional display names
            ├── en_us.json
            └── zh_cn.json
```

### Good to Know

- **Subfolders are supported**: nested folders under `icons/` become part of the icon ID (for example `combat/sword.png` → `my_icons:combat/sword`).
- **Avoid duplicate IDs**: do not put both `star.png` and `star.json5` at the same path, or Erbium will show a duplicate-icon warning in-game.

## Supported Icon Formats

### PNG Icons

Drop any `.png` file from `1×1` up to `4096×4096`. Great for detailed artwork or existing pixel sprites.

### JSON5 / JSON Pixel Grid Icons

Lightweight pixel icons that can **automatically adapt to the player's active Erbium theme**. Maximum file size is `64 KiB` (65,536 characters):

```json5
{
  size: "16x16",
  palette: {
    ".": null,            // Transparent pixel
    "a": "${accent}",     // Follows active theme accent color
    "i": "${ink}",        // Follows active theme ink color
    "g": "#FFDF57",       // Fixed RGB color (#AARRGGBB is also supported)
  },
  pixels: [
    "................",
    ".......a........",
    "......aaa.......",
    // ... 16 rows total, 16 characters per row
  ]
}
```

- `size`: `"WxH"` string from `1x1` up to `64x64`.
- `palette`: each key must be a **single character**, mapped to `null` (transparent), `#RRGGBB`, `#AARRGGBB`, or a theme token `${...}`.
- `pixels`: array with exact height rows, each of exact width length, using only characters declared in `palette`.

### Theme Tokens

Theme tokens (case-insensitive, `_` and `-` ignored) automatically adjust between themes:

| Token                             | Meaning                        |
| --------------------------------- | ------------------------------ |
| `${accent}`                       | Theme accent color             |
| `${ink}` / `${text}`              | Primary text color             |
| `${muted}`                        | Muted text color               |
| `${warning}`                      | Warning highlight color        |
| `${border}`                       | Border color                   |
| `${surface}`                      | Main surface background        |
| `${sidebar}` / `${toolbar}`       | Sidebar / toolbar surface      |
| `${button}` / `${buttonHover}`    | Button default / hover surface |
| `${tooltip}` / `${tooltipBorder}` | Tooltip surface / border       |
| `${active}` / `${highlight}`      | Active fill / highlight color  |

## Optional Translations

To show friendly names in the icon picker, add language files under `assets/<namespace>/lang/` using the key `erbium.icon.<namespace>:<path>`:

```json
{
  "erbium.icon.my_icons:star": "Star",
  "erbium.icon.my_icons:combat/sword": "Sword"
}
```

## Installing & Testing

1. Drop the `.zip` into your Minecraft instance's `resourcepacks/` folder.
2. Enable it under **Options → Resource Packs**.
3. Open Erbium and pick your new icons when editing profiles or Action Wheel slots.
