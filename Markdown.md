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

## 2. 图片懒加载与点击加载（`[click]`）

### 2.1 默认懒加载与 WebP 转换

- 正文中的所有普通 Markdown 图片会自动注入 `loading="lazy" decoding="async"`，滚动至可视区附近再加载。
- 图片放在 `public/wiki/` 下，带文字的截图按语言存放，共用图片放在 `public/wiki/common/`。使用以 `/wiki/` 开头的路径，可直接写原图的 PNG、JPG、JPEG 文件名，也可以写同名的 `.webp`。普通图片和点击加载图片都会自动使用 WebP。

### 2.2 点击加载指令（`[click]`）

对于体积较大的高清截图或折叠演示图，可以在标准 Markdown 图片的 `title` 位置使用保留标记 `[click]`（可选 `~标题`）：

| Markdown 写法 | 行为 |
| --- | --- |
| `![](a.webp)` | 普通懒加载图片 |
| `![](a.webp "普通标题")` | 普通懒加载图片，标题为「普通标题」 |
| `![](a.webp "[click]")` | 渲染为点击加载占位卡片，点击前不请求图片，无标题 |
| `![](a.webp "[click]~高清截图")` | 渲染为点击加载占位卡片，点击前不请求图片，标题为「高清截图」 |

### 兼容性与扩展约定

- **标准 Markdown 兼容**：普通 Markdown 引擎会直接把引号内容视为普通图片标题，图片仍能正常显示，不会破坏文档可读性。
- **保留标记格式**：采用 `[<指令名>]` 或 `[<指令名>]~<标题>` 的统一格式，后续如需扩展其他图片行为可直接沿用。

---

## 3. 特殊嵌入（`[!MD]` 与 `[!WEB]`）

### 3.1 Markdown 嵌入（`> [!MD]`）

支持三种嵌入形式（均可使用 `#锚点` 仅嵌入指定章节，支持多个链接按从上到下顺序拼接）：

1. **带标题边框卡片**（默认 `copy: true`、`link: true`；启用 `link` 时点击标题跳转）：

```markdown
> [!MD]
>
> [兼容性说明](../01-基础使用/01-兼容性说明/index.md#关于兼容性的现实)
```

2. **无标题边框卡片**（使用 `[=](链接)`；默认 `copy: false`、`link: false`；开启复制或跳转时顶部加粗边框，跳转按钮位于复制按钮左侧）：

```markdown
> [!MD]
>
> [=](../01-基础使用/01-兼容性说明/index.md)
>
> ---
> height: 240px
>
> copy: true
>
> link: auto
```

3. **无边框完全内嵌**（使用 `[+](链接)`，直接按顺序插入正文；`lazy` 与 `click` 在此模式不生效）：

```markdown
> [!MD]
>
> [+](../01-基础使用/01-兼容性说明/index.md#关于兼容性的现实)
```

#### `[!MD]` 配置项（`---` 下方，无序，冒号后可加空格、冒号前不可加空格）

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `height` | `0` / `<N>px` / `<N>%` | 最大高度（`0` 为不限制；`%` 按视口高度 `vh` 计算） |
| `copy` | `true` / `false` / `auto` | 是否显示复制原始 Markdown 按钮 |
| `link` | `true` / `false` / `auto` | 是否允许跳转（有标题点标题，无标题在复制按钮左侧显示跳转按钮） |
| `heading` | `true` / `false` / `auto` | 引用 `#锚点` 章节时是否保留该锚点标题本身（模式 1/2 默认 `false`，模式 3 默认 `true`；整文件引用不受影响） |
| `adapt` | `true` / `false` / `auto` / `0`–`6` | 是否按上级标题层级自动对齐嵌入内容的标题（最小标题始终对齐为 `上级层级 + 1`，支持升/降级，最高封顶 `######`；填数字可显式指定上级 `#` 数，`0` 与 `1` 均等效于顶层 `#` → `##`；模式 3 默认 `true`，模式 1/2 默认 `false`） |
| `lazy` | `true` / `false` | 是否延迟加载（默认 `true`，模式 3 不生效） |
| `click` | `true` / `false` | 是否点击后才按需请求并显示（默认 `false`，模式 3 不生效；`[!MD]` 在 `click: true` 时会拆分为独立 `/embed-fragments/*.json` 片段按需拉取，不内联在主页面 HTML 中） |

### 3.2 网页嵌入（`> [!WEB]`）

1. **本地 HTML / CSS / JS 沙箱嵌入**（标题可选；默认 `copy: false`、`height: 0`、`lazy: true`、`click: false`）：

```markdown
> [!WEB]
>
> 交互演示
>
> ---
> html: demo.html
>
> css: demo.css
>
> js: demo.js
>
> copy: true
>
> height: 320px
```

2. **外部网站嵌入**（支持 `<链接>`、不带 `<>` 的裸链接或 `[标题](链接)`；默认 `title: false`、`link: true`、`lazy: true`、`click: false`）：

```markdown
> [!WEB]
>
> <https://er.zct-studio.cn>
>
> ---
> title: true
>
> link: true
>
> height: 420px
>
> click: true
```

