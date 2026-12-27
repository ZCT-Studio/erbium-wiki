---
title: Overriding Built-in Context Data
description: Understand Erbium's key context resolution priority and how to override built-in rules via resource packs or config/erbium/compats/.
---

Erbium ships with built-in context tables for vanilla Minecraft, Erbium itself, and several popular mods (such as JEI, Xaero's Minimap / World Map, and ModernUI). If a bundled rule doesn't fit your setup or a mod changes vanilla key behavior, you can override it at any time.

## Context Resolution Priority (Highest to Lowest)

When resolving a keybinding's scope and conflict policy, Erbium stops at the **first match** in this order:

1. **Local config overrides**: `config/erbium/compats/*.json` / `*.json5` (highest priority)
2. **Mod API declarations**: contexts registered programmatically via Erbium's public API
3. **External resource packs**: `assets/erbium/compats/` across enabled resource packs (higher pack wins; within a pack, version-scoped files beat general files)
4. **Erbium built-in contexts**: bundled default compatibility tables
5. **Native / external library contexts**: Kuma and Forge / NeoForge `IKeyConflictContext`
6. **Fallback**: `UNKNOWN` (or `IN_GAME` for remote server shortcuts)

## Two Ways to Override Built-in Rules

### Option 1: Via Resource Pack (Best for Sharing)

Create a client resource pack and place only the entries you want to change in `assets/erbium/compats/<your-file>.json5`:

```json5
{
  // Only list the keys you want to override; all other built-in keys remain intact
  "key.toggleGui": "IN_GAME",
  "key.debug.overlay": {
    "context": "UNIVERSAL",
    "ignoreConflict": true
  }
}
```

- **Incremental**: you never need to duplicate the entire `minecraft.json5` file.
- **Any filename works**: external resource packs always outrank Erbium's built-in tables, and if multiple external packs edit the same key, the pack higher in your Resource Packs list wins.

### Option 2: Via Local Config (Best for Modpacks & Quick Tweaks)

Drop `.json` or `.json5` files directly into:

```text
config/erbium/compats/
```

(Subfolders are supported.) This layer has the **highest priority of all**—even above mod API declarations and resource packs—making it ideal for modpack `config/` overrides or personal fixes.

> Changes in `config/erbium/compats/` require a game restart, while changes in resource pack `assets/erbium/compats/` reload immediately when you press `F3 + T` in-game.

## Browsing Built-in Context Tables

You can inspect all currently bundled rules in [compats/context/](https://github.com/ZCT-Studio/erbium/tree/main/compats/context) in the main repository. If you spot an inaccurate or missing built-in entry, feel free to report it on [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues).
