---
env: dev
description: ActView 架构与包结构：编译、运行时、SSR 分层，以及仓库各包职责。
---

# 架构与包结构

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

自动转换只接受指定的函数声明形态，要求函数自身恰好一个末尾 `return`，且 `return` 直接返回 JSX 字面量。详细规则见 [编译器与构建](./compiler)。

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

## 核心包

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

## 生态包

| 包 | 内容 |
| --- | --- |
| `@actview/router` | 路由：history、路径匹配、守卫、`RouterLink`、`RouterView` |
| `@actview/store` | 状态管理：Pinia 风格 store、插件、订阅 |
| `@actview/lucide` | Lucide 图标包、Provider 与图标浏览器 |
| `@actview/reka-ui` | Reka UI 的 ActView 原生无障碍组件移植 |
| `@actview/shadcn` / `@actview/shadcn-cli` / `@actview/shadcn-theme` | shadcn 风格组件、复制 CLI 与主题 tokens |
| `@actview/cli` | 官方项目脚手架 |
| `vitepress-actview` / `@actview/vitepress-plugin-*` | 文档站框架与扩展插件 |

## 设计取舍

ActView 刻意保持核心精简：

- 不使用模板语法，条件与循环直接写在 JSX 中。
- 不提供 Vue 的具名插槽语法，复用内容使用 `props.children` 与函数 children。
- 路由与全局 Store 由独立生态包提供，不进入 `actview` 核心入口；简单场景仍可只使用模块级响应式对象、组合式函数和 Context。
- `class` / `style` / `data-v-*` 默认自动透传，其他属性由组件显式处理；属性仍保留在 props 中。

## 延伸阅读

- [渲染机制](./rendering-mechanism)
- [响应式原理](./reactivity-in-depth)
- [编译器与构建](./compiler)
- [已知限制与后续方向](./limitations)
