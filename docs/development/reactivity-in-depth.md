---
env: dev
description: 响应式原理：Dep/Link/Subscriber、ReactiveEffect、computed、watch、调度批处理与 EffectScope。
---

# 响应式原理 {#reactivity-in-depth}

ActView 的响应式内核移植自 Vue 3.5 的 `@vue/reactivity`，在这套内核之上保留了 ActView 自己的组件调度、渲染 effect 和 `watch` 的 `flush` 适配层。它回答两个问题：**谁在读数据？数据变了叫谁？**

阅读本页前，建议先熟悉 [响应式基础](/guide/essentials/reactivity) 中的 `ref`、`reactive`、`computed` 与 `watch` 用法。

## 依赖图：Dep、Link 与 Subscriber

当前内核使用 Vue 3.5 的依赖图模型，而不是简单地把 effect 存进 `Set`：

```text
targetMap: WeakMap<object, Map<key, Dep>>

Dep ── Link* ── Subscriber
Subscriber.deps ── Link* ── Dep
```

- `targetMap` 记录“原始对象 → 属性键 → `Dep`”。
- `Dep` 保存订阅它的 `Subscriber` 链表以及自己的 `version`。
- `Subscriber` 既可以是 `ReactiveEffect`，也可以是 `ComputedRefImpl`；它保存自己依赖的 `Dep` 链表。
- 每个 `Link` 连接一个 `Dep` 和一个 `Subscriber`，同时挂在两边的双向链表里。这样依赖数量变化时不需要重建整个依赖集合，也便于精确清理过期依赖。

`track(target, type, key)` 在 `activeSub` 存在且当前允许收集时，取出（或创建）`targetMap[target][key]` 对应的 `Dep`，把当前订阅者登记进去。`trigger(target, type, key, ...)` 找到相关 `Dep` 后：

- 递增 `Dep.version` 与全局 `globalVersion`；
- 通知该 `Dep` 的订阅者；
- 对于对象新增 / 删除键、数组长度变化、数组整数索引写入、`Map` 的键集合迭代等操作，还会额外触发 `ITERATE_KEY`、`ARRAY_ITERATE_KEY` 或 `MAP_KEY_ITERATE_KEY` 等“迭代依赖”。

依赖通知通过 `batch` / `startBatch` / `endBatch` 收集，同一批内多个变更会合并处理。版本号让 effect 和 computed 有一个快速路径：如果全局版本没有变化，或者某个 computed 的依赖没有变脏，就可以跳过求值。

## ReactiveEffect

`ReactiveEffect` 是一个可停止、可调度的副作用：

```ts
const runner = effect(() => {
  console.log(state.count)
})

stop(runner)
```

主要状态由 `EffectFlags` 表达，包括 `ACTIVE`、`RUNNING`、`TRACKING`、`NOTIFIED`、`DIRTY`、`ALLOW_RECURSE`、`PAUSED`、`EVALUATED`。一次 `run()` 的过程是：

1. 如果 effect 仍处于活跃状态，执行上一次的清理回调；
2. 把所有依赖 link 的 `version` 置为 `-1`，准备重新收集；
3. 把 `activeSub` 设为当前 effect，执行函数体；
4. 结束时清理本次运行中没有被再次访问的依赖。

`stop()` 会移除该 effect 的所有依赖、执行清理回调并清除 `ACTIVE`；停止后的 effect 不再响应任何触发。`pause()` / `resume()` 用于临时停止响应，恢复时如果暂停期间有变更且 effect 已经脏了，会补触发一次。

当 effect 配置了 `scheduler` 时，`trigger` 不会直接同步执行 `run()`，而是调用调度器。如果 effect 没有配置调度器，则调用 `runIfDirty()`，只有依赖确实变脏时才重新执行。

## Proxy 层：读取即收集，写入即触发

`reactive(obj)` 使用 Proxy 拦截对象访问：

- `get`：对属性执行 `track`；访问嵌套对象时按需递归代理（深度响应式）。
- `set`：值变化时触发对应属性的依赖；新增键还会触发迭代依赖。
- `deleteProperty`、`has`、`ownKeys` 等操作也会收集 / 触发相应的依赖，因此 `in`、`for...in`、`Object.keys` 可以响应增删键。
- 数组的 `push` / `pop` / `shift` / `unshift` / `splice` / `sort` / `reverse` 等方法被插桩，执行期间暂停跟踪，避免方法内部读取污染当前依赖；数组长度和整数索引的变化会被正确触发。
- `Map` / `Set` / `WeakMap` / `WeakSet` 使用专用 handler，按 key 精确触发，并处理集合迭代依赖。

