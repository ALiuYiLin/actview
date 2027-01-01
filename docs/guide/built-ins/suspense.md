---
description: Suspense 与 lazy：加载期间显示 fallback，支持异步 setup、嵌套边界以及 SSR 水合。
---

# Suspense {#suspense}

`Suspense` 用于等待子树中的异步组件加载，并在依赖尚未完成时显示 `fallback`。它配合 `lazy()` 按需加载组件，也支持手动 `defineComponent` 的异步 setup。

## 基本用法

```tsx
import { Suspense, lazy } from 'actview'

const HeavyPage = lazy(() => import('./HeavyPage'))

export function App() {
  return (
    <Suspense fallback={<p>页面加载中…</p>}>
      <HeavyPage />
    </Suspense>
  )
}
```

被加载的模块需要提供默认导出：

```tsx
// src/HeavyPage.tsx
export default function HeavyPage() {
  return <section class="heavy-page">页面内容</section>
}
```

`lazy` 的 loader 必须是返回 Promise 的函数，Promise 的结果可以是模块对象，也可以是组件本身；拿到结果后使用 `module.default ?? module`。如果组件是具名导出，可以显式包装：

```tsx
const HeavyPage = lazy(async () => {
  const mod = await import('./HeavyPage')
  return { default: mod.HeavyPage }
})
```

同一个 `lazy()` 创建的组件只会启动一次 loader。

## 工作方式

异步组件会向最近的 Suspense 注册一个 pending 状态：

1. 子树中的 `lazy` 组件启动 loader 并调用注册，`pending` 变为 `true`；
2. loader 完成或失败时调用 `resolve`，`pending` 变为 `false`；
3. `pending` 为 `true` 时显示 `fallback`，为 `false` 时移除 `fallback`。

`children` 不会因为加载中而被卸载。只要传入了 children，Suspense 会在其外包一层 `div`，加载中通过 `style="display:none"` 隐藏这层包装，加载完成后再移除该样式；这层 `div` 本身仍然保留。这样异步组件不会因反复卸载、重挂而重复执行 `setup`。

因此，Suspense 的 DOM 结构和直接渲染 children 略有区别：多了一层 `div`，pending 期间 `fallback` 作为它的下一个兄弟节点出现。

## 异步 setup

自动组件转换要求函数末尾直接返回 JSX，因此异步 setup 需要手动使用 `defineComponent`：

```tsx
import { Suspense, defineComponent } from 'actview'

const UserProfile = defineComponent(async function () {
  const data = await fetch('/api/user').then((r) => r.json())

  return () => <div class="user">{data.name}</div>
})

export function App() {
  return (
    <Suspense fallback={<p>加载中…</p>}>
      <UserProfile />
    </Suspense>
  )
}
```

setup 返回 `Promise<render>` 时，组件会先向最近的 Suspense 注册；在 Promise 完成前，组件自身渲染 `null`，因此外层显示 `fallback`。Promise 完成后，setup 返回的 render 函数接管渲染，并通知 Suspense 解除 pending。

异步 setup 返回的 Promise 如果被拒绝，当前挂载流程不会自动调用组件错误处理。请在 setup 内处理失败；如果希望由 [ErrorBoundary](/guide/built-ins/error-boundary) 接管，可以在 catch 后返回一个在渲染时抛出该错误的 render 函数。

## 多个异步依赖

一个 Suspense 下可以放多个 `lazy` 或异步 setup 组件，它们共享同一个 `pending` 标志。当前实现只通过“注册时设为 `true`、完成时设为 `false`”切换状态，没有对依赖计数：**任意一个依赖完成都会把 `pending` 设为 `false`**，即使仍有其他依赖在加载。

如果 fallback 的消失时机必须严格等所有依赖完成，可以在父级自行等待 `Promise.all` 后再挂载内容，或用嵌套 Suspense 分隔不同的加载区域。

## 嵌套 Suspense

每个异步组件只会向**最近的** Suspense 注册。内层 Suspense 的 pending 状态与外层相互独立：

```tsx
import { Suspense, lazy } from 'actview'

const InnerAsync = lazy(() => import('./InnerAsync'))

export function App() {
  return (
    <Suspense fallback={<p>外层加载中…</p>}>
      <div class="outer-wrap">
        <Suspense fallback={<p>内层加载中…</p>}>
          <InnerAsync />
        </Suspense>
      </div>
    </Suspense>
  )
}
```

如果外层也有尚未完成的异步依赖，外层 pending 为 `true` 时其整个 children 包装都会被隐藏，包括内层 Suspense。

## 没有 Suspense 时

`lazy()` 组件在没有 Suspense 包裹时仍然会启动 loader 并最终渲染真实组件，只是没有可显示的 fallback。加载期间，`lazy` 会渲染一个不可见的占位文本节点。异步 setup 在没有 Suspense 时也会完成，但完成前组件渲染 `null`。

## 失败处理

`lazy` 的 loader 被拒绝时，错误会先被保存，随后在渲染 `lazy` 组件时重新抛出。因此可以把它交给错误边界，或由父组件的 `onErrorCaptured` 截获：

```tsx
import { ErrorBoundary, Suspense, lazy } from 'actview'

const HeavyPage = lazy(() => import('./HeavyPage'))

export function App() {
  return (
    <ErrorBoundary fallback={<p>页面加载失败</p>}>
      <Suspense fallback={<p>加载中…</p>}>
        <HeavyPage />
      </Suspense>
    </ErrorBoundary>
  )
}
```

如果既没有错误边界也没有 `onErrorCaptured`，错误会进入应用级 `app.config.errorHandler`；未配置时会继续抛出。

## SSR 与水合

SSR 不会等待 `lazy` 的 loader，也不会等待异步 setup：

- `renderToString` / `renderToStringAsync` 中，`lazy` 会输出不可见的占位文本，`fallback` 不会进入服务端 HTML；
- 异步 setup 在服务端没有可序列化的 render，输出为空；
- 客户端水合时，Suspense 会先复用服务端输出的包装结构和占位节点，然后启动 loader；加载完成后触发更新，放入真实组件并移除 fallback；
- 水合时不会因为 `pending` 为 `true` 而重新挂载 children。

如果希望在服务端拿到数据，请使用 `onServerPrefetch`，详见[服务端渲染](/guide/scaling-up/ssr)。

## 下一步

- [ErrorBoundary](/guide/built-ins/error-boundary)：渲染错误与加载失败兜底
- [服务端渲染](/guide/scaling-up/ssr)：SSR 中的 Suspense 与 lazy 水合
- [异步组件](/guide/components/async)：`lazy()` 的更多用法
