---
description: 服务端渲染 API：renderToString、renderToStringAsync、客户端水合与当前限制。
---

# 服务端渲染 {#ssr}

`actview` 导出两个服务端入口：同步的 `renderToString` 与异步的 `renderToStringAsync`。它们把 VNode 树序列化为 HTML 字符串，不依赖 DOM，可在 Node.js 中运行。

```ts
import { renderToString, renderToStringAsync } from 'actview'
```

这两个函数也由 `@actview/server-renderer` 导出。

## renderToString()

同步把 VNode 树序列化为 HTML 字符串。

```ts
function renderToString(vnode: VNode | VNodeChild): string
```

```tsx
import { renderToString } from 'actview'
import { App } from './App'

const html = renderToString(<App />)
```

`vnode` 可以是 VNode、字符串、数字或其他 `VNodeChild`；运行时会递归拼接数组子节点。`VNode` / `VNodeChild` 类型从 `@actview/jsx` 导入。

同步版本只生成当前状态的快照：它会执行组件 `setup` 与 `render`，但不会触发客户端的 `onMounted`、`onUpdated`、`onUnmounted` 等生命周期，也不会建立客户端的更新 effect。它会在渲染前同步调用 `onServerPrefetch` 钩子，但**不会等待**钩子返回的 Promise；需要异步预取数据时请使用 `renderToStringAsync`。

## renderToStringAsync()

等待所有 `onServerPrefetch` 钩子完成后，把 VNode 树序列化为 HTML 字符串。

```ts
function renderToStringAsync(vnode: VNode | VNodeChild): Promise<string>
```

```tsx
import {
  defineComponent,
  onServerPrefetch,
  ref,
  renderToStringAsync,
} from 'actview'

const AsyncPage = defineComponent(function AsyncPage() {
  const title = ref('loading')

  onServerPrefetch(async () => {
    title.value = await loadPageTitle()
  })

  return () => <h1>{title.value}</h1>
})

const html = await renderToStringAsync(<AsyncPage />)
```

说明：

- 会等待当前树中所有组件的 `onServerPrefetch` 钩子（使用 `Promise.all`）；钩子同步返回的值同样支持。
- 钩子在组件 `setup` 完成后、`render` 求值前执行，因此预取写入的状态会反映在输出中。
- `renderToStringAsync` 等待的是 `onServerPrefetch`，不是异步 `setup` 返回的 Promise；SSR 数据预取请在同步 `setup` 中使用 `onServerPrefetch`。
- 并发调用之间不共享渲染状态；`useId` 的计数器也按调用隔离。

## 行为规则

| 输入 / 特性 | 行为 |
| --- | --- |
| 组件 | 执行 `setup` 取得渲染函数并递归序列化，不建立客户端组件实例与更新 effect |
| 客户端生命周期 | `onMounted`、`onUpdated`、`onUnmounted` 等不注册、不执行；`onServerPrefetch` 按上述规则处理 |
| 事件 props（`on*`） | 不输出到 HTML |
| 文本 / 数字 | 进行 HTML 转义 |
| `key` / `ref` | 不进入组件 props |
| 根节点属性继承 | 与客户端使用相同的默认白名单 `class`、`style`、`data-v-*`，合并到组件的唯一根节点；多根节点不自动透传 |
| 属性与样式 | `class` / `className`、`style` 对象 / 字符串的归一化与客户端一致；布尔属性与 void 元素（`input`、`br`、`img` 等）的序列化与客户端 `setProp` 语义对齐 |
| 特殊节点 | Fragment 拼接子节点；`null` / `false` / 布尔值等空子节点跳过 |
| 相邻文本节点 | 同一 DOM 父级下相邻文本之间输出内部注释分隔符（`<!-- -->`），hydration 时识别并移除，保证服务端文本节点与客户端文本 VNode 一一对应 |

例如：

```tsx
renderToString(
  <div class="card" onClick={() => {}}>
    hello <b>&</b>
  </div>,
)
// '<div class="card">hello <b>&amp;</b></div>'
```

## 客户端水合

