---
description: ActView 组件模型：自动包装规则、setup 与 render、手动 defineComponent 与组件复用。
---

# 组件基础 {#component-basics}

在 ActView 中，组件用**返回 JSX 的函数**书写。`@actview/compiler` 的 Vite 插件会把符合规则的函数自动包装成 `defineComponent` 组件：函数体是 **setup**，末尾 `return` 的 JSX 是 **render** 的结果。不满足自动包装条件时，可以手动调用 `defineComponent`。

## 定义一个组件

```tsx
// src/HelloButton.tsx
import { ref } from 'actview'

export function HelloButton() {
  const count = ref(0)

  return (
    <button onClick={() => count.value++}>
      点击了 {count.value} 次
    </button>
  )
}
```

`export function HelloButton()` 属于自动包装形态。编译后的产物（示意）等价于：

```tsx
export const HelloButton = defineComponent(function () {
  const count = ref(0)

  return () => (
    <button onClick={() => count.value++}>
      点击了 {count.value} 次
    </button>
  )
}, 'HelloButton')
```

要点：

- 你写的函数体变成 **setup**，只在组件实例创建时执行一次，用来声明响应式状态、注册生命周期钩子；
- 你在函数末尾 `return` 的 JSX 被包成 **render 函数**，每次渲染执行，读取响应式数据并产出 VNode；
- 两者共享同一个闭包，render 可以访问 setup 中创建的 `count`；
- 编译器会自动补上从 `actview` 导入的 `defineComponent`。

## 自动包装规则

自动包装的源码形态与被排除的形态如下：

| 源码形态 | 是否自动包装 |
| --- | --- |
| `function App() { ... }` / `export function App() { ... }` | 是 |
| `const App = function () { ... }` | 是（仅 `const`，且不是 `export const`） |
| `export default function App() { ... }` | 是（必须具名） |
| `const App = () => ...`、`export default () => ...` | 否（箭头函数） |
| `export default function () { ... }` | 否（匿名默认导出） |
| `let App = function () { ... }`、`var App = function () { ... }`、`export const App = function () { ... }` | 否 |
| `async function App() { ... }`、`function* App() { ... }`、`async` / generator 函数表达式 | 否（async / generator） |
| `const obj = { App() { ... } }` | 否（对象方法） |
| `memo(function App() { ... })` 等 HOC 中的函数 | 否（函数表达式实参或返回值） |

对于进入自动包装的函数，还必须同时满足：

1. 函数名以大写字母开头（PascalCase 约定）；
2. 函数自身恰好有一个 `return`，且它是函数体的最后一条语句；
3. `return` 的参数必须直接是 JSX 元素或 JSX Fragment（`<div />` / `<>...</>`），不能是三元表达式、逻辑表达式、`null`、变量、函数调用或类型断言；
4. 函数体中的嵌套函数与回调里自己的 `return` 不计入上述数量。

这些规则的实现与插件接入方式见[编译器与构建](/guide/in-depth/compiler)。

条件渲染写在 JSX 内部，而不是用早退的 `return`：

```tsx
// ✅ 只有一个末尾 return，条件写在 Fragment 里
function Greeting(props: { ok: boolean }) {
  return <>{props.ok ? <b>已登录</b> : <span>请登录</span>}</>
}
```

```tsx
// ❌ 编译报错：函数自身出现了两个 return
function BadGreeting(props: { ok: boolean }) {
  if (!props.ok) return <span>请登录</span>
  return <b>已登录</b>
}
```

::: warning 自动包装的组件不要返回渲染函数
自动包装形态的 `return` 必须是 JSX 字面量。写成 `return () => <div />`、`return props.ok ? <A /> : <B />` 或 `return null` 都会在编译期报错。需要返回渲染函数时，请用手动 `defineComponent`（见下一节）。
:::

处于白名单形态、名字又以大写字母开头的函数即使本意不是组件，也会被当作候选校验；返回数字等非 JSX 值的 PascalCase 函数会报错。这类辅助函数请使用小写命名（如 `formatLabel`）。

## 手动定义组件：defineComponent

以下情况需要手动调用 `defineComponent`：

- 箭头函数组件；
- `async` setup；
- HOC 中的函数表达式（如 `memo(function App() { ... })`）未被自动包装时；如果 HOC 返回的是裸函数，需要手动 `defineComponent`（或在 HOC 内返回已包装的组件）；
- 对象方法等其他不在自动包装白名单中的写法；
- 需要显式控制组件定义时。

手动 `defineComponent` 的 setup **必须返回 render 函数**，render 函数再返回 JSX：

```tsx
import { defineComponent, ref } from 'actview'

export const Counter = defineComponent(function (props: { initial: number }) {
  const count = ref(props.initial)

  return () => (
    <button onClick={() => count.value++}>{count.value}</button>
  )
}, 'Counter')
```

`defineComponent` 也接受对象形态：`defineComponent({ setup, name })`，其中 `setup` 同样返回 render 函数。

::: tip 两种 return 形态不要混用
自动包装的组件直接 `return <... />`；手动 `defineComponent` 的 setup 必须 `return () => <... />`。手动 setup 直接返回 JSX 会在运行时抛错（setup 必须返回 render 函数）。
:::

异步 setup 也使用手动 `defineComponent(async function () { ... return () => ... })`，自动包装不支持 async。详见[异步组件](/guide/components/async)。

## 使用组件

组件在 JSX 中按以大写字母开头的名称使用。小写标签（如 `<div>`、`<button>`）按原生元素处理。同一个组件可以多次使用：

```tsx
import { HelloButton } from './HelloButton'

export function App() {
  return (
    <div>
      <h1>我的应用</h1>
      <HelloButton />
      <HelloButton />
    </div>
  )
}
```

## 组件实例与复用

每次在 JSX 中渲染组件都会创建独立的组件实例：各自的 `ref` / `reactive` 状态和 DOM 互不影响。`setup` 每个实例只执行一次；组件被卸载后再次挂载时，会创建新实例并重新执行 `setup`，状态随之重置。

## setup 与 render 的分工

- **setup**：组件首次创建时执行一次，负责创建响应式状态、计算属性、侦听器与生命周期钩子（钩子只能在这里注册，见[生命周期](/guide/essentials/lifecycle)）。
- **render**：首次挂载与依赖变化时执行，负责读取响应式数据并产出 VNode。父组件传入的 props 变化时，子组件会重新 render，但不会重新执行 setup（见 [Props](/guide/components/props)）。
- setup 中创建的响应式副作用会随组件实例一起管理；组件卸载后不再触发。

组件之间没有单独的 `props` / `attrs` 分离，也没有 `emit`。setup 的第二个参数是预留的 `SetupContext`（当前为空接口），没有 `attrs` 或 `emit` 字段：

- 父传子：props，包括 `children`；根节点属性透传是额外的渲染期镜像，见[根节点属性透传](/guide/components/attrs-fallthrough)；
- 子传父：调用父组件传入的回调 props，见[组件事件](/guide/components/events)；
- 传递内容：`props.children` 或函数 children（render prop），见 [children 与 render props](/guide/components/children)；
- 跨层数据：Context，见 [Context](/guide/components/context)。

## 下一步

- [Props](/guide/components/props)：声明、传递与更新机制
- [组件事件](/guide/components/events)：用回调 props 实现子组件向父组件通信
- [children 与 render props](/guide/components/children)：传递内容与定制渲染
- [Context](/guide/components/context)：跨层提供响应式数据
- [根节点属性透传](/guide/components/attrs-fallthrough)：`class` / `style` 等到根节点
- [异步组件](/guide/components/async)：`lazy`、`Suspense` 与手动 async setup
