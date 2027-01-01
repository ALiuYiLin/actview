---
description: 响应式进阶 API：EffectScope、effect、nextTick、watch 清理与调度批处理。
---

# 响应式进阶 {#reactivity-advanced}

本页介绍 effect 的生命周期管理、底层 effect 接口以及更新调度。普通业务优先使用 [`computed`](./reactivity-core#computed)、[`watch` / `watchEffect`](./reactivity-core#watch)；需要整体释放一组副作用或控制更新时机时再使用本页 API。

```ts
import {
  effect,
  effectScope,
  getCurrentScope,
  getCurrentWatcher,
  nextTick,
  onScopeDispose,
  onWatcherCleanup,
  stop,
} from 'actview'
```

## effectScope() 与 EffectScope {#effect-scope}

```ts
function effectScope(detached?: boolean): EffectScope

class EffectScope {
  constructor(detached?: boolean)
  readonly active: boolean
  run<T>(fn: () => T): T | undefined
  pause(): void
  resume(): void
  stop(): void
}
```

`EffectScope` 捕获在它激活期间创建的 effect，用于统一暂停、恢复或停止。`effect()`、`watch()`、`watchEffect()` 创建的 effect 都会注册到当前激活的 scope；`run()` 中创建的子 scope 默认也会挂到父 scope 上。

- `effectScope()`：创建一个 scope。`detached` 为 `false`（默认）时，如果当前已有激活的 scope，新 scope 会成为它的子 scope，随父 scope 一起停止。
- `effectScope(true)`：创建独立的 scope，不挂到当前激活的 scope 上。组件实例自身的 scope 就是独立的。
- `run(fn)`：激活该 scope 并同步执行 `fn`，返回 `fn` 的返回值；scope 已经停止时不执行 `fn` 并返回 `undefined`（开发模式会告警）。
- `stop()`：停止 scope。它先停止其中的 effect，再执行 `onScopeDispose` 注册的清理函数，最后递归停止子 scope；重复调用是幂等的。
- `pause()` / `resume()`：暂停或恢复 scope 本身、子 scope 与其中所有 effect。暂停期间不执行 effect；恢复后，暂停期间积压的依赖变化会按各自调度配置补跑。
- `active`：scope 是否仍处于活动状态；`stop()` 后为 `false`。

```ts
import { effectScope, onScopeDispose, ref, watch } from 'actview'

const scope = effectScope()
const count = ref(0)

scope.run(() => {
  watch(
    count,
    (value) => console.log('count =', value),
    { flush: 'sync' },
  )

  onScopeDispose(() => console.log('scope 已清理'))
})

count.value = 1 // 打印 count = 1
scope.stop() // 停止 watch，执行 onScopeDispose 回调
```

`run` 捕获 effect 的时机是它同步执行期间。在异步函数的 `await` 之后创建的 effect 不会自动归属该 scope（除非当时有其他激活的 scope）；需要自动释放的 effect 应在同步执行窗口内创建。

### 组件自带的 scope

每个组件实例都有一个独立的 `EffectScope`（`instance.scope`）。在组件 `setup` 或生命周期钩子的同步执行期间创建的 `effect`、`watch`、`watchEffect` 与渲染 effect 都会注册到组件 scope：

- 组件真正卸载时 `scope.stop()`，所有 effect 停止，`onScopeDispose` 清理函数执行；
- KeepAlive 失活只缓存实例，不会停止组件 scope；
- 组件重新激活后继续复用原来的 effect。

```tsx
import {
  defineComponent,
  onScopeDispose,
  ref,
  watch,
} from 'actview'

export const Counter = defineComponent(() => {
  const count = ref(0)

  watch(count, (value) => console.log('count =', value))
  onScopeDispose(() => console.log('组件卸载时执行'))

  return () => <p>{count.value}</p>
})
```

### getCurrentScope() 与 onScopeDispose()

```ts
function getCurrentScope(): EffectScope | undefined
function onScopeDispose(fn: () => void, failSilently?: boolean): void
```

- `getCurrentScope()`：返回当前激活的 scope；没有时返回 `undefined`。在组件 `setup` 或生命周期钩子的同步执行期间，返回组件实例自身的 scope。
- `onScopeDispose(fn)`：在当前激活的 scope 上注册清理函数，scope 调用 `stop()` 时执行。在组件 `setup` 中注册的清理函数会在组件卸载时执行。
- 当前没有激活的 scope 时，`onScopeDispose` 在开发模式下告警；传入 `failSilently: true` 可以抑制告警。

```ts
import {
  effectScope,
  getCurrentScope,
  onScopeDispose,
} from 'actview'

const scope = effectScope()

scope.run(() => {
  console.log(getCurrentScope() === scope) // true
  onScopeDispose(() => console.log('cleanup'))
})
```

## onWatcherCleanup() 与 getCurrentWatcher() {#onwatchercleanup}

```ts
function onWatcherCleanup(
  cleanupFn: () => void,
  failSilently?: boolean,
  owner?: ReactiveEffect,
): void

function getCurrentWatcher(): ReactiveEffect | undefined
```

`onWatcherCleanup` 为当前正在执行的 watcher 注册清理函数：

- 清理函数在下一次 watcher 回调执行前调用；
- watcher 停止时（手动停止、`once` 自动停止、所在 scope 停止或组件卸载）也会调用；
- 等价的写法是 `watch` 回调的第三个参数 `onCleanup`，或 `watchEffect` 回调的 `onCleanup` 参数；
- 当前没有活动 watcher 时会在开发模式下告警并忽略；`failSilently: true` 可抑制告警。可选的第三个参数 `owner` 用于显式指定所属的 `ReactiveEffect`，普通用法不需要传。

```ts
import { onWatcherCleanup, ref, watchEffect } from 'actview'

const id = ref(1)

const handle = watchEffect(() => {
  const currentId = id.value

  onWatcherCleanup(() => {
    console.log('清理上一次副作用', currentId)
  })

  console.log('执行副作用', currentId)
})
```

不显式传入 `owner` 时，清理函数只在 watcher 回调或 `watchEffect` 回调执行期间注册；在 `watch` 的 getter 求值期间、事件回调或其他没有活动 watcher 的上下文中调用时，不会关联到 watcher。

`getCurrentWatcher()` 返回当前活动 watcher 的 `ReactiveEffect`（在 watcher 回调或 `watchEffect` 回调执行期间可用），没有活动 watcher 时返回 `undefined`。它主要用于高级调试或自定义清理逻辑。

## effect()、stop() 与 ReactiveEffect {#effect}

```ts
function effect<T = any>(
  fn: () => T,
  options?: ReactiveEffectOptions,
): ReactiveEffectRunner<T>

function stop(runner: ReactiveEffectRunner): void
```

`effect` 创建一个普通响应式 effect，并立即同步执行一次 `fn`。执行期间读取的响应式数据会被追踪；这些依赖变化时，默认同步再次执行 `fn`。

```ts
import { effect, ref, stop } from 'actview'

const count = ref(0)

const runner = effect(() => {
  console.log('count =', count.value)
})

count.value++ // 同步重跑
runner() // 手动重跑并重新收集依赖
stop(runner) // 停止追踪
```

返回值 `ReactiveEffectRunner<T>` 是可调用的函数，调用它等价于重新执行 effect；`runner.effect` 指向底层的 `ReactiveEffect` 实例。

`ReactiveEffectOptions` 的公开选项：

| 选项 | 说明 |
| --- | --- |
| `scheduler` | `(...args: any[]) => any`。依赖触发时调用它而不是直接同步重跑；需要由调度器自行调用 `runner()` 或 `runner.effect.run()` 重跑。 |
| `onStop` | effect 停止时调用。 |
| `allowRecurse` | 允许 effect 在自身执行期间再次触发；组件渲染 effect 内部使用，普通 effect 通常不需要。 |
| `onTrack` / `onTrigger` | 调试回调，接收 `DebuggerEvent`（开发模式）。 |

在组件 `setup` 的同步窗口内创建的 `effect` 会自动注册到组件 scope，组件卸载时停止。

### ReactiveEffect

```ts
class ReactiveEffect<T = any> {
  constructor(fn: () => T)
  fn: () => T
  scheduler?: EffectScheduler
  onStop?: () => void
  onTrack?: (event: DebuggerEvent) => void
  onTrigger?: (event: DebuggerEvent) => void
  run(): T
  stop(): void
  pause(): void
  resume(): void
  get dirty(): boolean
}
```

`ReactiveEffect` 是底层的 effect 类，类内部还包含依赖链表、标志位等实现字段，不保证作为稳定 API 使用（当前 `actview` 也未导出这些字段相关类型）。普通场景应使用 `effect`、`watch`、`watchEffect` 或 `computed`。

- 构造时会注册到当前激活的 scope。
- `run()` 执行 effect 并收集依赖；`stop()` 取消订阅并调用 `onStop`，重复停止不会重复清理。
- `pause()` / `resume()` 控制该 effect 是否响应触发。
- `dirty` 表示该 effect 自上次执行后是否可能已失效。
- `reactive` / `computed` 的追踪发生在 effect 执行上下文内，不要在 effect 外部手动调用内部追踪函数。

```ts
import { ReactiveEffect } from 'actview'

const effectInstance = new ReactiveEffect(() => {
  // 执行副作用
})

effectInstance.run() // 立即执行并收集依赖
effectInstance.pause()
effectInstance.resume()
effectInstance.stop()
```

## nextTick()

```ts
function nextTick<T = void>(cb?: () => T): Promise<T | void>
```

返回一个 Promise，在当前一轮响应式更新（组件更新队列、pre / post 队列）完成后兑现。没有待处理的更新时，返回已兑现的 Promise。传入 `cb` 时，回调在本轮更新完成后执行，Promise 的值为 `cb` 的返回值。

```ts
import { nextTick, ref } from 'actview'

const count = ref(0)
count.value++

await nextTick()
// 此时本轮组件渲染与 DOM 更新已完成
```

`nextTick` 只等待当前调度轮次，不会等待任意异步任务（例如 `fetch`、定时器或你自己创建的其他 Promise）。如果在 post 回调中又修改了状态，可能需要再等待一轮。

## 调度与批处理 {#scheduling}

以下是无需直接调用调度内部函数就能观察到的更新规则：

- **首次挂载同步**：组件首次渲染由 `mount` 同步执行；`mount` 返回时初始 VNode 与 DOM 已建立。`onMounted` 等 post 钩子仍在随后的微任务刷新中执行。
- **后续更新批处理**：依赖变化后，组件渲染 effect 进入微任务队列。同一个 effect 只入队一次；同一轮同步代码中的多次写入会合并为一次重渲染。
- **更新顺序**：组件更新按创建顺序排列，父组件先于子组件。
- **watch 的 flush**：`'pre'`（默认）先于组件更新执行，`'post'` 在组件 DOM 更新提交后执行，`'sync'` 在触发时立即执行。使用默认的 `'pre'` / `'post'` 调度时，同一个 watcher 在刷新前的多次触发会合并。
- **watchEffect 与 immediate**：`watch(..., { immediate: true })` 的首次回调始终同步执行。使用默认 `flush` 调度时，`watchEffect` 的首次执行也同步；后续触发遵循 `flush`。使用自定义 `scheduler` 时，`watchEffect` 会把首次执行以 `isFirstRun = true` 交给调度器。
- **普通 effect**：不带 `scheduler` 的 `effect()` 在依赖变化后同步重跑，不由组件更新队列调度。
- **下一步更新**：在本轮刷新期间又入队的任务会在下一轮微任务继续处理。

```ts
import { nextTick, reactive } from 'actview'

const state = reactive({ count: 0 })

state.count = 1
state.count = 2
state.count = 3

await nextTick()
// 依赖 state.count 的组件只会重渲染一次，读取到 count === 3
```

::: warning 非公共的调度与追踪函数
`runEffect`、`RenderEffect`、`queueJob`、`queuePreFlushCb`、`queuePostFlushCb`、`pauseTracking`、`resetTracking`、`enableTracking`、`onEffectCleanup` 等函数由 `@actview/reactivity` 包根导出，供 ActView 运行时内部共享；它们不在 `actview` 聚合入口中，不属于公共 API。请使用本页的 `effectScope`、`effect`、`nextTick` 以及 `watch` / `watchEffect` 的公开选项控制行为。
:::

## 类型

以下类型均由 `actview` 导出：

| 类型 | 说明 |
| --- | --- |
| `EffectScope` | 管理一组 effect 生命周期的类。 |
| `ReactiveEffect<T>` | 底层 effect 类。 |
| `ReactiveEffectRunner<T>` | `effect()` 的返回值：可调用函数，带 `effect` 属性。 |
| `ReactiveEffectOptions` | `effect()` 的选项：`scheduler`、`onStop`、`allowRecurse` 与调试回调。 |
| `EffectScheduler` | `(...args: any[]) => any`。 |
| `DebuggerOptions` / `DebuggerEvent` | 追踪 / 触发调试的选项与事件。 |
| `OnCleanup` / `WatchCleanup` | watcher 清理函数注册器 `(fn: () => void) => void`。 |
| `WatchHandle` | watcher 返回句柄，提供 `pause` / `resume` / `stop` 并可调用停止。 |

## 下一步

- [API：响应式核心](./reactivity-core)：`ref`、`reactive`、`computed`、`watch` 与 `watchEffect`
- [API：组合式 API](./composition-api)：组件 `setup` 与生命周期钩子
- [API：类型参考](./utility-types)：`ComponentInstance`、`AppConfig` 等类型
- [指南：响应式原理](/guide/in-depth/reactivity-in-depth)：依赖收集、触发与调度机制
