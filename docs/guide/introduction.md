---
description: 认识 ActView —— 把 Vue 风格响应式与 JSX 组件模型结合起来的轻量前端框架。
---

# 什么是 ActView？ {#what-is-actview}

ActView 是一个把 **Vue 风格响应式系统**与 **JSX 组件模型**结合起来的轻量前端框架。

核心运行时保持精简；路由、全局状态管理、图标库与无障碍 UI 由官方生态包提供：

- **`@actview/router`**：vue-router 风格的 history、路径匹配、导航守卫、重定向、`RouterLink` 与 `RouterView`。
- **`@actview/store`**：Pinia 风格的 setup / options store、插件、`$patch`、`$subscribe`、`$onAction` 与 `storeToRefs`。
- **`@actview/lucide`**：Lucide 图标组件、`LucideProvider`、深导入与自定义图标，独立文档位于 `ecosystem/lucide/docs`。
- **`@actview/reka-ui`**：源自 Reka UI 的 ActView 原生无障碍 UI 组件。当前提供 Dialog、AlertDialog、Popover、HoverCard、Tooltip、Tabs/Indicator、Checkbox/Group、RadioGroup、ToggleGroup、Toolbar、Collapsible、Accordion、Listbox、Select、Combobox、Autocomplete、Field、Form、PinInput、Slider、ScrollArea、Toast、DropdownMenu、ContextMenu、Menubar 与基础控件，独立文档位于 `ecosystem/reka-ui/docs`。

- **Act**：借鉴 React 的 JSX 写法。条件、列表、事件都是 JavaScript 表达式，不需要 `v-if`、`v-for`、`v-model` 等模板指令。
- **View**：借鉴 Vue 的响应式体验。`ref`、`reactive`、`computed`、`watch` 自动追踪依赖并驱动视图更新。

```tsx
import { createApp, ref } from 'actview'

function App() {
  const count = ref(0)

  return (
    <button onClick={() => count.value++}>
      点击了 {count.value} 次
    </button>
  )
}

createApp(App).mount('#app')
```

## 工作方式

开发者编写的是普通函数组件。`@actview/compiler` 在构建阶段把符合规则的函数改写为 `defineComponent` 产物，将组件逻辑拆成 **setup** 与 **render** 两个阶段：

```tsx
// 源码：完整函数体 = setup，末尾 return 的 JSX = render 结果
export function App() {
  const count = ref(0)

  return (
    <button onClick={() => count.value++}>
      点击了 {count.value} 次
    </button>
  )
}
```

构建产物在语义上等价于：

```ts
export const App = defineComponent(function () {
  const count = ref(0) // 只在组件实例创建时执行一次

  return () => ( // 首次渲染与依赖变化时执行
    <button onClick={() => count.value++}>
      点击了 {count.value} 次
    </button>
  )
}, 'App')
```

- **setup**：创建响应式状态、注册生命周期钩子与侦听器，每个组件实例执行一次。
- **render**：读取响应式数据并生成 VNode，依赖变化时重新执行，随后由渲染器做最小化 DOM 更新。

自动转换有严格规则：只接受指定的函数声明形态，要求函数自身恰好一个末尾 `return`，且 `return` 直接返回 JSX 字面量。详细规则见 [编译器与构建](./in-depth/compiler)。

## 架构

:::mermaid
flowchart LR
  APP["应用代码"] --> COMPILER["@actview/compiler<br/>组件转换 + JSX 降级"]
  COMPILER --> CORE["@actview/runtime-core<br/>setup / render / 实例 / Context"]
  COMPILER --> JSX["@actview/jsx<br/>VNode 与 JSX 运行时"]
  COMPILER --> DOM["@actview/runtime-dom<br/>createApp / patch / hydrate"]
  REACT["@actview/reactivity<br/>ref / reactive / effect"] --> CORE
  CORE --> DOM
  CORE --> SSR["@actview/server-renderer<br/>renderToString"]
  DOM --> HTML["真实 DOM"]
  SSR --> STRING["HTML 字符串"]
  COMPONENTS["@actview/components<br/>内置组件"] --> DOM
  COMPONENTS --> CORE
  ALL["actview<br/>统一公共入口"] -.-> REACT
  ALL -.-> CORE
  ALL -.-> DOM
  ALL -.-> SSR
  ALL -.-> COMPONENTS
