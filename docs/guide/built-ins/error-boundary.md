---
description: ErrorBoundary：捕获子树渲染错误并显示 fallback，配合 onErrorCaptured 与应用级 errorHandler 使用。
---

# ErrorBoundary {#error-boundary}

`ErrorBoundary` 捕获其后代组件在**渲染期间**抛出的错误，并显示 `fallback` 内容，避免局部错误导致整个应用白屏。

## 基本用法

```tsx
import { reactive, ErrorBoundary } from 'actview'

const state = reactive({ boom: false })

function maybeBoom() {
  if (state.boom) {
    throw new Error('boom!')
  }
  return '正常'
}

function Broken() {
  return <span>{maybeBoom()}</span>
}

export function App() {
  return (
    <ErrorBoundary fallback={<b>组件渲染出错了</b>}>
      <Broken />
    </ErrorBoundary>
  )
}
```

`maybeBoom()` 在渲染表达式求值时执行，因此抛出的错误属于渲染阶段。把 `state.boom` 设为 `true` 后，`Broken` 重新渲染并抛错，边界切换到 fallback。

`fallback` 支持两种形式：

```tsx
// 直接传入 VNode
<ErrorBoundary fallback={<p>出错了</p>}>
  <Widget />
</ErrorBoundary>

// 函数：接收错误对象
<ErrorBoundary fallback={(err) => <p>出错了：{String(err)}</p>}>
  <Widget />
</ErrorBoundary>
```

未提供 `fallback` 时，进入错误状态的边界渲染 `null`。

## 捕获范围

ErrorBoundary 通过组件运行时统一上报的错误链工作。当前能够到达边界的情况包括：

- 后代组件在 `render` 阶段抛出的错误，包括渲染表达式中调用的普通函数；
- `lazy` 加载失败后，在组件渲染时重新抛出的错误；
- 通过框架生命周期包装上报的钩子错误，包括钩子返回的 Promise 被拒绝的情况。

以下情况**不会**由此边界处理：

- 后代组件在 `setup` 阶段抛出的错误。它不会交给包裹它的这一个边界，而可能继续向更外层边界或应用级 `errorHandler` 传递；
- 事件处理函数中的错误。事件回调由原生监听器直接调用，不经过组件错误链；
- 用户自行创建的 `setTimeout`、Promise 回调等框架之外的异步代码中的错误；
- SSR 序列化期间的组件错误。`renderToString` / `renderToStringAsync` 不会套用 ErrorBoundary，需要在服务端调用处自行捕获。

希望被边界接管时，应在渲染阶段抛出错误；例如异步数据加载失败后，可以返回一个会抛出该错误的 render 函数。

## onErrorCaptured

父组件可以使用 `onErrorCaptured` 提前截获后代组件上报的错误：

```tsx
import { onErrorCaptured } from 'actview'

export function Section() {
  onErrorCaptured((err, instance, info) => {
    console.error('捕获到组件错误', err, info)
    return false
  })

  return <Widget />
}
```

- 回调参数为 `(err, instance, info)`，其中 `info` 为 `'render'` 或 `'hook:<类型>'` 形式的字符串。
- 运行时从出错组件的父级开始向上查找 `onErrorCaptured` 钩子。
- 返回 `false` 表示错误已处理：错误链停止，ErrorBoundary 不会再显示 fallback，应用级 `errorHandler` 也不会调用。
- 返回其他值或 `undefined` 时，错误继续向上传播。

`onErrorCaptured` 在所有已注册钩子处理完之后，才轮到 ErrorBoundary 的 fallback 机制。

## 应用级 errorHandler

没有被 `onErrorCaptured` 返回 `false` 截获、也没有进入可用边界的错误，会交给应用级处理器：

```tsx
import { createApp } from 'actview'
import { App } from './App'

const app = createApp(App)

app.setConfig({
  errorHandler(err, instance, info) {
    console.error('[app]', info, err)
  },
})

app.mount('#app')
```

也可以直接赋值 `app.config.errorHandler = ...`。处理器接收 `(err, instance, info)`，其中 `info` 用于区分渲染错误与钩子错误。它本身抛错时，框架会额外输出一条错误日志，不会让这个异常继续覆盖原始错误。

没有配置 `errorHandler` 且错误没有边界接管时，框架会先输出错误日志；渲染错误还会继续抛出。

## 嵌套与恢复

多个 ErrorBoundary 可以嵌套。错误会交给错误组件向上遇到的**第一个边界**；如果这个边界尚未进入错误状态，它会捕获错误并显示 fallback：

```tsx
<ErrorBoundary fallback={<p>外层兜底</p>}>
  <section>
    <ErrorBoundary fallback={<p>内层兜底</p>}>
      <DangerousWidget />
    </ErrorBoundary>
  </section>
</ErrorBoundary>
```

如果向上遇到的最近边界已经处于错误状态，错误不会自动跳过它交给更外层边界，而是走应用级 `errorHandler`（若配置）。

ErrorBoundary 不提供 reset 方法。一个实例进入错误状态后会持续显示当前 fallback，直到它被卸载。可以在父级更换 `key` 来重新创建边界实例：

```tsx
import { ref, ErrorBoundary } from 'actview'
import { Widget } from './Widget'

export function App() {
  const attempt = ref(0)

  return (
    <div>
      <button onClick={() => attempt.value++}>重试</button>

      <ErrorBoundary key={attempt.value} fallback={<p>渲染失败，请重试</p>}>
        <Widget />
      </ErrorBoundary>
    </div>
  )
}
```

边界不能捕获自身 setup 或 render 阶段抛出的错误，也不能捕获自身 fallback 渲染时抛出的错误；这些错误会继续向外层边界或应用级处理器传递。

## 与 Suspense / lazy 配合

`lazy()` 的 loader 失败后会把错误保存下来，并在下次渲染 `lazy` 组件时抛出，因此可以被 ErrorBoundary 捕获：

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

注意这里捕获的是 **lazy 在渲染时重新抛出的加载错误**。如果异步 setup 返回的 Promise 自身被拒绝，当前挂载流程不会把它包装成组件错误；请在 setup 内自行处理失败，或返回一个在渲染时抛出该错误的 render 函数。

更多异步加载细节见 [Suspense](/guide/built-ins/suspense)。

## 下一步

- [Suspense](/guide/built-ins/suspense)：异步加载与 fallback
- [生命周期](/guide/essentials/lifecycle)：`onErrorCaptured` 与钩子时序
- [服务端渲染](/guide/scaling-up/ssr)：SSR 中的错误处理边界
