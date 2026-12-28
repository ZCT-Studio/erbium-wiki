# Erbium-Wiki

Erbium 官方双语文档站（[wiki.er.zct-studio.cn](https://wiki.er.zct-studio.cn)），使用 [Astro](https://astro.build) 与 [Starlight](https://starlight.astro.build) 构建并部署于 GitHub Pages。

## Erbium 站点与仓库导航

| 项目 | 在线地址 | GitHub 仓库 | 许可证 | 说明 |
| --- | --- | --- | --- | --- |
| **Erbium** | [CurseForge](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm) · [Releases](https://github.com/ZCT-Studio/erbium/releases) | [ZCT-Studio/erbium](https://github.com/ZCT-Studio/erbium) | MPL-2.0 | Minecraft 现代键位管理模组、服务端插件与公共 API |
| **Erbium-Web** | [er.zct-studio.cn](https://er.zct-studio.cn) | [ZCT-Studio/erbium-web](https://github.com/ZCT-Studio/erbium-web) | Source-Available · All Rights Reserved | Erbium 官方网站首页 |
| **Erbium-Wiki**（本仓库） | [wiki.er.zct-studio.cn](https://wiki.er.zct-studio.cn) | [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki) | CC-BY-SA 4.0 | Erbium 官方双语文档站 |
| **Erbium-Studio** | [studio.er.zct-studio.cn](https://studio.er.zct-studio.cn) | [ZCT-Studio/erbium-studio](https://github.com/ZCT-Studio/erbium-studio) | GNU AGPL-3.0 | 纯本地在线图标包工坊与辅助工具 |

## 添加与排序 Wiki 文档

侧边栏由 `wiki/zh-cn/`（中文源文档）和 `wiki/en-us/`（英文译文）下的**目录结构自动生成**，无需修改任何配置文件：

- **统一使用「目录 + `index.md`」结构**：为兼容 Crowdin CLI 上传（避免非 ASCII `.md` 文件名被请求头拒绝）并方便按文档归档素材，每篇文档建议放在独立的排序目录下并命名为 `index.md`（例如 `wiki/zh-cn/02-自定义内容/01-图标包制作/index.md`）。
- **排序与标题**：同级目录统一按 `00-`、`01-`、`02-` 数字前缀排序；侧边栏标题优先读取 `index.md` 的 frontmatter `title`（无 `index.md` 的纯分组目录回退使用去掉前缀的文件夹名）。
- **双轨 URL 与自动语言路由**：
  - 主路由使用数字编号（如 `/zh-cn/02/01/`、`/en-us/02/01/`），无序号条目按 Git 首次创建历史分配永久 `~1`、`~2` 编号。
  - 同时保留语义别名（如 `/zh-cn/自定义内容/图标包制作/`、`/en-us/custom-content/icon-packs/`）与无语言自动跳转路径（如 `/02/01/`）。
- **扩展 Markdown 语法**：支持 GitHub Alerts（`> [!NOTE]` / `[!WARNING]` 等）、正文图片自动懒加载以及 `[click-to-load]` 点击加载指令，详见 [Markdown.md](Markdown.md)。

## 参与翻译（Crowdin）

中文源文档位于 `wiki/zh-cn/`，多语言翻译由 [Crowdin](https://crowdin.com/project/erbium-wiki) 托管，并通过 GitHub Actions 每 6 小时自动同步译文 PR；尚未翻译的文档会在其他语言下自动回退显示中文并附带翻译入口。

<a href="https://crowdin.com/?utm_term=click-badge-add-on">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://badges.crowdin.net/badge/light/crowdin-on-dark.png 1x, https://badges.crowdin.net/badge/light/crowdin-on-dark@2x.png 2x" />
    <source media="(prefers-color-scheme: light)" srcset="https://badges.crowdin.net/badge/dark/crowdin-on-light.png 1x, https://badges.crowdin.net/badge/dark/crowdin-on-light@2x.png 2x" />
    <img style="height:36px" src="https://badges.crowdin.net/badge/dark/crowdin-on-light.png" alt="Crowdin | Agile localization for tech companies" />
  </picture>
</a>

## Wiki 图片

Wiki 图片统一放在 `public/wiki/` 下。带界面文字的截图按语言存放，双语共用的图片放在 `common/`。可以直接放入 PNG / JPG / JPEG 原图，Markdown 中统一引用同名的 `.webp`，构建时自动无损转换为 WebP。正文图片默认懒加载，并支持 `[click-to-load]` 点击加载写法（详见 [Markdown.md](Markdown.md)）。

## 本地开发

```bash
npm install
npm run dev
```

构建静态产物：

```bash
npm run build
```

## 许可说明

- 本文档站内容采用 [CC-BY-SA 4.0](LICENSE)。
- 源自 Erbium 主项目的配色变量遵循 [MPL-2.0](https://github.com/ZCT-Studio/erbium/blob/main/LICENSE)。
- `public/proprietary/` 下的专有美术资源遵循 [public/LICENSE](public/LICENSE)。