水合入口是 `createApp` 的挂载选项：把服务端输出的 HTML 预先放进容器，然后使用 `{ hydrate: true }` 挂载同一个根组件。

```tsx
import { createApp } from 'actview'
import { App } from './App'

const container = document.querySelector('#app')!
container.innerHTML = html

createApp(App).mount(container, { hydrate: true })
```

`mount` 的容器参数可以是 CSS 选择器或 DOM 元素。

水合行为：

- 结构匹配时复用已有的 DOM 节点，只绑定事件、修正属性并建立组件实例，不会重建元素。
- 标签、文本节点或 `class` 与服务端输出不一致时输出 `[actview] hydrate 不匹配（客户端优先重建）` 警告，并以客户端渲染结果为准。标签不匹配会移除旧节点并重建对应子树；文本不一致会改写文本节点；`class` 不一致会更新属性并告警；其余属性由客户端重新应用。
- 容器中服务端多输出的节点会在水合结束后清理。
- 未传 `{ hydrate: true }` 时，`mount` 会先清空容器再执行普通挂载，不会复用 SSR DOM。
- `useId` 在两端按组件遍历顺序编号；水合前会重置内部组件编号，因此只要服务端与客户端渲染同一棵树，两端生成的 id 一致。
- 根节点属性继承在水合路径上同样生效，默认白名单为 `class`、`style`、`data-v-*`。

`actview` 也导出底层的 `hydrate(vnode, container)`，但应用级水合应使用 `mount(container, { hydrate: true })`，以便由应用实例管理根组件与卸载流程。

### 内置组件的 SSR 与水合

| 组件 | 行为 |
| --- | --- |
| `Teleport` | SSR 不解析 `to`，而是把 `children` 内联输出在当前位置；水合时先在原位置配对，若 `to` 非 `null` 再把 DOM 移动到目标容器。目标不存在时输出警告并把内容留在原位 |
| `Transition` | SSR 输出子节点；水合时复用对应 DOM，并跳过 `appear` 的进入动画。后续的正常更新仍按离开过渡卸载 |
| `Suspense` / `lazy` | `lazy` 的 loader 不会被 SSR 等待，SSR 只渲染该组件当前的占位内容，不会输出 loader 的结果；客户端水合后 loader 完成再渲染真实组件。需要等待的 SSR 数据预取应使用 `onServerPrefetch` |

## 当前限制

- 服务端渲染器没有 App 抽象，也没有 `createSSRApp` 之类的入口；`renderToString` / `renderToStringAsync` 只接收 VNode 树（`VNode` / `VNodeChild`），不接受 App 实例或配置对象。
- 服务端渲染没有第二个 `config` 参数，当前也没有流式渲染 API；只有整棵树的字符串输出。
- 服务端渲染默认使用根属性透传白名单 `['class', 'style', 'data-v-*']`。只有传入的**根 VNode 自身携带 `appContext`** 时，才会读取其中的 `inheritAttrs` 配置（这是运行时内部形态，不是公共参数）；普通的 `renderToString(<App />)` 不会自动带上 `app.setConfig(...)` 的配置。
- 异步 `setup` 用于客户端 `Suspense` 场景，不是 SSR 的数据预取机制；SSR 中请使用上面的 `onServerPrefetch`。
- `@actview/router` 的守卫与 `@actview/store` 的 store 创建都依赖组件运行上下文。服务端使用 VNode 入口时，应通过 `routerContext` / `routeContext` 与 `piniaContext` Provider 显式提供实例；路由需在渲染前等待 `router.isReady()`。

## 下一步

- [指南：服务端渲染](/guide/scaling-up/ssr)：完整的 SSR 示例与构建流程
- [API：应用实例](./application)：`createApp`、`App.mount` 与挂载选项
- [指南：渲染函数与 JSX](/guide/in-depth/render-function)：渲染函数与 VNode 的写法
- [API：内置组件](./built-in-components)：各内置组件的 props 与行为
- [API：路由](./router) / [API：状态管理](./store)：生态包在 SSR 中的 Context 接入
