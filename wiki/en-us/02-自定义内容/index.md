---
title: Custom Content
description: "Overview of custom assets and data supported by Erbium: icon packs, overriding built-in icons, context data packs, and overriding built-in context data."
---

Beyond editing keybindings and profiles in-game, Erbium lets players, resource pack creators, and modpack authors extend and customize two core areas via standard **Minecraft resource packs** or local config files: **Icons** and **Key Context Data**.

## What Can You Customize?

### 1. Icon Assets

Customize icons used in Erbium's **Profile cards**, **Action Wheel**, and UI:

- **[Icon Packs](/en-us/custom-content/icon-packs/)**: Create your own icon pack from scratch using PNGs or theme-aware JSON5 pixel grids—or use the **[Online Icon Pack Studio](https://studio.er.zct-studio.cn/en-us/)** to build and export a `.zip` directly in your browser.
- **[Overriding Built-in Icons](/en-us/custom-content/overriding-built-in-icons/)**: Replace Erbium's bundled UI, profile, settings, achievement, and theme icons at their original paths for a cohesive custom look.

### 2. Key Context Data

Tell Erbium exactly when a mod's keybinding is active (e.g. only while hovering in a specific GUI) so conflict detection stays accurate with fewer false positives:

- **[Context Data Packs](/en-us/custom-content/context-data-packs/)**: Author key context tables for third-party mods with hierarchical scopes, wildcards, `combineWith` policies, and mod version selectors.
- **[Overriding Built-in Context Data](/en-us/custom-content/overriding-built-in-context-data/)**: Override Erbium's bundled vanilla or mod context rules using higher-priority resource packs or local `config/erbium/compats/` files.

## Pack Format Note

Because both icon rendering and key conflict detection run on the client, **both icon packs and context data packs are loaded as standard Minecraft client resource packs (`resourcepacks/`)**, not world `datapacks/`. You can even ship custom icons and custom key context tables together inside the same resource pack.
