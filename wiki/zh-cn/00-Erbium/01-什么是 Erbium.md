---
title: 什么是 Erbium
description: 了解 Erbium 键位管理模组、支持版本、下载方式、使用指南与问题反馈
---

## 一句话，啥是 Erbium？

想必当你在游玩 Minecraft（尤其是装了几十上百个模组的整合包）时，经常遇到**按键冲突一大堆、不知道哪个按键空着、想改个键翻半天列表**的情况吧！

此时若想要解决这些问题，很多玩家要么安装专门排查按键冲突的模组，要么把暂时用不到的按键逐个设为未绑定，再逐个尝试哪些按键仍可使用

然而，市面上用于解决这些问题的按键模组，往往只能单独使用、只能兼容特定模组，或是整体兼容范围有限

**Erbium 就是为解决这些问题而生的**

它是一个现代化的 Minecraft 键位管理模组与自定义按键绑定 API，**旨在解决 Minecraft 模组之间稀碎的按键绑定体验**

## Erbium 适合我吗？

**先不着急**下定义，先问你几个问题。勾选你遇到过的情况吧

> [!MD]
>
> [=](refs-01/洱铃小测验.md)
> 
> ---
> 
> link: false
> 
> copy: false

## Erbium 支持哪些版本？

根据目前的发布矩阵，Erbium 在这些版本有最新支持：

> [!MD]
>
> [=](../refs-表格/01-兼容表.md#minecraft-兼容表)

## 我可以在哪获取 Erbium？

目前 Erbium 在三个平台有官方发行包：

- [**GitHub Releases**](https://github.com/ZCT-Studio/erbium/releases): 中国大陆访问速度较慢，提供最新构建
- [**CurseForge**](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm): 中国大陆访问速度一般，更新速度一般
- [**MC百科**](https://www.mcmod.cn/download/33800.html): 中国大陆访问速度最快，仅发布重要更新

不仅如此，我们还有通过 GitHub 代理接口搭建的下载站

- [**Erbium Download**](https://${domain}/download)

## 怎么为 Erbium 的发展出一份力？

### 如何支持 Erbium？

#### 金钱赞助

> [!IMPORTANT]
>
> **关于平台创作激励（如：CurseForge、Modrinth）**
> 
> 平台创作激励达到可捐赠门槛后，相关收入将**通过平台全额捐赠给慈善机构**

Erbium 的**唯一**金钱赞助方式在[**爱发电**](https://afdian.com/a/WJiangzhi)

**注意：赞助不会获得任何特权，单纯只是请主要维护者喝瓶可乐，仅此而已**

#### 其他支持方式

如果 Erbium 对你有帮助，_欢迎通过以下方式支持项目_：

- 在 [GitHub](https://github.com/ZCT-Studio/erbium) 上**点亮 Star**
- 将 Erbium **分享**给有需要的玩家或整合包作者
- 提交 [Issue](https://github.com/ZCT-Studio/erbium/issues)，**反馈问题或提出建议**
- **提交 Pull Request，参与代码、文档、翻译或兼容性数据的完善**

**你的使用、反馈与贡献，就是对 Erbium 最大的支持！**

### 遇到 Bug 或兼容性问题怎么反馈？

欢迎前往 [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues) 提交反馈

为了方便无法访问 GitHub 的用户，也可以在 [Erbium Issues](https://issues.${domain}) 提交反馈

> [!IMPORTANT]
>
> ``Erbium Issues`` 是公益项目，请勿灌水、辱骂、发表不当言论或恶意爬取数据！

为了方便我们快速定位问题，请尽量提供以下信息：

1. 你的 Minecraft 版本，以及加载器或服务端类型（例如 Fabric、NeoForge、Paper）
2. 你安装的 Erbium JAR 完整文件名
3. 问题的具体表现及复现步骤（如果涉及服务器快捷键，请同时提供客户端和服务端环境）
4. 截图或日志（如果问题明确不需要这些材料，可以不提供）

### 为什么反馈需要截图或者日志

> Troubleshooting any problem without the error log is like driving with your eyes closed.
>
> 在没有错误日志的情况下诊断任何问题无异于闭眼开车。
>
> **—— [Apache HTTP Server Documentation](https://httpd.apache.org/docs/2.4/getting-started.html#logs)**

> [!MD]
> 
> [这张图是代码画的，只有不到29.99KiB，喜欢就拿走吧](refs-01/提问的时候没有日志也没有截图，我唯一能做的就是帮你算一卦.md)
> 
> ---
> 
> copy: true
> 
> click: true

> [!MD]
>
> [=](refs-01/洱铃大师算卦.md)

### 想一起完善这份文档？

这份文档站托管在 [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki)

你也可以点击页面底部的 **「编辑此页」**，或侧边栏底部的 **「在 GitHub 编辑」**，直接提交 Pull Request

只要在仓库根目录的 ``wiki/zh-cn/`` 或 ``wiki/en-us/`` 里新建或修改 Markdown 文件即可，不需要碰任何前端配置