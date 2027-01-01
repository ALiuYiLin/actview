---
description: ActView 的服务端渲染与水合：renderToString / renderToStringAsync、onServerPrefetch、useId 与 hydrate 挂载。
---

# 服务端渲染 {#ssr}

ActView 提供服务端渲染和水合：`renderToString(vnode)` 把 VNode 树序列化为 HTML 字符串，客户端通过 `createApp(App).mount(container, { hydrate: true })` 复用服务端输出的 DOM，而不是清空重建。

整个序列化过程不依赖 DOM，可以在 Node.js 中直接运行；组件自身的 setup/render 仍然应当避免访问浏览器全局对象，除非该路径只在客户端执行。

## 两个入口

| API | 返回 | 说明 |
| --- | --- | --- |
| `renderToString(vnode)` | `string` | 同步序列化。会调用 `onServerPrefetch` 钩子，但不会等待它返回的 Promise |
| `renderToStringAsync(vnode)` | `Promise<string>` | 异步序列化。等待所有 `onServerPrefetch` 钩子完成后再输出 HTML |

两个函数都可以从统一入口 `actview` 导入，也可以从 `@actview/server-renderer` 导入。

## 快速开始

服务端把组件树渲染成 HTML 字符串：

```tsx
// server.tsx
import { renderToString } from 'actview'
import { App } from './App'

export function renderPage() {
  const body = renderToString(<App />)

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>ActView SSR</title>
  </head>
  <body>
    <div id="app">${body}</div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
}
```

客户端在同一个根节点上水合：

```tsx
// src/main.tsx
import { createApp } from 'actview'
import { App } from './App'

createApp(App).mount('#app', { hydrate: true })
```

`mount` 的第二个参数 `{ hydrate: true }` 表示复用容器中已有的 SSR DOM。不传该选项时，`mount` 会先清空容器，再按普通客户端挂载流程渲染。

## 序列化规则

- **组件**：执行一次 `setup`，再执行 `render` 并递归序列化结果；不执行 `onMounted`、`onUpdated`、`onUnmounted` 等常规客户端生命周期。
- **`onServerPrefetch`**：SSR 阶段可用的数据预取钩子，见下文。
- **事件 prop**：`onClick`、`onInput` 等 `on*` 事件不会输出到 HTML；事件会在客户端水合时绑定。
- **文本与属性**：文本会进行 HTML 转义；`class` / `className`、`style` 对象、布尔属性和 void 元素的处理与客户端渲染共用规范化规则。
- **Fragment**：拼接所有子节点，不产生额外的包裹元素。
- **相邻文本节点**：同一 DOM 父级下相邻的文本 VNode 之间会输出内部注释分隔符（形如 `<!-- -->`），避免浏览器解析 HTML 时把多个文本节点合并成一个；hydration 会识别并移除这些注释。文本节点与元素节点相邻时不会插入分隔符。
- **根节点属性透传**：默认开启，SSR 与客户端使用同一套透传逻辑；白名单中的 `class`、`style`、`data-v-*` 会镜像合并到组件唯一根节点，同时仍保留在组件的 props 中。参见[根节点属性透传](/guide/components/attrs-fallthrough)。
- **一次性快照**：SSR 只输出调用时刻的状态；之后对响应式数据的修改不会改变已经生成的字符串。

例如：

```tsx
const html = renderToString(
  <div class="card" style={{ color: 'red' }} onClick={() => {}}>
    hello & <b>ActView</b>
  </div>,
)
```

事件被跳过，文本中的 `&` 会被转义，输出大致为：

```html
<div class="card" style="color:red">hello &amp; <b>ActView</b></div>
```

## 用 onServerPrefetch 预取数据

```tsx
import { computed, onServerPrefetch, reactive } from 'actview'

export function App() {
  const state = reactive({ title: '加载中…' })
  const title = computed(() => state.title)

  onServerPrefetch(async () => {
    const res = await fetch('https://example.com/api/title')
    const data = await res.json()
    state.title = data.title
  })

  return <h1>{title.value}</h1>
}
```

- `onServerPrefetch` 在服务端 setup 期间注册，并在组件渲染前执行；客户端不会调用它。
- `renderToStringAsync` 会等待所有 `onServerPrefetch` 钩子，包括返回同步值的钩子；多个钩子会并行等待。钩子抛错或返回的 Promise 被拒绝时，整个 `renderToStringAsync` 也会拒绝，请在调用处 `try/catch`。
- `renderToString` 同样会调用这些钩子，但无法等待 Promise；需要等待异步数据时请使用 `renderToStringAsync`。
- 客户端状态需要从与服务端相同的初始值开始，否则首屏会和 SSR HTML 不一致。框架当前不内置状态序列化；可以把数据写入 HTML 中的内联脚本，再在客户端初始化 App、props 或 Provider，保证两端的首次渲染一致。

## 客户端水合

```tsx
const app = createApp(App)
app.mount(document.querySelector('#app')!, { hydrate: true })
```

水合会为既有的 SSR 元素绑定事件、补全属性和 ref，并建立组件实例；`setup` 仍会在客户端执行一次。后续 props 更新和响应式更新走正常的 patch 流程。

### 不匹配时客户端优先

水合会按节点顺序逐项比对。发生不匹配时，框架会在控制台输出 `hydrate 不匹配` 警告，并让客户端结果生效：

