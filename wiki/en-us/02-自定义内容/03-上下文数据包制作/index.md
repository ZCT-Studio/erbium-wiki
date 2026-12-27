---
title: Context Data Packs
description: Author Erbium key context tables for third-party mods to reduce false-positive key conflict alerts.
---

In large modpacks, two bindings often share the same physical key without ever actually colliding—for example, one only triggers when hovering an item in a GUI while the other only runs in-world.

By writing a **Context Data Pack**, you tell Erbium the true active scope of each keybinding so conflict detection stays accurate.

## Pack Structure & Location

Key conflict detection runs strictly on the client, so context data packs are loaded as **client resource packs** (`resourcepacks/`), with `.json` or `.json5` files placed under `assets/erbium/compats/`:

```text
my-context-pack.zip
├── pack.mcmeta
└── assets/
    └── erbium/
        └── compats/
            ├── my_mod.json5                 # General rule table
            └── some_mod/                    # Optional version-scoped table
                └── >=2.0.0.json5
```

> To restrict rules to specific versions of a mod, place the file at `assets/erbium/compats/<modid>/<selector>.json5` (or declare `"versions": ">=2.0.0 <3.0.0"` in the root JSON5 object). The rules load only when `<modid>` is installed and matches the version expression.

## Rule Table Syntax

The root object maps keybinding names (supporting `*` wildcards) to a scope string, a scope array, or a policy object:

```json5
{
  // 1. Single base scope
  "key.mymod.dash": "IN_GAME",

  // 2. Hierarchical sub-scope (gui:<namespace>/<path> or in_game:<namespace>/<path>)
  "key.mymod.recipe_hover": "gui:mymod/hover",

  // 3. Multiple active scopes
  "key.mymod.quick_bag": ["IN_GAME", "gui:minecraft/container"],

  // 4. Object form with conflict policy
  "key.mymod.modifier": {
    "context": "UNIVERSAL",
    "ignoreConflict": true
  },
  "key.mymod.combo_action": {
    "context": "IN_GAME",
    "combineWith": ["mymod:key.mymod.modifier", "minecraft:key.hotbar.*"]
  }
}
```

### Valid Scope Values

- **Base scopes**:
  - `"UNIVERSAL"` — active everywhere; conflicts with any known scope.
  - `"GUI"` — active in all screens; covers every `gui:*` sub-scope.
  - `"IN_GAME"` — active in-world; covers every `in_game:*` sub-scope.
  - `"UNKNOWN"` — unknown scope (must be declared alone, never mixed in an array).
- **Hierarchical sub-scopes**:
  - Format: `gui:<namespace>/<path>` or `in_game:<namespace>/<path>` (lowercase letters, digits, `_`, `.`, `-`, `/`).
  - Parent scopes cover child scopes (e.g. `gui:minecraft/container` covers `gui:minecraft/container/creative`), while sibling sub-scopes (such as `gui:jei/hover` and `gui:jei/focused_search`) do **not** conflict with each other.

### Policy Object Fields

| Field            | Type            | Description                                                                                      |
| ---------------- | --------------- | ------------------------------------------------------------------------------------------------ |
| `context`        | string or array | Active scope(s) for this keybinding (required in object form)                                    |
| `ignoreConflict` | boolean         | When `true`, suppresses conflict alerts for this key (useful for modifier keys)                  |
| `combineWith`    | string array    | Binding patterns (supports `*`) intended to be combined with this key without flagging conflicts |

### Wildcards & Matching Priority

Keys support `*` wildcards. Within a table, rules match in order of: **exact match > higher non-wildcard character count > lexicographical order**.

## Quick Start: Export a Ready-to-Edit Template

You don't need to hunt for keybinding IDs by hand. Erbium's built-in key context dump exports all loaded keybindings grouped by category into ready-to-edit `.json5` files with Chinese/English comments at:

```text
.cache/erbium/dump/key_context/<timestamp>/
```

Pick the file for your target mod, replace `"UNKNOWN"` with the right scopes, and drop it into `assets/erbium/compats/` in your resource pack.
