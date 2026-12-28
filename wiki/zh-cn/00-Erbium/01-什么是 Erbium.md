---
title: 什么是 Erbium
description: 了解 Erbium 键位管理模组、支持版本、下载方式、使用指南与问题反馈
---

## 一句话，啥是 Erbium？

想必当你在游玩 Minecraft（尤其是装了几十上百个模组的整合包）时，经常遇到**按键冲突一大堆、不知道哪个按键空着、想改个键翻半天列表**的情况吧！

此时若想要解决这些问题，很多玩家要么装排查冲突的模组，要么把无用按键一个一个设为未绑定，再一个一个试哪个按键还能用

然而市面上解决这些问题的按键模组多数只能装自己一个，或者和特定模组兼容，又或是兼容性不够广泛

**Erbium 就是为解决这些问题而生的**

它是一个现代化的 Minecraft 键位管理模组与自定义按键绑定 API，**旨在解决 Minecraft 模组之间稀碎的按键绑定体验**

## Erbium 适合我吗？

**先不着急**下定义，先问你 **6** 个问题。勾选你遇到过的情况吧

<form id="erbium-quiz">
<label><input type="checkbox" value="用可视化键盘找空闲键，按名称或分类搜索操作，还能筛出冲突的绑定"> 你是不是经常玩大型整合包？每次开局都得看半天按键，游戏还没玩上呢，眼睛先看花了</label>
<label><input type="checkbox" value="在 Erbium 里集中查找和调整受支持的模组按键，少跑几个设置界面"> MaLiLib、REI、EMI、IPN 的按键设置各是各的，你是不是连怎么打开它们都得背一遍快捷键？</label>
<label><input type="checkbox" value="把偶尔用一次的操作绑到双击或长按上，给常用动作腾出位置"> 有些原版操作平时用不上，真要用时又得有个键。你是不是也想给它们找个不占地方的绑法？</label>
<label><input type="checkbox" value="试试组合键、轮盘和鼠标滚轮，把更多操作放在手边"> 你用的是小尺寸键盘，按键根本不够用，想绑组合键、给按键加个轮盘，甚至把鼠标滚轮也用上？</label>
<label><input type="checkbox" value="给创造和生存各建一份档案，切换时整套键位一起换"> 你想给创造服和生存服各留一套键位，换服时直接切换档案吗？</label>
<label><input type="checkbox" value="换个主题，挑一套喜欢的图标，再看看不同的界面装饰"> 你看腻了原版的按键绑定界面，想换换口味吗？</label>
<button type="submit">看看我的结果</button>
<div role="status"></div>
</form>
<style>
#erbium-quiz label{display:flex;align-items:flex-start;gap:.55rem;line-height:1.55;cursor:pointer}#erbium-quiz input{appearance:none;flex:none;width:14px;height:14px;margin:calc(.775em - 7px) 0 0;border:1px solid var(--sl-color-gray-3);background:var(--sl-color-bg);cursor:pointer}#erbium-quiz input:checked{background:var(--sl-color-accent);box-shadow:inset 0 0 0 2px var(--sl-color-bg)}#erbium-quiz input:focus-visible,#erbium-quiz label:hover input{border-color:var(--sl-color-accent)}#erbium-quiz input:focus-visible{outline:2px solid var(--sl-color-accent);outline-offset:2px}#erbium-quiz button{margin-top:.5rem;padding:.35rem .9rem;border:1px solid var(--sl-color-accent);border-radius:.55rem;color:var(--sl-color-accent-high);background:var(--sl-color-accent-low);font:inherit;font-size:.9rem;cursor:pointer}@media(forced-colors:active){#erbium-quiz input{appearance:auto}}
</style>
<script>
(()=>{const f=document.getElementById('erbium-quiz'),r=f.querySelector('[role=status]');f.addEventListener('change',()=>r.replaceChildren());f.addEventListener('submit',e=>{e.preventDefault();const s=[...f.querySelectorAll('input:checked')];if(!s.length){r.textContent='这六种情况都没遇到？感兴趣的话或许可以再看看？';return}const ul=document.createElement('ul');s.forEach(b=>{const li=document.createElement('li');li.textContent=b.value;ul.append(li)});r.replaceChildren(`你选了 ${s.length} 项，可以试试这些功能。`,ul)})})();
</script>

## Erbium 支持哪些版本？

根据目前的发布矩阵，Erbium 在这些版本有最新支持：

|       平台       |                     支持的 Minecraft 版本                     |
|:--------------:|:--------------------------------------------------------:|
| Fabric / Quilt | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 |
|     Forge      | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 |
|    NeoForge    |        1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1        |
|   Bukkit 系列    | 1.20–1.20.1 · 1.21–1.21.1 · 1.21.9–1.21.11 · 26.1–26.4.1 |

