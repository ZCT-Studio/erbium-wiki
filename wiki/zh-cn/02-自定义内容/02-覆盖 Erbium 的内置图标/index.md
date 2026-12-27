---
title: 覆盖 Erbium 的内置图标
description: 通过资源包替换 Erbium 自带的界面图标、档案图标、设置图标、成就图标与主题图标，并避免重复图标警告。
---

Erbium 自身的所有界面图标也都存放在标准资源路径 `assets/erbium/erbium/icons/` 下。只要在你的资源包里提供**相同命名空间（`erbium`）和相同路径**的文件，并将其排在更高优先级，就能无缝替换内置图标。

## 覆盖原理与关键注意事项

Erbium 会按 Minecraft 资源包列表顺序从低到高扫描所有资源包，高优先级资源包中的同 ID 图标会覆盖低优先级版本。

### 避免触发「重复图标」提示

Erbium 的内置图标全部使用 **`.json` 扩展名**（虽然文件后缀是 `.json`，但解析器同样支持 JSON5 注释与尾逗号）。

- **推荐做法**：覆盖内置图标时，尽量保持与内置文件**相同的 `.json` 扩展名**（例如 `assets/erbium/erbium/icons/profile/user.json`）。这样替换完全静默，不会产生任何警告。
- **使用 `.png` 或 `.json5` 覆盖时**：画面上高优先级资源包依然会生效，但由于 Erbium 会检测同一 ID 是否同时出现多个扩展名（例如 `user.json` 和 `user.png`），游戏内会弹出一次「重复图标」提示通知。

## 常见内置图标路径速查

所有内置图标位于 `assets/erbium/erbium/icons/`，以下列出常用分类（完整清单可在 [Erbium 源码仓库](https://github.com/ZCT-Studio/erbium/tree/main/platforms/minecraft/src/main/resources/assets/erbium/erbium/icons) 查看）：

| 分类目录           | 示例路径（相对 `erbium/icons/`）                                                                                                                                                                | 用途            |
|----------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|
| 根目录通用图标        | `erbium.json`、`keyboard.json`、`about.json`、`close.json`、`confirm.json`、`plus.json`、`enter.json`、`action_arrow.json`                                                                     | 主界面、弹窗与常用操作图标 |
| 平台与外部库         | `minecraft.json`、`fabric.json`、`forge.json`、`neoforge.json`、`emi.json`、`malilib.json`、`libipn.json`                                                                                     | 模组来源与外部按键库标识  |
| `profile/`     | `profile/user.json`、`profile/default.json`、`profile/add.json`、`profile/import.json`、`profile/keyboard.json`、`profile/shortcut.json`                                                     | 档案卡片与档案栏操作    |
| `filter/`      | `filter/all.json`、`filter/conflicts.json`、`filter/unbound.json`                                                                                                                         | 列表筛选按钮        |
| `sort/`        | `sort/minecraft_first.json`、`sort/mod_first.json`、`sort/text_asc.json`、`sort/text_desc.json`                                                                                            | 排序方式图标        |
| `settings/`    | `settings/general.json`、`settings/bindings.json`、`settings/conflicts.json`、`settings/profiles.json`、`settings/personalization.json`、`settings/themes.json`、`settings/achievements.json` | 设置侧边栏各分组图标    |
| `theme/`       | `theme/er2o3.json`、`theme/erbium_encounter.json`、`theme/optical_fiber.json`                                                                                                             | 主题选择器预览图标     |
| `achievement/` | `achievement/sparkle.json`、`achievement/hourglass.json`、`achievement/mouse.json` 等                                                                                                      | 成就卡片图标        |
| `key/`         | `key/windows.json`、`key/command.json`、`key/menu.json`                                                                                                                                   | 特殊功能键图标       |

> **特殊动态图标**：`erbium:player_head` 默认动态渲染当前玩家头像；如果你在 `assets/erbium/erbium/icons/player_head.json`（或 `.png`）放置了同名文件，它也会被你的自定义图标覆盖。

## 目录结构示例

```text
my-erbium-override.zip
├── pack.mcmeta
└── assets/
    └── erbium/
        └── erbium/
            └── icons/
                ├── erbium.json              # 覆盖主图标 erbium:erbium
                └── profile/
                    └── user.json            # 覆盖玩家档案图标 erbium:profile/user
```

如果使用 **[在线图标包工坊](https://studio.er.zct-studio.cn/zh-cn/)** 制作覆盖包，只需把顶部的 **命名空间** 改为 `erbium`，把图标路径 ID 填成对应路径（例如 `profile/user`），保持默认的 `.json` 导出格式即可直接打包使用，不会触发重复图标提示。
