---
description: 认识 ActView —— 把 Vue 风格响应式与 JSX 组件模型结合起来的轻量前端框架。
---

# 什么是 ActView？ {#what-is-actview}

ActView 是一个把 **Vue 风格响应式系统**与 **JSX 组件模型**结合起来的轻量前端框架。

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

## 核心特性

- **响应式**：`ref`、`reactive`、`computed`、`watch`、`EffectScope` 与 `nextTick`。详见[响应式基础](./essentials/reactivity)。
- **JSX 函数组件**：用普通函数声明组件，编译器在构建阶段把函数体拆分为 setup 与 render。详见[组件基础](./components/component-basics)。
- **组件组合**：支持 props、`children`、函数 children、回调 props 与 [Context](./components/context)。
- **内置组件**：[Teleport](./built-ins/teleport)、[Transition](./built-ins/transition)、[KeepAlive](./built-ins/keep-alive)、[ErrorBoundary](./built-ins/error-boundary)、[Suspense](./built-ins/suspense) 与 `lazy()`。
- **服务端渲染**：`renderToString` / `renderToStringAsync` 生成 HTML，客户端通过 `mount(..., { hydrate: true })` 水合。详见[服务端渲染](./scaling-up/ssr)。
- **完整类型支持**：JSX、事件、HTML / SVG 属性与组件 props 都有 TypeScript 类型。详见 [TypeScript](./typescript)。

## 生态

核心运行时保持精简，路由、状态管理、图标与无障碍 UI 由官方生态包提供：

- **路由**：`@actview/router`，见[路由指南](./scaling-up/routing)。
- **状态管理**：`@actview/store`，见[状态管理指南](./scaling-up/state-management)。
- **UI 组件**：[Reka UI](https://reka-ui.actview.10coding.com/) 与 [shadcn](https://shadcn.actview.10coding.com/)。
- **图标**：`@actview/lucide`。
- **项目脚手架**：[命令行工具](./cli)。

## 开始使用

- [快速上手](./quick-start)：从零创建第一个 ActView 应用
- [命令行工具](./cli)：使用 `@actview/cli` 创建项目
- [示例](/examples/)：可直接运行的交互示例
- [API 参考](/api/application)：完整 API 速查
