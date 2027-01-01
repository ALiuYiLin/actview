---
description: 内置组件 API：Teleport、Transition、TransitionGroup、KeepAlive、ErrorBoundary、Suspense 与 lazy。
---

# 内置组件 {#built-in-components}

以下内置组件与工具均从 `actview` 导出：

```ts
import {
  Teleport,
  Transition,
  TransitionGroup,
  KeepAlive,
  ErrorBoundary,
  Suspense,
  lazy,
} from 'actview'
```

内置组件的 `children` 就是 JSX 子节点，随普通 props 一起传入，没有单独的插槽声明。

## Teleport

把 `children` 渲染到指定的 DOM 容器，而不是当前父节点。

```tsx
import { Teleport } from 'actview'

<Teleport to="#modal-root">
  <div class="modal">弹窗内容</div>
</Teleport>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `to` | `string \| Element \| null` | 目标容器：CSS 选择器、DOM 元素；`null` 表示内联到当前容器 |
| `children` | `any` | 传送的内容 |

说明：

- 挂载时若找不到目标容器，会输出警告并跳过本次渲染。
- 重新渲染且 `to` 发生变化时，已挂载的 DOM 会迁移到新目标。
- 服务端渲染时 `Teleport` 的 children 会内联输出；客户端水合后再移动到 `to` 指向的容器（`to` 为 `null` 时保留内联位置，详见[服务端渲染](./ssr)）。

## Transition

单个子节点的进入 / 离开过渡。默认使用 CSS 过渡类；提供 `onEnter` / `onLeave` 时改用 JS 钩子。

```tsx
<Transition name="fade" mode="out-in">
  {show.value ? <A /> : <B />}
</Transition>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `name` | `string` | CSS 类名前缀，默认 `v`；生成 `{name}-enter-from` 等 6 个过渡类 |
| `duration` | `number` | 过渡等待时长（毫秒）；未指定时读取元素的计算样式 `transitionDuration` |
| `mode` | `'out-in'` | 旧节点离开完成后再进入新节点；未设置时新旧节点同时过渡 |
| `appear` | `boolean` | 首次挂载也播放进入过渡，默认不播放 |
| `onBeforeEnter` / `onAfterEnter` | `(el: Element) => void` | 进入过渡的前置 / 完成后钩子 |
| `onEnter` | `(el: Element, done: () => void) => void` | JS 进入钩子；调用 `done()` 后触发 `onAfterEnter` |
| `onBeforeLeave` / `onAfterLeave` | `(el: Element) => void` | 离开过渡的前置 / 完成后钩子 |
| `onLeave` | `(el: Element, done: () => void) => void` | JS 离开钩子；调用 `done()` 后才真正卸载节点 |
| `children` | `any` | 单个子节点；多个子节点会警告并只取第一个 |

补充说明：

- 是否使用 JS 钩子由 `onEnter` / `onLeave` 是否存在决定；只有 `onBeforeEnter` 或 `onBeforeLeave` 不会单独切换为 JS 钩子模式。
- CSS 模式会先加 `{name}-enter-from` / `{name}-enter-active`，双 rAF 后切换到 `{name}-enter-to`；离开使用对应的 `leave-*` 类。过渡以 `transitionend` 或时长兜底结束。
- `duration` 显式指定时不再读取 CSS 时长。

JS 钩子示例：

```tsx
<Transition
  appear
  onBeforeEnter={(el) => {
    el.style.opacity = '0'
  }}
  onEnter={(el, done) => {
    const animation = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 })
    animation.finished.then(() => done())
  }}
>
  <div>内容</div>
</Transition>
```

## TransitionGroup

列表增删时的离开过渡。它给列表中的每个子节点打上过渡标记；列表项被移除并卸载时，先播放离开过渡，再移除 DOM。

```tsx
<TransitionGroup name="list">
  {items.value.map((item) => (
    <div key={item.id} class="item">
      {item.name}
    </div>
  ))}
</TransitionGroup>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `name` | `string` | CSS 类名前缀，默认 `v`；使用 `{name}-leave-from` / `{name}-leave-active` / `{name}-leave-to` |
| `children` | `any` | 列表子节点 |

说明：

- `TransitionGroup` 只处理列表项被移除时的 leave 过渡；新增项不会自动播放 enter 过渡。
- 它没有 `appear`、`mode` 或 JS 钩子等 prop。
- 每一项应提供稳定的 `key`，以便列表 diff 正确识别节点。

## KeepAlive

缓存子组件实例与 DOM，在切换时避免销毁和重建。缓存中的组件会触发 `onActivated` / `onDeactivated` 生命周期钩子。

```tsx
<KeepAlive include="CompA,CompB" max={10}>
  {tab.value === 'a' ? <CompA key="a" /> : <CompB key="b" />}
</KeepAlive>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `include` | `string \| RegExp \| Array<string \| RegExp>` | 只缓存匹配组件名的组件 |
| `exclude` | `string \| RegExp \| Array<string \| RegExp>` | 匹配的组件不缓存 |
| `max` | `number` | 最大缓存数量；超出时按 LRU 淘汰最久未使用的缓存 |
| `children` | `any` | 单个子组件 VNode |

