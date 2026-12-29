# Erbium-Wiki Markdown 扩展语法说明

Erbium-Wiki 在标准 GitHub Flavored Markdown（GFM）的基础上，支持以下扩展语法。所有扩展均保持与标准 Markdown 引擎（GitHub、VS Code、Obsidian、Crowdin 等）的向后兼容。

---

## 行内文本与代码

单反引号用于可翻译的文字，双反引号用于需要保留原文的按键、命令和路径。两种写法都支持点击复制。

~~~md
打开`组合键择长`，再按``Ctrl+R``。
~~~

翻译页面后，点击单反引号中的文字会复制译文，点击双反引号中的代码会复制原文。

## 1. GitHub Alerts（提示引用块）

Wiki 支持五种 GitHub 提示引用块和三种自定义类型。标题随页面语言切换，颜色随深浅主题切换。

| 语法标记 | 中文标题 | 英文标题 | 适用场景 |
| --- | --- | --- | --- |
| `> [!NOTE]` | 注意 | Note | 补充背景信息或一般说明 |
| `> [!TIP]` | 提示 | Tip | 推荐用法、效率建议或最佳实践 |
| `> [!IMPORTANT]` | 重要 | Important | 必须了解的关键机制或前提条件 |
| `> [!WARNING]` | 警告 | Warning | 潜在陷阱、兼容限制或需特别注意的操作 |
| `> [!CAUTION]` | 危险 | Caution | 高风险操作或可能造成数据/配置损失的事项 |
| `> [!DESCRIPTION]` | 介绍 | Description | 介绍章节、模组或功能 |
| `> [!NOTICE]` | 告示 | Notice | 说明内容更新或维护安排 |
| `> [!IMPORTANT_NOTICE]` | 重要告示 | Important Notice | 需要读者优先留意的变更或安排 |

### 示例

```markdown
> [!NOTE]
> 这里填写普通补充说明，支持多行段落与行内代码。

> [!WARNING]
> 修改前建议先备份配置文件。
```

> **Crowdin 翻译注意**：翻译时请保留上表中的所有 `[!类型]` 标记，只翻译正文。

---

## 2. 图片懒加载与点击加载（`[click-to-load]`）

### 2.1 默认懒加载与 WebP 转换

- 正文中的所有普通 Markdown 图片会自动注入 `loading="lazy" decoding="async"`，滚动至可视区附近再加载。
- 图片放在 `public/wiki/` 下，带文字的截图按语言存放，共用图片放在 `public/wiki/common/`。使用以 `/wiki/` 开头的路径，可直接写原图的 PNG、JPG、JPEG 文件名，也可以写同名的 `.webp`。普通图片和点击加载图片都会自动使用 WebP。

### 2.2 点击加载指令（`[click-to-load]`）

对于体积较大的高清截图或折叠演示图，可以在标准 Markdown 图片的 `title` 位置使用保留标记 `[click-to-load]`（可选 `~标题`）：

| Markdown 写法                          | 行为                             |
|--------------------------------------|--------------------------------|
| `![](a.webp)`                        | 普通懒加载图片                        |
| `![](a.webp "普通标题")`                 | 普通懒加载图片，标题为「普通标题」              |
| `![](a.webp "[click-to-load]")`      | 渲染为点击加载占位卡片，点击前不请求图片，无标题       |
| `![](a.webp "[click-to-load]~高清截图")` | 渲染为点击加载占位卡片，点击前不请求图片，标题为「高清截图」 |

### 兼容性与扩展约定

- **标准 Markdown 兼容**：普通 Markdown 引擎会直接把引号内容视为普通图片标题，图片仍能正常显示，不会破坏文档可读性。
- **保留标记格式**：采用 `[<指令名>]` 或 `[<指令名>]~<标题>` 的统一格式，后续如需扩展其他图片行为可直接沿用。

---

## 3. 文档 Frontmatter

每篇文档顶部使用 YAML Frontmatter 声明元数据：

```yaml
---
title: 图标包制作
description: 从零制作自定义图标资源包，支持 PNG 与主题自适应 JSON / JSON5 点阵图标。
---
```

- `title`：文档主标题，同时用于侧边栏显示、OG 预览卡片标题以及英文语义路径别名生成。
- `description`（可选）：页面摘要，用于 Wiki 起始页卡片简介、SEO 与 Telegram / Discord 等应用的 OG 预览卡片。
