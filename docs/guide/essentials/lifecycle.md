---
description: 组件生命周期钩子：挂载、更新、卸载、KeepAlive、错误捕获、SSR 与渲染调试。
---

# 生命周期 {#lifecycle}

ActView 提供 12 个生命周期钩子：

| 钩子 | 触发时机 |
| --- | --- |
| `onBeforeMount(fn)` | 组件首次渲染之前；此时 DOM 尚未创建 |
| `onMounted(fn)` | 首次挂载完成、DOM 已插入之后 |
| `onBeforeUpdate(fn)` | 响应式数据变化导致组件即将重新渲染之前；首次挂载不触发 |
| `onUpdated(fn)` | 重新渲染并提交 DOM 之后 |
| `onBeforeUnmount(fn)` | 组件即将卸载、DOM 仍然存在时 |
| `onUnmounted(fn)` | 组件已卸载，effect scope 已停止且 DOM 已移除之后 |
| `onActivated(fn)` | KeepAlive 内首次挂载，或组件从缓存恢复时 |
| `onDeactivated(fn)` | KeepAlive 把组件移入缓存时 |
| `onErrorCaptured(fn)` | 捕获后代组件的错误；返回 `false` 阻止继续向上传播 |
| `onServerPrefetch(fn)` | 服务端渲染阶段的数据预取 |
| `onRenderTracked(fn)` | 渲染 effect 收集依赖时（开发调试） |
| `onRenderTriggered(fn)` | 渲染 effect 的依赖触发更新时（开发调试） |

## 注册钩子

钩子必须在组件 setup 上下文中调用。对于自动转换的函数组件，组件函数体就是 setup，因此直接在函数体中调用即可：

```tsx
import {
  ref,
  onMounted,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
} from 'actview'

export function Timer() {
  const seconds = ref(0)
  let timer: number | undefined

  onMounted(() => {
    console.log('组件已挂载')
    timer = window.setInterval(() => seconds.value++, 1000)
  })

  onUpdated(() => {
    console.log('组件已更新，当前秒数：', seconds.value)
  })

  onBeforeUnmount(() => {
    console.log('即将卸载')
  })

  onUnmounted(() => {
    console.log('已卸载，清理定时器')
    if (timer !== undefined) window.clearInterval(timer)
  })

  return <p>已运行 {seconds.value} 秒</p>
}
```

当前实现在组件 setup 和已注册钩子的回调执行期间设置当前组件实例。在 render 函数或 JSX 表达式中调用生命周期 API 不会注册钩子，并会给出警告；手动使用 `defineComponent` 时，请把钩子放在 setup 函数内。

::: tip post 队列中的钩子是异步执行的
`onMounted`、`onUpdated`、`onUnmounted`、`onActivated`、`onDeactivated` 都通过 post 队列在 DOM 提交后执行。`createApp(App).mount(...)` 返回时 `onMounted` 可能尚未执行；如果调用方需要等待挂载完成，请使用 `await nextTick()`。`onBeforeMount`、`onBeforeUpdate`、`onBeforeUnmount` 仍然在各自阶段的同步代码中执行。
:::

## 清理副作用

定时器、`window` 事件监听、WebSocket 和第三方订阅不会自动清理，应在 `onUnmounted` 中释放：

```tsx
import { ref, onMounted, onUnmounted } from 'actview'

export function MouseTracker() {
  const x = ref(0)
  const y = ref(0)

  function onMouseMove(e: MouseEvent) {
    x.value = e.clientX
    y.value = e.clientY
  }

  onMounted(() => window.addEventListener('mousemove', onMouseMove))
  onUnmounted(() => window.removeEventListener('mousemove', onMouseMove))

  return <p>鼠标位置：{x.value}, {y.value}</p>
}
```

::: tip setup 中创建的响应式副作用会自动清理
在 setup 执行期间创建的 `watch`、`watchEffect` 和 `effect` 会注册到组件的 `EffectScope`，组件卸载时自动停止，无需手动调用句柄的 `stop()`。但它们管理的定时器、请求或 DOM 监听仍需要你自己清理。
:::

## 调用顺序

### 挂载

`onBeforeMount` 在各自首次渲染之前触发，父组件先于子组件；`onMounted` 进入 post 队列，子组件先于父组件执行。

### 更新

`onBeforeUpdate` 在组件重新渲染前触发，`onUpdated` 在 DOM 提交后触发。一次刷新中，组件渲染 job 全部完成后才会清空 post 队列，因此在父组件的 `onUpdated` 中读取本轮子组件更新后的 DOM 是安全的。跨组件 `onUpdated` 的先后顺序不应作为业务契约；需要跨组件协调时，使用状态、`watch` 或 `nextTick` 显式表达依赖。

### 卸载

`onBeforeUnmount` 先于子组件触发（父 → 子）；随后停止组件 effect scope 并卸载子树；`onUnmounted` 在 post 队列中执行，子组件先于父组件（子 → 父）。

::: details 卸载的完整链路

```text
父 onBeforeUnmount
  → 停止父组件 effect scope
  → 卸载子树
    → 子 onBeforeUnmount
    → 停止子组件 effect scope
    → 子 onUnmounted（post 队列）
  → 父 onUnmounted（post 队列）
```

即使 `onBeforeUnmount` 回调抛错，组件 scope 的停止和 `onUnmounted` 的排队仍会发生；错误会进入错误处理链。

:::

## 错误捕获

`onErrorCaptured` 接收 `(err, instance, info)`。它只捕获**后代组件**的错误，不捕获当前组件自身的渲染错误。返回 `false` 可以阻止错误继续向祖先传播：

```tsx
import { onErrorCaptured } from 'actview'

export function ErrorGuard() {
  onErrorCaptured((err, instance, info) => {
    console.error('子组件错误：', info, err)
    return false
  })

  // 假设 Child 是任意子组件
  return <Child />
}
```

子组件生命周期钩子抛出的错误也会进入这条链路，`info` 会指出出错的阶段（例如 `hook:mounted`）。自身渲染错误应由父级组件的 `onErrorCaptured` 或 [ErrorBoundary](/guide/built-ins/error-boundary) 处理。

## KeepAlive 激活钩子

在 `KeepAlive` 内，`onActivated` 会在首次挂载后触发，并在每次从缓存恢复时再次触发；`onDeactivated` 在组件被移入缓存时触发。没有经过 `KeepAlive` 缓存的组件不会调用这两个钩子。见 [KeepAlive](/guide/built-ins/keep-alive)。

## SSR 与调试钩子

服务端渲染的 setup 阶段不会注册普通客户端生命周期钩子，只有 `onServerPrefetch` 生效。同步的 `renderToString` 会执行预取钩子但不等待返回的 Promise；需要等待异步预取完成时，使用 `renderToStringAsync`。见 [服务端渲染](/guide/scaling-up/ssr)。

`onRenderTracked` 和 `onRenderTriggered` 用于开发调试，回调参数是包含依赖信息的调试事件；生产构建中不会触发这类调试回调。

## 下一步

- [响应式基础](/guide/essentials/reactivity)：`watch`、`watchEffect` 与 `EffectScope`
- [组件基础](/guide/components/component-basics)：setup 与 render 的关系
- [KeepAlive](/guide/built-ins/keep-alive)：激活与失活钩子的使用场景
- [服务端渲染](/guide/scaling-up/ssr)：`onServerPrefetch` 与异步 SSR
