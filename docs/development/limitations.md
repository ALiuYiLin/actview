---
env: dev
description: ActView 当前已知限制、实现边界与后续方向（开发文档）。
---

# 已知限制与后续方向

本页面向框架维护者，汇总当前实现的边界、已知限制与后续方向。用户文档只保留使用中必须了解的约束，完整的实现限制统一记录在这里。

## 服务端渲染

### 服务端入口与配置

- 服务端渲染器没有 App 抽象，也没有 `createSSRApp` 之类的入口；`renderToString` / `renderToStringAsync` 只接收 VNode 树（`VNode` / `VNodeChild`），不接受 App 实例或配置对象。
- 服务端渲染没有第二个 `config` 参数，当前也没有流式渲染 API；只有整棵树的字符串输出。
- 服务端渲染默认使用根属性透传白名单 `['class', 'style', 'data-v-*']`。只有传入的根 VNode 自身携带 `appContext` 时，才会读取其中的 `inheritAttrs` 配置（运行时内部形态，不是公共参数）；普通的 `renderToString(<App />)` 不会自动带上 `app.setConfig(...)` 的配置。
- `@actview/router` 的守卫与 `@actview/store` 的 store 创建都依赖组件运行上下文。服务端使用 VNode 入口时，应通过 `routerContext` / `routeContext` 与 `piniaContext` Provider 显式提供实例；路由需在渲染前等待 `router.isReady()`。

### 组件行为

- **KeepAlive**：当前 setup 会调用 `document.createElement` 创建隐藏容器，不适合在无 `document` 的纯 Node SSR 中使用；应在服务端避免渲染它。
- **ErrorBoundary**：SSR 序列化不会使用 ErrorBoundary 的 fallback，组件在服务端渲染时抛出的错误需要由服务端调用处的 `try/catch` 处理。
- **异步 setup**：`renderToString` / `renderToStringAsync` 不等待 `setup` 返回的 `Promise<render>`，该组件在服务端输出为空。需要服务端数据时请使用 `onServerPrefetch`。
- **lazy**：服务端不等待动态导入，`fallback` 也不会被序列化；客户端水合后才会完成加载。
- **事件**：HTML 中不包含事件监听器，必须在客户端水合后才有交互。
- **应用级配置**：`renderToString` / `renderToStringAsync` 不会自动带入 `app.setConfig({ inheritAttrs })` 的配置，也不会带入 `app.setContext` 的应用级基础值。

## 编译器

- **不实现 scoped CSS**：编译器不处理 `<style scoped>`、样式注入或 class 改写。运行时的 `data-v-*` 只是根节点属性继承默认白名单中的一项（与 `class`、`style` 一起），不是 CSS 作用域实现。
- `.ts` 按纯 TypeScript 解析；需要 JSX 时请使用 `.tsx`。
- `include` / `exclude` 只决定源码转换范围，不能绕过 `node_modules` 硬排除。
- 只能自动识别受支持的组件声明形态；其他写法请手动 `defineComponent` 或改用受支持的形式。

## Transition

- `Transition` 只支持单个子节点。传入多个可渲染子节点时会告警，并且只处理第一个。
- `mode` 目前只对 `"out-in"` 做特殊处理。
- JS 钩子的 `done` 没有自动超时或兜底，需要由动画或异步逻辑主动调用。

## 组件级配置

- 当前 `inheritAttrs` 只能通过 `app.setConfig({ inheritAttrs })` 在应用级配置，没有组件级 `inheritAttrs` 选项。
- 已确定将函数组件第二参数作为编译期组件配置，并在编译时迁移到 `defineComponent` 的第三参数（`name` 保持在第二参数）。该能力尚未实现。
- 旧的 `SetupContext` 预留接口已决定废弃，不再作为函数组件 `setup` 的第二参数；Context 继续通过 `createContext`、`Provider`、`useContext` 使用。

## 路由

- 不包含组件内的 `onBeforeRouteLeave` / `onBeforeRouteUpdate` 与 `beforeRouteEnter`；
- 不包含 `scrollBehavior`、滚动位置恢复、路由 `alias` 与 typed routes；
- 不包含 DevTools 集成与内置测试工具。路由测试可使用 `createMemoryHistory()`；
- 守卫不会等待异步路由组件加载，懒加载由 `Suspense` 负责；
- `createRouterMatcher()` 的 `resolve` 返回的 params 尚未解码。

核心的 history、匹配、命名路由、嵌套视图、守卫、重定向、导航失败、动态路由与命名视图均已提供。

## 状态管理

- 不包含 Options API 的 `mapState` / `mapActions` / `mapGetters` / `mapStores` 映射助手（ActView 没有 Options API）；
- 不包含 DevTools 集成与 HMR `acceptHMRUpdate`；
- 不包含自动持久化插件；安装 setup store 的 `$reset()` 不会自动生成。

这些能力可以在应用层或第三方插件中基于 `pinia.use()`、`$subscribe()` 与 `$onAction()` 实现。

## 更多规划

- [Reka UI 移植方案](./plans/reka-ui-port)

## 文档维护约定

- 本页及 `development/` 下的页面只用于开发环境，frontmatter 中标记 `env: dev`。
- 新增用户可见的限制时，优先在用户文档中用简洁的“注意”描述使用影响；实现细节与历史缺口补充到这里。