> [!NOTE]
>
> ``NeoForge 1.20.1``版本是代码层面意外支持的，本表不计入，可以安装本模组的``Forge 1.20``版本，Erbium 不保证可用性

## 我可以在哪获取 Erbium？

目前 Erbium 在三个平台有官方发行包：

- [**GitHub Releases**](https://github.com/ZCT-Studio/erbium/releases): 中国大陆访问速度较慢，提供最新构建
- [**CurseForge**](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm): 中国大陆访问速度一般，更新速度一般
- [**MC百科**](https://www.mcmod.cn/download/33800.html): 中国大陆访问速度最快，仅发布重要更新

## 怎么为 Erbium 的发展出一份力？

### 如何支持 Erbium？

很抱歉，Erbium 目前不接受**任何来源**的金钱赞助，也不接受广告收入（平台创作激励除外）

> [!IMPORTANT]
>
> 平台创作激励在达到捐款门槛后，将**全额通过平台捐赠给慈善机构**

如果 Erbium 对你有帮助，欢迎通过以下方式支持项目：

- 在 [GitHub](https://github.com/ZCT-Studio/erbium) 上点亮 Star
- 将 Erbium 分享给有需要的玩家或整合包作者
- 提交 [Issue](https://github.com/ZCT-Studio/erbium/issues)，反馈问题或提出建议
- 提交 Pull Request，参与代码、文档、翻译或兼容性数据的完善

**你的使用、反馈与贡献，就是对 Erbium 最大的支持！**

### 遇到 Bug 或兼容性问题怎么反馈？

欢迎前往 [GitHub Issues](https://github.com/ZCT-Studio/erbium/issues) 提交反馈

为了方便无法访问 GitHub 的用户，也可以在 [Erbium Issues](https://issues.er.zct-studio.cn) 提交反馈

> [!IMPORTANT]
>
> ``Erbium Issues``为完全公益项目，禁止灌水、辱骂、发表不当言论、恶意爬取等行为！

为了方便我们快速定位，请尽量顺手带上这三项信息：

1. 你的 Minecraft 版本，以及加载器或服务端类型（例如 Fabric、NeoForge、Paper）
2. 你安装的 Erbium JAR 完整文件名
3. 问题的具体表现及复现步骤（如果涉及服务器快捷键，请同时提供客户端和服务端环境）

~~**如果什么都没有，那我只能为你算上一卦**~~

<div id="erbium-fortune"><button type="button">算上一卦</button><span role="status"></span></div>
<style>
#erbium-fortune{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem}#erbium-fortune button{padding:.35rem .85rem;border:1px solid var(--sl-color-accent);border-radius:4px;background:var(--sl-color-accent-low);color:var(--sl-color-accent-high);font:inherit;font-size:.9rem;cursor:pointer}#erbium-fortune button:hover{box-shadow:inset 0 0 0 1px var(--sl-color-accent)}#erbium-fortune button:active{transform:translateY(1px)}#erbium-fortune button:focus-visible{outline:2px solid var(--sl-color-accent);outline-offset:2px}#erbium-fortune [role=status]{margin:0;color:var(--sl-color-accent-high)}
</style>
<script>
(()=>{const l=[
'嗯...启动器挡了运势，卸载即可',
'今天你和这个游戏实例犯冲，建议睡个觉看看',
'卦象显示，你的电脑今天想放个假，不想干活',
'你这个面相，今日必有桃花...桃花在哪？你面前这个红叉就是',
'Erbium 娘不想理你，分了吧，这是命中注定',
'算出来了，和...Minecraft 八字不合，导致冲突...'
],p=document.getElementById('erbium-fortune'),r=p.querySelector('[role=status]');let prev=-1;p.querySelector('button').onclick=()=>{let i=Math.floor(Math.random()*(l.length-(prev<0?0:1)));if(prev>=0&&i>=prev)i++;r.textContent=l[prev=i]}})();
</script>

> Troubleshooting any problem without the error log is like driving with your eyes closed.
>
> 在没有错误日志的情况下诊断任何问题无异于闭眼开车。
>
> **—— [Apache HTTP Server Documentation](https://httpd.apache.org/docs/2.4/getting-started.html#logs)**

### 想一起完善这份文档？
这份文档站托管在 [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki)

你也可以点页面底部的 **「编辑此页」** 或侧边栏底部的 **「在 GitHub 编辑」** 就能直接提 Pull Request

只要在仓库根目录的 ``wiki/zh-cn/`` 或 ``wiki/en-us/`` 里新建或修改 Markdown 文件即可，不需要碰任何前端配置