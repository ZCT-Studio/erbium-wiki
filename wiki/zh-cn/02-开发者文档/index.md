---
title: 开发者文档
description: 使用 Erbium 公共 API 为客户端模组或服务端插件注册按键
---

假设你想给自己的模组或插件加个快捷键，按一下 `J` 就能打开任务列表

这个按键该注册在哪一端？

- [客户端按键](01-客户端按键.md) 如果任务列表是你的客户端模组画的，可以在本地响应按键，打开界面
- [服务端按键](02-服务端按键.md) 如果任务列表由服务端插件管理，你得先知道是**哪位玩家**按了这个键

## 引入公共 API

下面的示例对应 Erbium `1.5.2-rc.2`，使用 Java 17

在 Erbium 源码根目录执行以下命令，Windows 下把 `./gradlew` 换成 `gradlew.bat`

```shell
./gradlew :api:common:jar
```

把 `api/common/build/libs/` 下生成的 API 主 JAR 复制到你项目的 `libs/` 目录，重命名为 `erbium-api.jar`

如果你用的是 Gradle Kotlin DSL，在 `build.gradle.kts` 中加入

```kotlin
dependencies {
    compileOnly(files("libs/erbium-api.jar"))
}
```

能编译了，为什么一调用 `Erbium.get()` 就报错？

API 包只提供接口，运行时还得在对应的一端安装 Erbium，并在它初始化完成后再获取实例

两个入口都叫 `Erbium`，导包的时候记得看看中间有没有多出一个 `server`

## 注册结果

调用 `registerKey` 后，先看一下返回值的 `status()`

| 状态              | 接下来做什么                            |
|-----------------|-----------------------------------|
| `REGISTERED`    | 通过 `binding()` 取得按键句柄，监听事件或读取按键状态 |
| `DUPLICATE`     | 检查同一个按键是否已经注册过，尤其是重载时             |
| `MODE_DISABLED` | 保留的状态，当前两端注册实现主要返回 REGISTERED 或 DUPLICATE              |

只有注册成功时才能拿到句柄，另外两种情况下 `binding()` 都是 `null`

## 按接入阶段查阅

| 你现在遇到的问题 | 对应文档 |
| --- | --- |
| 可选依赖、重复注册、插件重载后有两份监听器 | [注册契约与生命周期](03-注册契约与生命周期.md) |
| 按下与松开怎么配对，多人输入如何排队 | [事件与轮询](04-事件与轮询.md) |
| 组合键语法、默认手势和按键作用域如何声明 | [快捷键与按键上下文](05-快捷键与按键上下文.md) |
| 发送命令、把输入转发给现有按键映射 | [命令与按键重定向](06-命令与按键重定向.md) |

示例以 [api/common 的公共类型](https://github.com/ZCT-Studio/erbium/tree/main/api/common/src/main/java/io/github/zct_studio/erbium/api) 为接入边界。客户端入口与服务端入口虽然同名，但返回的句柄和可注册的动作不同。下面几篇提到的核心实现类用于解释行为，不需要在你的模组里直接依赖它们