说明：

- 组件名来自 `defineComponent(fn, name)` 的第二参数，或组件函数自身的名称；由编译器自动包装时会使用源码中的函数名 / `const` 变量名。
- `include` / `exclude` 的字符串可以是逗号分隔的组件名，如 `"CompA,CompB"`；数组中可混用字符串与正则。
- 被缓存组件必须有单一根 DOM 节点，Fragment 或多个根节点不支持缓存恢复。
- 缓存键优先取子 VNode 的 `key`，没有 `key` 时使用组件类型；动态切换多个组件时建议显式提供 `key`。
- 未命中 `include` 或被 `exclude` 命中的组件不会进入缓存；超出 `max` 被淘汰的组件会真正卸载。

缓存组件中的生命周期钩子：

```tsx
import { defineComponent, onActivated, onDeactivated } from 'actview'

const CompA = defineComponent(function CompA() {
  onActivated(() => {
    // 首次挂载后，以及每次从缓存恢复时
  })
  onDeactivated(() => {
    // 被移入缓存时
  })
  return () => <div>A</div>
})
```

## ErrorBoundary

捕获子树组件通过运行时错误链上报的渲染错误与生命周期钩子错误，并显示 fallback。

```tsx
<ErrorBoundary fallback={<p>出错了</p>}>
  <DangerousWidget />
</ErrorBoundary>

<ErrorBoundary fallback={(err) => <p>{String(err)}</p>}>
  <Widget />
</ErrorBoundary>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `fallback` | `VNode \| ((err: unknown) => VNode)` | 捕获到错误后显示的兜底内容；函数形式接收错误对象 |
| `children` | `any` | 受保护的子树 |

说明：

- 没有错误时渲染 `children`；捕获到错误后改为渲染 `fallback`。
- 边界只捕获其子树中的错误，不捕获 `ErrorBoundary` 自身的错误。
- 当前 API 没有 `reset` / `retry` 等额外 prop；进入 fallback 后不会在内部自动重试。

## Suspense

等待子树中的异步组件（`lazy` 或异步 `setup`）完成加载，期间显示 fallback。

```tsx
<Suspense fallback={<p>加载中…</p>}>
  <AsyncPage />
</Suspense>
```

**props**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `fallback` | `VNode` | 异步加载期间显示的占位内容 |
| `children` | `any` | 包含异步组件的子树 |

说明：

- 嵌套的 `Suspense` 各自维护挂起状态，内层会显示自己的 fallback。
- 异步组件加载完成后，`Suspense` 显示 children 并移除 fallback。
- 当前实现只有一个共享的 `pending` 布尔值，没有按异步依赖计数；多个 `lazy` / 异步 setup 共用一个 `Suspense` 时，任意一个依赖完成都会把 `pending` 设为 `false`。要求全部依赖完成后才结束 loading 时，需要自行聚合 Promise 或拆分 `Suspense`。
- 异步 `setup` 不会由编译器自动包装；需要手动使用 `defineComponent`：

```tsx
import { Suspense, defineComponent } from 'actview'

const AsyncPage = defineComponent(async function AsyncPage() {
  const data = await loadPageData()
  return () => <div>{data.title}</div>
})

const App = defineComponent(function App() {
  return () => (
    <Suspense fallback={<p>加载中…</p>}>
      <AsyncPage />
    </Suspense>
  )
})
```

编译器会跳过 async / generator 函数的自动包装，因此这里必须显式调用 `defineComponent`；其 `setup` 必须 resolve 为渲染函数（`() => JSX`），而不是直接 resolve 为 VNode。

## lazy()

创建一个按需加载的组件。`loader` 返回 Promise；结果通过 `m.default ?? m` 解包，因此既可以返回 ES 模块，也可以直接返回组件。

```ts
import type { Component } from '@actview/jsx'

function lazy(loader: () => Promise<any>): Component
```

```tsx
import { defineComponent, lazy, Suspense, ErrorBoundary } from 'actview'

const HeavyPage = lazy(() => import('./HeavyPage'))

const App = defineComponent(function App() {
  return () => (
    <ErrorBoundary fallback={<p>加载失败</p>}>
      <Suspense fallback={<p>加载中…</p>}>
        <HeavyPage />
      </Suspense>
    </ErrorBoundary>
  )
})
```

说明：

- `loader` 只启动一次；加载期间渲染不可见占位节点，配合 `Suspense` 显示 fallback。
- 没有 `Suspense` 时也会正常加载，但加载期间没有 fallback，只有不可见占位。
- `loader` 返回的 Promise 被拒绝时，会在渲染阶段抛出错误；可以交给 `ErrorBoundary` 捕获。
- 动态 `import()` 生成的是模块对象，模块的 `default` 导出应是对应组件。

## 下一步

- [指南：渲染函数与 JSX](/guide/in-depth/render-function)：JSX 与渲染函数的写法
- [指南：编译器与构建](/guide/in-depth/compiler)：组件自动包装规则
- [API：渲染函数与 JSX](./render-function)：`@actview/jsx` 与底层渲染 API
- [API：服务端渲染](./ssr)：内置组件的 SSR 与客户端水合行为
