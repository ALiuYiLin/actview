---
description: 异步组件：lazy 懒加载、Suspense 占位与错误处理，以及手动 async setup。
---

# 异步组件 {#async}

当组件体积较大或不需要首屏加载时，可以用 `lazy()` 把它变成按需加载的异步组件。ActView 提供 `lazy` 与 `Suspense`，也支持在手动 `defineComponent` 中编写 `async` setup。

## lazy 与 Suspense

```tsx
// src/HeavyChart.tsx
export default function HeavyChart() {
  return <div class="chart">图表</div>
}
```

```tsx
// src/App.tsx
import { lazy, Suspense } from 'actview'

const HeavyChart = lazy(() => import('./HeavyChart'))

export function App() {
  return (
    <Suspense fallback={<p>加载中…</p>}>
      <HeavyChart />
    </Suspense>
  )
}
```

- `lazy(loader)` 接收一个返回 Promise 的函数，返回一个可正常使用的组件；
- loader 完成后从模块里取 `m.default ?? m`：默认导出和直接 resolve 组件对象都可以；
- 加载的组件必须是自动包装后的组件（例如上面的 `export default function`）或 `defineComponent` 的产物；
- 最近的 `Suspense` 在加载期间显示 `fallback`，加载完成后切换为真实组件；
- loader 不限于 `import()`，任何 resolve 到组件模块的 Promise 都可以。

::: tip loader 只启动一次
每个 `lazy()` 返回的组件共享一次加载尝试：首次挂载后 loader 只会调用一次，成功或失败的结果都会留在这个组件上。多个实例不会重复请求。
:::

## 没有 Suspense 时

`lazy` 组件没有 `Suspense` 祖先也能工作：加载期间渲染一个不可见的占位文本节点（零宽空格），加载完成后切换为真实组件；只是不会显示 loading UI。loader 拒绝时，错误仍按渲染错误链路抛出。

## 手动 async setup

自动包装不支持 `async` 函数，因此异步 setup 要用 `defineComponent` 包一个 async 函数，并在 `await` 之后返回 render 函数：

```tsx
import { defineComponent } from 'actview'

const AsyncPanel = defineComponent(async function (props: { id: string }) {
  const res = await fetch(`/api/panel/${props.id}`)
  const data = await res.json()

  return () => <div class="panel">{data.title}</div>
})
```

```tsx
import { Suspense } from 'actview'

export function App() {
  return (
    <Suspense fallback={<p>加载中…</p>}>
      <AsyncPanel id="1" />
    </Suspense>
  )
}
```

配合 `Suspense` 时，Promise 完成前显示 fallback；没有 `Suspense` 时组件会先渲染空内容（`null`），Promise 完成后更新为真实内容。

::: tip await 之后不再有 setup 上下文
async setup 中第一个 `await` 之前的代码仍在组件 setup 上下文中执行；`await` 之后上下文已经离开当前组件。生命周期钩子、`useId`、单参 `useProp` / `useProps`、`useContext` 等依赖当前实例的 API 应在第一个 `await` 之前调用。`await` 之后负责取数并返回 render 函数。
:::

::: warning 手动 async setup 的异常需要自行处理
`await` 期间的 Promise 拒绝（例如 `fetch` 失败）不会自动进入 `ErrorBoundary` / `onErrorCaptured` 链路，请在 async setup 内用 `try/catch` 处理并渲染错误状态。渲染函数执行期间抛出的错误仍按渲染错误链路处理。
:::

## 加载失败与错误处理

`lazy` 的 loader 拒绝时，错误会在该异步组件渲染时抛出，交给渲染错误链路处理。用 `ErrorBoundary` 可以展示兜底 UI：

```tsx
import { ErrorBoundary, Suspense, lazy } from 'actview'

const Report = lazy(() =>
  fetch('/api/report').then(() => import('./Report')),
)

export function App() {
  return (
    <ErrorBoundary fallback={(err: unknown) => <p>加载失败：{String(err)}</p>}>
      <Suspense fallback={<p>加载中…</p>}>
        <Report />
      </Suspense>
    </ErrorBoundary>
  )
}
```

`ErrorBoundary` 的 `fallback` 可以是 VNode，也可以是接收错误对象的函数。祖先组件也可以通过 `onErrorCaptured` 捕获该错误（返回 `false` 可阻止继续向上传播）。没有被捕获时，错误继续交给应用级错误处理或控制台。详见 [ErrorBoundary](/guide/built-ins/error-boundary) 与 [生命周期](/guide/essentials/lifecycle)。

## 下一步

- [Suspense](/guide/built-ins/suspense)：等待异步组件的机制
- [ErrorBoundary](/guide/built-ins/error-boundary)：渲染错误兜底
- [组件基础](/guide/components/component-basics)：自动包装与手动 defineComponent
- [服务端渲染](/guide/scaling-up/ssr)：异步组件的服务端处理