:::

## 当前能力

### 响应式

基于 Proxy 的依赖收集与触发，提供：

- `ref` / `shallowRef` / `reactive` / `shallowReactive` / `readonly` / `shallowReadonly`
- `computed`（惰性求值、结果缓存、可写 computed）
- `watch` / `watchEffect`（支持 `flush: 'pre' | 'post' | 'sync'`）
- `EffectScope`、`effectScope`、`onScopeDispose`
- `nextTick` 与组件级 effect 调度

### JSX 与组件

- `@actview/jsx` 提供 JSX 自动运行时、`Fragment` 与完整 HTML / SVG / ARIA / 事件类型。
- 严格白名单内的函数组件自动获得 setup + render 语义。
- 手动 `defineComponent` 可处理自定义 setup、异步 setup 等高级场景。
- 组件间通过 props、回调 props、`props.children` / render props 和 Context 组合。
- 根节点属性透传全局默认开启，默认合并 `class`、`style`、`data-v-*`。

### 内置组件

| 组件 | 作用 |
| --- | --- |
| `Teleport` | 把内容渲染到指定 DOM 容器 |
| `Transition` | 单个节点的 CSS 类或 JS 钩子过渡 |
| `TransitionGroup` | 列表项增删过渡 |
| `KeepAlive` | 缓存组件实例与 DOM |
| `ErrorBoundary` | 捕获子树渲染错误并显示 fallback |
| `Suspense` | 等待异步组件或异步 setup |
| `lazy()` | 按需加载组件 |

### SSR 与水合

- `renderToString(vnode)`：纯 VNode 序列化，不依赖 DOM。
- `renderToStringAsync(vnode)`：等待 `onServerPrefetch`。
- `createApp(App).mount(container, { hydrate: true })`：复用服务端 DOM 并在不匹配时由客户端修正。
- `useId()`：服务端与客户端遍历序一致，适合表单关联等场景。

## 包结构

| 包 | 内容 |
| --- | --- |
| `actview` | 面向用户的统一公共入口 |
| `@actview/compiler` | Babel 组件转换、JSX 转换封装、Vite 适配 |
| `@actview/jsx` | JSX 运行时、VNode 与 JSX 类型 |
| `@actview/reactivity` | 响应式内核与调度 |
| `@actview/runtime-core` | 组件定义、setup、生命周期、Context、VNode 工具 |
| `@actview/runtime-dom` | `createApp`、DOM renderer、水合 |
| `@actview/server-renderer` | `renderToString` / `renderToStringAsync` |
| `@actview/components` | 内置组件 |
| `@actview/shared` | 跨包属性与样式规范化工具 |
| `@actview/router` | 官方路由（生态包，位于 `ecosystem/router`） |
| `@actview/store` | 官方状态管理（生态包，位于 `ecosystem/store`） |
| `@actview/lucide` | 官方 Lucide 图标包（生态包，位于 `ecosystem/lucide`） |
| `@actview/reka-ui` | 原生无障碍 UI 组件（生态包，位于 `ecosystem/reka-ui`；Dialog / Popover / Tabs / Select / Combobox / DropdownMenu / Field / Slider / ScrollArea / Toast 等） |

## 设计取舍

ActView 刻意保持核心精简：

- 不使用模板语法，条件与循环直接写在 JSX 中。
- 不提供 Vue 的具名插槽语法，复用内容使用 `props.children` 与函数 children。
- 路由与全局 Store 由独立生态包提供，不进入 `actview` 核心入口；简单场景仍可只使用模块级响应式对象、组合式函数和 Context。
- `class` / `style` / `data-v-*` 默认自动透传，其他属性由组件显式处理；属性仍保留在 props 中。

## 学习地图

:::markmap
# ActView 学习路径
## 基础
- 响应式基础
- computed
- 条件与列表
- 事件与表单
## 组件
- setup 与 render
- Props
- children / render props
- Context
- 根节点属性透传
## 进阶
- 内置组件
- 错误与异步边界
- SSR 与水合
## 深入
- 渲染机制
- 响应式原理
- 编译器
- 类型系统
:::

## 现在开始

进入 [快速上手](./quick-start) 创建第一个应用；如果已经了解基础，可以直接阅读 [组件基础](./components/component-basics)。