- 元素标签不一致：移除服务端节点，按客户端 VNode 重建；
- 文本不一致：告警后直接用客户端文本覆盖；
- `class` 与客户端不一致：告警后按客户端属性覆盖；
- 服务端多输出的尾部节点：清理掉；
- 客户端需要但服务端没有的节点：按客户端 VNode 创建。

因此，水合不是“保留任何服务端 HTML”；它优先保证客户端组件树正确。为了避免大量警告和重建，应让服务端与客户端的首次渲染结果尽可能一致。

### useId

`useId()` 根据组件在此次树遍历中的顺序和实例内的调用序号生成稳定 id，并在组件重渲染之间保持不变：

```tsx
import { useId } from 'actview'

export function Field() {
  const id = useId()

  return (
    <div>
      <label for={id}>名称</label>
      <input id={id} />
    </div>
  )
}
```

SSR 与客户端水合都按组件树遍历顺序分配实例 id，水合入口会重置组件 id 计数，因此只要两端渲染的组件树和遍历顺序一致，生成的 id 就相同（形如 `actview-id-1-1`）。如果两端渲染了不同的条件分支，后续组件的 id 可能错位。`useId` 应在 setup 中调用，以确保重渲染时保持稳定。

每次 `renderToString` / `renderToStringAsync` 调用都有独立的遍历状态，并发调用不会互相污染 id。

## 内置组件的水合行为

| 组件 | SSR 输出 | 水合行为 |
| --- | --- | --- |
| [Teleport](/guide/built-ins/teleport) | 忽略 `to`，子节点内联输出 | 先配对并绑定内联节点，再把 DOM 移动到目标；目标缺失时保留原位并告警 |
| [Transition](/guide/built-ins/transition) | 直接输出子节点 | 复用子节点 DOM，跳过 `appear` 进入动画；后续离开动画正常播放 |
| [Suspense](/guide/built-ins/suspense) 与 `lazy` | 不等待 loader；`lazy` 输出不可见占位，`fallback` 不进入服务端 HTML | 先复用占位节点，客户端随后启动 loader；加载完成后替换为真实组件 |
| Fragment 根组件 | 拼接多个根节点 | 按顺序复用每个根节点 |

Transition 在 SSR 中不会访问 `window`；`appear` 动画只发生在客户端普通挂载时。Suspense 的 fallback 由客户端 pending 状态触发，服务端不会等待或输出它。

## Context 与跨请求状态

Context 的 Provider 会作为普通组件参与 SSR 序列化，`useContext` 在服务端 setup/render 中能读取到 Provider 提供的值。

但 `renderToString` 的入参是 VNode，而不是 `App` 实例，因此不会自动套用 `app.setContext` 设置的应用级基础值。需要在服务端和客户端都出现的跨组件值，应通过组件树中的 Provider 或 props 传入。更多内容见[状态管理](/guide/scaling-up/state-management)。

模块级的 `reactive` 单例会被同一进程内的所有请求共享。不要把当前用户或当前请求的数据放进模块单例；应为每个请求创建新的 store，再通过 Provider 或 props 传给组件树。

使用官方生态包时可以采用同样的 Context 模式：

- **`@actview/store`**：每个请求创建独立的 `pinia`，用 `<piniaContext.Provider value={pinia}>` 包裹 VNode 树；渲染结束后把 `pinia.state.value` 序列化给客户端，客户端在首次 `useStore()` 前恢复。详见[状态管理：SSR 与状态恢复](/guide/scaling-up/state-management#ssr-与状态恢复)。
- **`@actview/router`**：每个请求使用 `createMemoryHistory(url)` 创建 router，先 `await router.isReady()`，再用 `<routerContext.Provider value={router}>` 与 `<routeContext.Provider value={router.currentRoute}>` 包裹 VNode 树。详见[路由：SSR](/guide/scaling-up/routing#ssr)。

`renderToString` 不会自动等待导航守卫。路由守卫、鉴权重定向和需要在首屏出现的数据预取，应在创建 VNode 之前完成。

## 当前限制

- **KeepAlive**：当前 setup 会调用 `document.createElement` 创建隐藏容器，不适合在无 `document` 的纯 Node SSR 中使用；应在服务端避免渲染它。
- **ErrorBoundary**：SSR 序列化不会使用 ErrorBoundary 的 fallback，组件在服务端渲染时抛出的错误需要由服务端调用处的 `try/catch` 处理。
- **异步 setup**：`renderToString` / `renderToStringAsync` 不等待 `setup` 返回的 `Promise<render>`，该组件在服务端输出为空。需要服务端数据时请使用 `onServerPrefetch`。
- **lazy**：服务端不等待动态导入，`fallback` 也不会被序列化；客户端水合后才会完成加载。
- **事件**：HTML 中不包含事件监听器，必须在客户端水合后才有交互。
- **应用级配置**：`renderToString` / `renderToStringAsync` 只接收 VNode，没有 App 实例；普通的 `renderToString(<App />)` 不会自动带入 `app.setConfig({ inheritAttrs })` 的配置，未提供应用上下文时使用默认透传白名单。`app.setContext` 同理，详见上文 Context 一节。

## 下一步

- [API：服务端渲染](/api/ssr)：`renderToString` 与 `renderToStringAsync` 的接口速查
- [渲染机制](/guide/in-depth/rendering-mechanism)：VNode、patch 与水合的关系
- [路由](/guide/scaling-up/routing)：路由守卫、Context 与 SSR 注意事项
- [状态管理](/guide/scaling-up/state-management)：SSR 中的 Provider 与请求隔离
- [测试](/guide/scaling-up/testing)：SSR 快照与水合测试
