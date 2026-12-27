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

侧边栏由 `wiki/zh-cn/`（中文）和 `wiki/en-us/`（英文）下的**文件夹与 Markdown 文件自动生成**，无需修改任何配置文件：

- **分类名称 = 文件夹名称**，同级文件与子文件夹统一按 `00-`、`01-`、`02-` 数字前缀混排（显示与生成 URL 时自动隐藏数字前缀）。
- **分类自带文档（`index.md`）**：在任意分类文件夹下放入 `index.md`，点击分类名称即可跳转并展开；不放 `index.md` 时点击只展开/收起子项。
- **永久 URL**：URL 路径自动去掉排序数字前缀（例如 `/zh-cn/自定义内容/图标包制作/`），调整排序号不会破坏链接；若去前缀后重名，优先无数字前缀，其次数字较大者。
- **支持 GitHub Alerts**：原生支持 `> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]`。

## Wiki 图片

Wiki 图片统一放在 `public/wiki/` 下。带界面文字的截图按语言存放，双语共用的图片放在 `common/`。可以直接放入 PNG / JPG / JPEG 原图，Markdown 中统一引用同名的 `.webp`，构建时自动无损转换为 WebP。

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
