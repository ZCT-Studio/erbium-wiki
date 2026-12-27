---
title: 上下文数据包制作
description: 为第三方模组编写 Erbium 按键上下文（作用域）规则表，减少跨模组键位冲突误报。
---

在大型整合包里，很多按键虽然绑在同一颗键上，但实际只在完全不同的场景下生效（例如一个只在背包界面悬停物品时生效，另一个只在世界内移动时生效）。

通过编写**上下文数据包**，你可以告诉 Erbium 每个按键的真实生效作用域，从而让冲突检测更精准，减少「作用域未知」或假冲突提示。

## 放置路径与打包结构

按键冲突判定完全在客户端运行，因此上下文数据包以**客户端资源包**（`resourcepacks/`）形式加载，规则文件统一放在 `assets/erbium/compats/` 下（支持 `.json` 和 `.json5`）：

```text
my-context-pack.zip
├── pack.mcmeta
└── assets/
    └── erbium/
        └── compats/
            ├── my_mod.json5                 # 通用规则表
            └── some_mod/                    # 可选：按模组版本生效的规则表
                └── >=2.0.0.json5
```

> 如果你的资源包只需要针对某个模组的特定版本生效，可以把文件放进 `assets/erbium/compats/<modid>/<版本表达式>.json5`，或者在 JSON5 根对象中写 `"versions": ">=2.0.0 <3.0.0"`。只有当 `<modid>` 已安装且版本匹配时，该表才会生效。

## 规则表写法

文件根对象是一个键值对映射：**键**为按键名称（支持 `*` 通配符），**值**可以是单个作用域字符串、作用域数组，或带冲突策略的对象：

```json5
{
  // 1. 单个基础作用域
  "key.mymod.dash": "IN_GAME",

  // 2. 单个细分作用域（gui:<命名空间>/<路径> 或 in_game:<命名空间>/<路径>）
  "key.mymod.recipe_hover": "gui:mymod/hover",

  // 3. 多个作用域并存
  "key.mymod.quick_bag": ["IN_GAME", "gui:minecraft/container"],

  // 4. 带高级冲突策略的对象写法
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

### 可用的作用域值

- **基础作用域**：
  - `"UNIVERSAL"`：全局生效，与任意其他已知作用域都会冲突。
  - `"GUI"`：所有界面生效，会覆盖所有 `gui:*` 子作用域。
  - `"IN_GAME"`：游戏世界内生效，会覆盖所有 `in_game:*` 子作用域。
  - `"UNKNOWN"`：未知作用域（须单独声明，不能与其他作用域放进同一个数组）。
- **自定义层级子作用域**：
  - 格式为 `gui:<命名空间>/<路径>` 或 `in_game:<命名空间>/<路径>`（仅允许小写字母、数字、`_`、`.`、`-`、`/`）。
  - 层级之间存在包含关系：例如 `gui:minecraft/container` 会覆盖 `gui:minecraft/container/creative`，而两个平级子作用域（如 `gui:jei/hover` 与 `gui:jei/focused_search`）之间**不会**互相冲突。

### 高级冲突策略字段

| 字段               | 类型     | 说明                              |
|------------------|--------|---------------------------------|
| `context`        | 字符串或数组 | 该按键的生效作用域（对象写法必填）               |
| `ignoreConflict` | 布尔值    | 为 `true` 时忽略该按键的冲突提示（常用于修饰键）    |
| `combineWith`    | 字符串数组  | 允许与该按键组合使用的其他按键匹配模式（支持 `*` 通配符） |

### 通配符与匹配优先级

同一个规则表内，键名支持 `*` 通配符。匹配顺序为：**精确匹配 > 非通配符字符更多的模式 > 字典序**。

## 快速上手：用内置导出功能生成模板

不用手动去翻每个模组的按键 ID。Erbium 内置了上下文导出工具，可以把当前实例里所有已加载的按键按分类导出为带中英文注释的 `.json5` 模板，保存在：

```text
.cache/erbium/dump/key_context/<时间戳>/
```

你只需把导出的文件挑出目标模组，把里面的 `"UNKNOWN"` 改成准确的作用域，再放进资源包的 `assets/erbium/compats/` 即可测试。
