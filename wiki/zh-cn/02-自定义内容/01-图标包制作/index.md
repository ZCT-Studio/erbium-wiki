---
title: 图标包制作
description: 制作 Erbium 自定义图标资源包：使用在线图标包工坊、目录结构、PNG 与 JSON5 像素点阵规范及多语言翻译。
---

想给 Erbium 的**档案卡片**或**按键轮盘**换上更好看的自定义图标？你可以直接把图标做成标准 Minecraft 资源包，放进游戏 `resourcepacks/` 目录启用即可。

> **懒得手写文件结构？** 直接打开 **[Erbium 在线图标包工坊](https://studio.er.zct-studio.cn/zh-cn/)** —— 纯浏览器本地运行，支持上传 PNG 重命名、在线画 JSON5 像素点阵（画板与源码实时双向同步）、上传资源包封面 `pack.png`、填写描述与中英翻译，一键打包成可直接放进游戏的 `.zip` 资源包。

## 资源包目录结构

Erbium 会自动扫描所有已启用资源包下的 `assets/<命名空间>/erbium/icons/` 目录：

```text
my-erbium-icons.zip
├── pack.mcmeta
├── pack.png                                 # 可选：资源包封面图
└── assets/
    └── my_icons/                            # 你的命名空间（小写字母、数字、下划线）
        ├── erbium/
        │   └── icons/
        │       ├── star.json5               # 图标 ID：my_icons:star
        │       └── combat/
        │           └── sword.png            # 图标 ID：my_icons:combat/sword
        └── lang/                            # 可选：给图标起更好听的显示名
            ├── zh_cn.json
            └── en_us.json
```

### 几点需要注意

- **支持子目录**：`icons/` 下可以按分类建子文件夹，子路径会直接拼进图标 ID（例如 `combat/sword.png` → `my_icons:combat/sword`）。
- **避免同名冲突**：同一个路径下不要同时放 `star.png` 和 `star.json5`，否则游戏内会弹出重复图标警告。

## 支持的图标格式

### PNG 图片图标

直接放 `.png` 文件即可，尺寸支持 `1×1` 到 `4096×4096`。适合绘制精细图案或直接导入现成的像素画。

### JSON5 / JSON 像素点阵图标

适合做轻量矢量风格图标，而且可以**自动跟随玩家的 Erbium 主题变色**。单个文件大小上限为 `64 KiB`（65536 字符）：

```json5
{
  size: "16x16",
  palette: {
    ".": null,            // 透明像素
    "a": "${accent}",     // 跟随当前主题的强调色
    "i": "${ink}",        // 跟随当前主题的文字色
    "g": "#FFDF57",       // 固定 RGB 颜色（也支持 #AARRGGBB）
  },
  pixels: [
    "................",
    ".......a........",
    "......aaa.......",
    // ... 共 16 行，每行 16 个字符
  ]
}
```

- `size`：格式为 `"宽x高"`，支持 `1x1` 到 `64x64`。
- `palette`：每个键必须是**单个字符**，值可以是 `null`（透明）、`#RRGGBB`、`#AARRGGBB` 或主题变量 `${...}`。
- `pixels`：行数必须等于高度，每行长度必须等于宽度，且每个字符都必须在 `palette` 中声明。

### 可用的主题变量

使用 `${变量名}` 时（不区分大小写，忽略 `_` 和 `-`），图标会自动适配当前 Erbium 主题（例如暗色 Erbium 与浅色 Er₂O₃）：

| 变量                                | 用途说明        |
|-----------------------------------|-------------|
| `${accent}`                       | 主题强调色       |
| `${ink}` / `${text}`              | 主文字色        |
| `${muted}`                        | 次要文字色       |
| `${warning}`                      | 警告高亮色       |
| `${border}`                       | 边框色         |
| `${surface}`                      | 主背景面        |
| `${sidebar}` / `${toolbar}`       | 侧边栏 / 工具栏背景 |
| `${button}` / `${buttonHover}`    | 按钮默认 / 悬停背景 |
| `${tooltip}` / `${tooltipBorder}` | 提示框背景 / 边框  |
| `${active}` / `${highlight}`      | 激活填充 / 高亮色  |

## 为图标添加翻译名称（可选）

如果希望玩家在图标选择器里看到中文或英文名称（而不是原始 ID），只需在 `assets/<命名空间>/lang/` 下添加语言文件，键名格式为 `erbium.icon.<命名空间>:<路径>`：

```json
{
  "erbium.icon.my_icons:star": "星星",
  "erbium.icon.my_icons:combat/sword": "长剑"
}
```

## 安装与测试

1. 将打包好的 `.zip` 放入 Minecraft 实例的 `resourcepacks/` 目录。
2. 进入游戏 → **选项 → 资源包**，启用你的图标包。
3. 打开 Erbium 界面，在编辑档案或配置按键轮盘图标时，即可在图标选择器里看到你的新图标。