`shallowReactive` / `shallowReadonly` 只代理第一层，不递归代理嵌套值；`readonly` / `shallowReadonly` 会拒绝写入。

### ref 的解包规则

`ref` 的 `.value` 是访问入口。不同容器对 ref 的处理并不相同：

| 场景 | 自动解包 ref | 写入行为 |
| --- | --- | --- |
| `reactive(obj)` 深层 | 是，嵌套对象递归代理 | 旧值为 ref、新值不是 ref 时写回 `oldValue.value` |
| `shallowReactive(obj)` | 否 | 直接替换属性值 |
| `readonly(obj)` 深层 | 是，并对结果继续包装只读 | 只读，拒绝写入 |
| `shallowReadonly(obj)` | 否 | 只读，拒绝写入 |
| reactive 数组的整数索引 | 否 | 替换元素，不写回 ref |
| Map / Set / WeakMap / WeakSet | 否 | 存原始值 |
| `proxyRefs(obj)` | 顶层属性是 ref 时解包 | 旧值为 ref、新值不是 ref 时写回 `oldValue.value` |

此外：

- `unref(x)` 在 `x` 是 ref 时返回 `x.value`，否则返回 `x`；`toValue(x)` 还会调用 getter 函数。
- `proxyRefs` 只解包顶层 ref，适合需要“对象属性自动解包且可写回”的场景。
- 自定义或只读场景可使用 `shallowRef`、`customRef`、`triggerRef`、`toRef`、`toRefs`、`toValue`。
- **JSX 与渲染函数不会自动解包 props / children 中的 ref**。`<Child n={count} />` 传入 ref 本体，子组件需要 `props.n.value` 或 `unref(props.n)`；`<Child n={count.value} />` 传入当前值，但父组件渲染期的读取仍会建立依赖。详见 [渲染函数与 JSX](./render-function)。

组件实例上的 props 是 `shallowReactive` 代理，因此遵循 shallow 语义：顶层 props 可以被追踪，但嵌套对象不会被自动递归代理。

## computed：惰性、缓存与脏标记

`computed` 是带缓存的订阅者（`ComputedRefImpl`），不是每次访问都重新执行 getter 的普通函数：

```ts
const count = ref(1)
const double = computed(() => count.value * 2)

double.value // 1 → 2，此时才求值
double.value // 再次读取，直接命中缓存
```

- **惰性**：创建 `computed` 时不调用 getter；首次读取 `.value` 才求值。
- **缓存**：已求值且依赖没有变脏时，再次读取直接返回缓存值。
- **脏标记**：依赖触发时，`computed.notify()` 设置 `DIRTY`，并通过自己的 `Dep` 把通知传给下游；它不会立刻重新执行 getter。
- **按需刷新**：读取 `.value` 时会追踪 `computed.dep`，然后调用 `refreshComputed`。如果已缓存且依赖未变脏，就直接返回；否则重新执行 getter。全局版本号相同的快速路径也会跳过不必要的求值。
- **值不变不传播**：除首次求值外，刷新时如果新值与旧值相同（`Object.is` 判断），不会递增 `computed.dep.version`，下游 effect 也就不会因为一个值未变的 computed 重新运行。
- **链式依赖**：computed 可以读取另一个 computed；依赖逐级置脏，读取时逐级刷新。
- **可写 computed**：`computed({ get, set })` 写入时调用 setter；只读 computed 被写入时在开发环境给出警告。getter 还能收到上一次的值。

```ts
const fullName = computed({
  get: () => firstName.value + lastName.value,
  set: (value) => {
    ;[firstName.value, lastName.value] = value.split(' ')
  },
})
```

## watch 与 watchEffect

### watch

`watch(source, cb, options?)` 支持 getter 函数、ref、reactive 对象或它们的数组作为数据源。回调参数是 `(newValue, oldValue, onCleanup)`。

```ts
const handle = watch(
  () => state.count,
  (count, oldCount) => {
    console.log(count, oldCount)
  },
  { flush: 'post' },
)
```

常用语义：

- `immediate: true`：创建时立即执行一次回调；首次执行是同步的，不受 `flush` 队列影响，此时 `oldValue` 为 `undefined`。
- `deep`：`true` 深遍历，数字表示遍历深度；以 reactive 对象为数据源时默认深度遍历，以 getter 为数据源时默认只追踪 getter 自身读取的属性。
- `once: true`：只触发一次。
- `onCleanup`（回调第三参）与 `onWatcherCleanup()`：在下一次回调前或停止时执行清理。`watch` 销毁 / 停止时也会执行已注册的清理，且重复停止是幂等的。
- `scheduler`：传入自定义调度器后优先使用它，ActView 的 `flush` 选项会被忽略。
- `onWarn`、`onTrack`、`onTrigger` 用于警告和调试。

