---
title: Erbium
description: Erbium 是什么、下载渠道、支持版本、阅读导航、常见问题与反馈指南。
---

## Erbium 是什么？

如果你在玩 Minecraft（尤其是装了几十上百个模组的整合包）时，经常遇到**按键满屏飘红、找不到空闲键位、想改个键翻半天列表**的情况，Erbium 就是为此而生的。

它是一个现代化的 Minecraft 键位管理模组与开发 API：

- **查键更直观**：能按名字或分类搜索，打开可视化键盘一眼看出哪些键空着、哪些键冲突了，冲突还会细分为完全冲突、时序冲突、按键重复和作用域未知。
- **一个按键干更多事**：支持不限数量的组合键，支持单击、双击、长按、释放、变化五种手势，还能给同一个动作加多个**子按键**，或者把同一键位上的几个功能合并进**按键轮盘**（短按直接触发默认项，长按选其他项）。
- **换方案不折腾**：支持多套键位档案一键切换（甚至用档案轮盘切），整合包作者也可以直接打包默认配置，玩家拖入 ZIP 就能分享整套键位。
- **服务器也能配合**：服主可以给装了 Erbium 的玩家推送快捷指令或按键重定向，而且**最终决定权永远在玩家手里**，随时能改键或关闭。

### 下载地址

- **CurseForge**：[Erbium on CurseForge](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm)
- **GitHub Releases**：[ZCT-Studio/erbium Releases](https://github.com/ZCT-Studio/erbium/releases)

### 支持版本简表

| 平台                                       | 支持的 Minecraft 版本                                         | 放到哪里       |
| ---------------------------------------- | -------------------------------------------------------- | ---------- |
| Fabric / Quilt                           | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `mods/`    |
| Forge                                    | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `mods/`    |
| NeoForge                                 | 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1               | `mods/`    |
| Bukkit / Spigot / Paper / Purpur / Folia | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 | `plugins/` |

## 我应该先看哪部分？

文档站内容正在陆续补全，你可以先按自己的身份对号入座：

- **普通玩家**：主要关注**安装与打开方式**、**按键查找与冲突排查**、**组合键与手势**、**子按键与轮盘**，以及**档案切换、成就与主题**。
- **整合包作者**：重点看如何编辑并打包 `config/erbium/profiles/_default/` 默认档案，以及自定义档案图标（JSON / JSON5）和外部按键库兼容（EMI、REI、MaLiLib、libIPN、Kuma 等）。
- **服主**：模组服把对应版本 JAR 放进 `mods/`，Paper / Folia 等插件服把插件 JAR 放进 `plugins/`，然后通过 `config/erbium/server.json` 配置给玩家的快捷指令或按键重定向。
- **模组 / 插件开发者**：通过 Erbium 公共 API 注册快捷键、设定默认手势、查询按键状态，或在服务端接收带玩家 `UUID` 的按下/松开事件。

## 常见注意事项 / FAQ

### 发布页里文件名包含多个版本，我该下哪个？
Erbium 会把兼容的版本和加载器打包在同一个 JAR 里，只需要看文件标签或文件名里**有没有包含你的 Minecraft 版本和加载器**即可，不需要纠结为什么文件名写的是区间最低版本。

### 联机时服务端必须装吗？
不需要。如果只是自己本地整理按键，**只需要客户端装模组**；只有当服务器想主动向玩家提供快捷指令、按键重定向或插件快捷键时，才需要在服务端安装对应模组或插件。

### 服务器推送的快捷键会覆盖我自己的键位吗？
不会强行锁死。所有服务端提供的快捷键都会单独列在客户端 Erbium 界面里，进服时你可以自行决定启用哪些，之后也能随时本地改键或关掉。

### 我的配置文件和成就解锁存在哪里？
- **键位与档案配置**（跟着当前游戏实例走）：`config/erbium/profiles/`（玩家默认档案在 `_user/`，整合包默认档案在 `_default/`）。
- **成就与主题解锁记录**（跟系统用户走，不同整合包实例之间共享）：
  - Windows：`%APPDATA%\io.github.zct_studio.erbium\data\`
  - Linux：`$XDG_DATA_HOME/io.github.zct_studio.erbium/data/` 或 `~/.local/share/io.github.zct_studio.erbium/data/`
  - macOS：`~/Library/Application Support/io.github.zct_studio.erbium/data/`

## 贡献与反馈

### 如何支持 Erbium？

Erbium 目前不接受任何来源的金钱赞助，也不接受广告收入（平台创作激励除外）。平台创作激励在达到提现门槛后，将全额捐赠给慈善机构。

如果 Erbium 对你有所帮助，欢迎通过以下方式支持项目：

- 在 [GitHub](https://github.com/ZCT-Studio/erbium) 上点亮 Star。
- 将 Erbium 分享给有需要的玩家或整合包作者。
- 提交 [Issue](https://github.com/ZCT-Studio/erbium/issues)，反馈问题或提出建议。
- 提交 Pull Request，参与代码、文档、翻译或兼容性数据的完善。

你的使用、反馈与贡献，就是对 Erbium 的支持。

### 遇到 Bug 或兼容性问题怎么反馈？
欢迎前往 [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues) 提交反馈。为了方便我们快速定位，请尽量顺手带上这三项信息：

1. 你的 Minecraft 版本，以及加载器或服务端类型（例如 Fabric、NeoForge、Paper）。
2. 你安装的 Erbium JAR 完整文件名。
3. 怎么操作会触发这个问题（如果涉及服务器快捷键，请把客户端和服务端环境一起写上）。

### 想一起完善这份文档？
这份文档站托管在 [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki)，点页面底部的 **「编辑此页」** 或侧边栏底部的 **「在 GitHub 编辑」** 就能直接提 PR。只要在仓库根目录的 `wiki/zh-cn/` 或 `wiki/en-us/` 里新建或修改 Markdown 文件即可，不需要碰任何前端配置。
