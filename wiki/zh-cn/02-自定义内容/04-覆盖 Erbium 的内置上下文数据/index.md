---
title: 覆盖 Erbium 的内置上下文数据
description: 了解 Erbium 上下文规则的完整优先级，以及如何通过资源包或 config/erbium/compats/ 覆盖内置规则。
---

Erbium 内置了原版 Minecraft、Erbium 自身以及部分常用模组（如 JEI、Xaero's Minimap / World Map、ModernUI 等）的上下文规则表。如果你觉得某条内置规则不符合你的整合包实际情况（例如某个模组改写了原版按键行为），可以随时覆盖它。

## 上下文规则优先级（从高到低）

当 Erbium 解析一个按键的作用域与冲突策略时，严格按以下顺序查找，**命中即止**：

1. **本地配置覆盖**：`config/erbium/compats/*.json` / `*.json5`（最高优先级）
2. **模组公共 API 声明**：模组通过 Erbium API 注册的上下文
3. **外部资源包**：已启用资源包中的 `assets/erbium/compats/`（资源包列表中靠上的优先；同一包内，版本限定文件优先于通用文件）
4. **Erbium 内置上下文**：模组自带的默认兼容表
5. **原生/外部库上下文**：Kuma、Forge / NeoForge 原生 `IKeyConflictContext`
6. **回退默认值**：`UNKNOWN`（服务端远程快捷键默认 `IN_GAME`）

## 两种覆盖方式

### 方式一：通过资源包覆盖（适合制作公开覆盖包）

新建一个客户端资源包，把需要修改的条目写进 `assets/erbium/compats/<自定义文件名>.json5`：

```json5
{
  // 只需写出你想覆盖的按键，未提及的内置按键会自动保留原规则
  "key.toggleGui": "IN_GAME",
  "key.debug.overlay": {
    "context": "UNIVERSAL",
    "ignoreConflict": true
  }
}
```

- **增量生效**：你不需要把整个 `minecraft.json5` 复制一遍，只写你要改动的几条即可。
- **文件名自由**：因为外部资源包整体优先级高于内置上下文，文件名不必与内置文件同名；如果多个外部资源包修改了同一个按键，资源包列表里排在更上方的会生效。

### 方式二：通过本地配置覆盖（适合个人微调或整合包分发）

直接把 `.json` 或 `.json5` 文件放入游戏实例的：

```text
config/erbium/compats/
```

目录（支持子文件夹）。这一层拥有**全场最高优先级**，甚至可以覆盖模组通过 API 声明的上下文，非常适合整合包作者随 `config/` 目录直接分发，或玩家自己快速排错。

> 修改 `config/erbium/compats/` 后需要重启游戏生效；修改资源包内的 `assets/erbium/compats/` 只需在游戏内按 `F3 + T` 重载资源包即可生效。

## 查看当前内置上下文源码

想参考 Erbium 目前内置了哪些规则，可以直接查看主仓库的 [compats/context/](https://github.com/ZCT-Studio/erbium/tree/main/compats/context) 目录；如果你发现某条内置规则有误或缺失，也欢迎前往 [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues) 提交上下文反馈。