`watch` 返回 **`WatchHandle`**。它本身是可调用的停止函数，同时提供显式方法：

```ts
handle() // 等价于 handle.stop()
handle.pause()
handle.resume()
handle.stop()
```

停止后，已经排入微任务队列但尚未执行的旧回调会被守卫跳过；停止时依赖会被清理，之后再修改数据也不会触发回调。

### watchEffect

`watchEffect(fn, options?)` 立即同步执行一次 `fn` 并收集依赖，之后依赖变化时重新执行。它同样返回 `WatchHandle`，也支持 `flush`、`pause` / `resume` / `stop` 以及 `onWatcherCleanup()`。

### ActView 的 flush 选项

ActView 在 Vue 的 watch 选项上增加了 `flush: 'pre' | 'post' | 'sync'`，默认 `pre`：

| flush | 执行时机 |
| --- | --- |
| `pre` | 当前轮组件更新 job 之前，进入 pre 队列 |
| `post` | 当前轮渲染 job 与提交之后，进入 post 队列 |
| `sync` | 依赖触发时同步立即执行 |

`watchEffect` 的首次执行总是同步的；只有后续触发才走 `flush`。显式传入 `scheduler` 时以 `scheduler` 为准。

## 调度与 nextTick

ActView 的调度器在响应式内核之上维护几个队列：

- **job 队列**：组件渲染 effect，按 effect id 升序执行，因此父组件先于子组件更新；重复入队会去重。
- **pre 队列**：`flush: 'pre'` 的 watch 回调，在组件 job 之前执行。
- **post 队列**：`flush: 'post'` 的 watch 回调，以及 `mounted` / `updated` / `unmounted` 等生命周期钩子，在渲染提交后执行。

队列由 `Promise.resolve().then(flushJobs)` 在微任务中刷新。同一轮对多个响应式值的修改会合并成一次刷新；单个回调抛错会被调度器捕获并上报，不会中断同轮其他任务，也不会让 `nextTick()` 拒绝。

`nextTick(cb?)` 返回本轮 flush 结束后的 Promise；传入回调时，回调在 Promise 完成后执行。它不会主动创建新的响应式批次，而是等待当前已经排队的 flush：

```ts
import { nextTick, ref } from 'actview'

const count = ref(0)
count.value++
await nextTick()
// 组件已重新渲染，post 队列中的钩子也已执行
```

注意：同步 `watch`（`flush: 'sync'`）回调会在 `trigger` 时同步执行，不属于 `nextTick` 等待的批次。

## EffectScope

`EffectScope` 把一组 effect 和清理函数放在一起管理：

```ts
import { effectScope, onScopeDispose } from '@actview/reactivity'

const scope = effectScope()
scope.run(() => {
  // 这里创建的 watch / watchEffect / effect 会注册到 scope
  onScopeDispose(() => {
    console.log('scope stopped')
  })
})

scope.stop() // 一次性停止所有 effect，并执行清理
```

`scope.stop()` 会停止所有已收集的 effect、执行 `onScopeDispose` 注册的回调，并递归停止子作用域；再次调用 `stop()` 是幂等的。scope 还支持 `pause()` / `resume()`，默认的 `detached` 为 `false`，会挂到当前活动 scope 下；`new EffectScope(true)` / `effectScope(true)` 创建脱离父级的作用域。

组件实例自带一个 detached 组件 scope。`setup` 和生命周期钩子执行期间，运行时会把该组件的 scope 切换为当前活动 scope。setup 中创建的 `watch` 与 `computed` 都属于组件 scope 的生命周期管理范围：

- `watch` / `watchEffect` 与 `effect` 会被 scope 直接收集；runtime-core 创建的渲染 effect 也通过 `scope.run` 注册；
- 卸载组件时调用 `scope.stop()`，这些 effect 一并停止；
- `computed` 是惰性 Subscriber，其缓存与重算由仍活跃的订阅者驱动；组件卸载后渲染 effect 已停止，computed 不再被读取和重算，生命周期表现与组件一致；
- `onScopeDispose` 可用于注册组件销毁时的清理。

组件外创建的 watch / computed 不绑定组件 scope，需要自行管理生命周期。

## 下一步

- [渲染机制](./rendering-mechanism)：组件 effect 如何驱动 render 与 patch
- [渲染函数与 JSX](./render-function)：JSX 中的 ref、props 与 VNode
- [响应式基础](/guide/essentials/reactivity)：`ref` / `reactive` / `computed` / `watch` 用法
- [组件 Props](/guide/components/props)：组件 props 的响应式与使用方式