- `title`：无显式标题时是否尝试展示网页原生 `<title>`（默认 `false`）。
- `link`：有标题时点击标题跳转，无标题时在右上角显示跳转按钮。
- `---` 下方的所有配置项均为**无序**。

### 3.3 SVG 嵌入（`___` / `> [!SVG]` / `---`）

直接内联渲染 SVG（支持 `currentColor` 随深浅主题自适应），在 SVG 区域内缩放（触控板/双指捏合或 `Ctrl/Cmd + 滚轮`）仅缩放 SVG 本身，不会放大整个网页；放大后支持拖拽平移，双击或点击右下角百分比徽章可重置为 `100%`。

````markdown
___
> [!SVG]

```svg
<svg viewBox="0 0 300 20">
  <path d="M0 10 Q75 -5 150 10 T300 10"
        fill="none" stroke="currentColor"/>
</svg>
```
***
title: 波浪线示例

copy: auto

width: 0

height: 0
---
````

无配置项时可省略 `***` 与参数段，直接用 `---` 闭合。

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `title` | 文本（可选） | 卡片标题；不填时不要声明 `title` |
| `copy` | `true` / `false` / `auto` | 是否显示标题栏复制按钮（点击复制 SVG 源码；默认/`auto` 为 `false`） |
| `width` | `0` / `<N>px` / `<N>%` | 宽度（`0` 为使用 SVG 自身值 / `viewBox` 宽度） |
| `height` | `0` / `<N>px` / `<N>%` | 高度（`0` 为使用 SVG 自身值 / 按比例自适应；`%` 按视口高度 `vh` 计算） |

- 整页「复制 Markdown」或浏览器选中复制时，SVG 保持原样复制；点击卡片标题栏的复制按钮则复制原始 SVG 源码。

### 3.4 条件渲染（`[!THEME_LIGHT]` / `[!THEME_DARK]` / `[!LANGUAGE_xxx]`）

按当前深浅主题或页面语言条件渲染块内 Markdown（支持嵌套，包括嵌套 `[!SVG]`、`[!MD]`、`[!WEB]` 或其他条件块）：

```markdown
___
> [!THEME_LIGHT]
***

浅色主题下显示的 Markdown
---

___
> [!THEME_DARK]
***

深色主题下显示的 Markdown
---

___
> [!LANGUAGE_zh-cn]
***

仅中文页面显示的 Markdown
---
```

- `[!LANGUAGE_xxx]` 大小写不敏感，`_` 会自动规范化为 `-`（如 `[!LANGUAGE_zh-cn]`、`[!LANGUAGE_zh_CN]`、`[!LANGUAGE_zh]`、`[!LANGUAGE_en-us]`、`[!LANGUAGE_en]`）。
- 主题切换即时生效（无闪烁）；未翻译的回退语言页面也会按当前页面语言（`<html lang>`）正确匹配 `LANGUAGE_xxx`。
- `***` 分隔线可省略；`---` 与正文之间可不留空行。

### 3.5 无翻译块（`[!NT]` 与 `<!-- crowdin:ignore -->`）

用于在 `wiki/zh-cn/` 中标记**不提交 Crowdin 翻译、且各翻译语言保持与源块完全一致**的内容（上传 Crowdin 前替换为占位符，拉取译文后自动原样回填；渲染时直接输出内部内容，不生成额外容器）。

支持以下两种写法（均跳过代码围栏内的示例，可嵌套 `[!SVG]` / `[!MD]` / `[!WEB]` / 条件块）：

```markdown
___
> [!NT]
***

这里的内容不送去 Crowdin 翻译，各语言版本保持一致。
---

<!-- crowdin:ignore -->
这里的内容同样不送去 Crowdin 翻译，各语言版本保持一致。
<!-- /crowdin:ignore -->
```

- `[!NT]` 的 `***` 分隔线可省略；`<!-- crowdin:ignore -->` 也支持行内使用及 `:start` / `:end`（`<!-- crowdin:ignore:start --> ... <!-- crowdin:ignore:end -->` / `<!-- crowdin:end -->`）写法。

### 3.6 特殊引用目录（`refs-` 前缀）

在 `wiki/` 目录中，任何以 `refs-` 开头的**文件夹或文件**（如 `refs-snippets/`、`refs-demo.md`）均**不会被解析为独立文档页面**（不会生成路由、侧边栏项、搜索索引或 OG 卡片），但仍可被 `[!MD]` 与 `[!WEB]` 正常引用。

- 若需要在文档目录旁存放非文档素材（包括图标或引用片段），可为其加上 `refs-` 前缀；**建议统一放入 `refs-` 开头的文件夹内**，避免目录混乱。

---

## 4. 文档 Frontmatter

每篇文档顶部使用 YAML Frontmatter 声明元数据：

```yaml
---
title: 图标包制作
description: 从零制作自定义图标资源包，支持 PNG 与主题自适应 JSON / JSON5 点阵图标。
---
```

- `title`：文档主标题，同时用于侧边栏显示、OG 预览卡片标题以及英文语义路径别名生成。
- `description`（可选）：页面摘要，用于 Wiki 起始页卡片简介、SEO 与 Telegram / Discord 等应用的 OG 预览卡片。
