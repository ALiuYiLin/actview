---
description: 使用 ref、reactive、computed、watch、watchEffect 与 nextTick 管理响应式状态。
---

# 响应式基础 {#reactivity}

ActView 的响应式系统基于 **Proxy 代理 + 依赖收集（track/trigger）**：读取响应式数据时记录依赖，修改数据时触发依赖。组件 render、`computed` 和 `watch` 都会自动参与这套依赖追踪。

## 声明响应式状态

### `ref`：基础类型与任意值

`ref()` 包装任意值（数字、字符串、布尔、对象……），通过 `.value` 读写：

```tsx
import { ref } from 'actview'

const count = ref(0)

count.value++ // 写入
console.log(count.value) // 1
```

传入对象时，`ref` 会把对象转换成深度响应式的 `reactive` 代理（`shallowRef` 除外）。在 JSX、事件回调和组合式函数中读取 `ref` 时，必须显式写 `.value`：

```tsx
import { ref } from 'actview'

export function Counter() {
  const count = ref(0)

  return <button onClick={() => count.value++}>点击了 {count.value} 次</button>
}
```

::: tip ref 不会在 JSX 中自动解包
组件 props 和 children 同样不会解包 ref。传 `<Child n={count} />` 时，子组件收到的是 ref 本体，需要读取 `props.n.value`；传 `<Child n={count.value} />` 时，子组件收到的是父组件当前渲染时的值。两种方式都保持响应式，详见 [Props](/guide/components/props)。
:::

### `reactive`：对象与数组

```tsx
import { reactive } from 'actview'

const state = reactive({
  count: 0,
  todos: [{ id: 1, text: '学习 ActView' }],
})

state.count++ // 触发更新
state.todos.push({ id: 2, text: '写文档' }) // 数组变更同样触发更新
```

`reactive()` 返回深度代理：嵌套对象和数组在访问时也会被代理。它只用于对象、数组、Map、Set 等对象类型；数字、字符串等基础类型请使用 `ref`。

::: tip 数组变更方法可用
`push` / `pop` / `shift` / `unshift` / `splice` / `sort` / `reverse` 已经过插桩处理（执行期间暂停依赖收集，结束后正确触发依赖），可以直接调用。
:::

### `shallowReactive` / `readonly` / `markRaw`

```tsx
import { shallowReactive, readonly, markRaw } from 'actview'

// 只代理第一层：顶层属性变化会触发更新，nested.n 的变化不会
const shallow = shallowReactive({ nested: { n: 1 } })

// 深度只读代理：写入会被拦截，开发环境下给出警告
const frozen = readonly({ count: 0 })

// 标记为原始值：reactive / readonly 遇到它时跳过代理
const raw = markRaw({ secret: 'no-proxy' })
```

### 组件 props 的响应式语义

客户端组件的 `props` 是 **`shallowReactive` 代理**，只代理顶层属性。父组件更新某个 prop 时，会写入该代理并触发子组件中读取它的 render、`computed` 和 `watch`，子组件因此重新执行 render（setup 不会重跑）。props 顶层属性里的 ref 仍然不会自动解包，读取时需要写 `props.x.value`。

::: details ref 在响应式对象中的解包规则

| 场景 | 是否自动解包 |
| --- | --- |
| JSX 的 props、children 与直接使用的 ref 变量 | 否，需要显式写 `.value` |
| `reactive(obj)` 对象属性中存放的 ref（顶层与嵌套） | 是 |
| `shallowReactive(obj)` 的属性 | 否 |
| `reactive` 数组的整数索引元素、Map / Set | 否 |

写入 `reactive` 对象的属性时，如果旧值是 ref、新值不是 ref，会写回旧 ref 的 `.value`（Vue 语义）。`proxyRefs(obj)` 也会对顶层 ref 自动解包。

:::

## 计算属性与侦听器

`computed` 惰性求值并缓存结果，只有依赖变化时才重新计算。完整用法见 [计算属性](/guide/essentials/computed)。

```tsx
import { ref, computed } from 'actview'

const price = ref(10)
const quantity = ref(2)

const total = computed(() => price.value * quantity.value)
console.log(total.value) // 20
```

`watch` 侦听一个或多个数据源，在变化时执行回调：

```tsx
import { reactive, ref, watch } from 'actview'

const count = ref(0)
const state = reactive({ name: 'ActView' })

const stop = watch(count, (value, oldValue) => {
  console.log(`count: ${oldValue} → ${value}`)
})

count.value++
stop() // 停止侦听

// 同时侦听多个来源
const stopAll = watch(
  [count, () => state.name],
  ([nextCount, nextName]) => {
    console.log(nextCount, nextName)
  }
)
```

`watch` 的数据源可以是 `ref`、`computed`、getter 函数、`reactive` 对象，或它们组成的数组。侦听 `reactive` 对象时默认深度遍历。

### 侦听句柄

`watch` 和 `watchEffect` 都返回 `WatchHandle`。它本身是可调用的停止函数，同时带有 `.pause()`、`.resume()`、`.stop()` 方法：

```tsx
const handle = watch(count, (value) => console.log(value))

handle.pause() // 暂停触发，期间的依赖变化在恢复后继续处理
handle.resume() // 恢复触发
handle.stop() // 停止侦听
```

也可以直接把句柄当停止函数调用：`handle()` 等价于 `handle.stop()`。

### `watch` 选项

```tsx
watch(count, (value) => console.log(value), { flush: 'post' })
watch(state, () => console.log('state 变了'), { deep: true })
watch(count, (value) => console.log('只触发一次：', value), { once: true })
```

- `flush`：默认 `'pre'`；也可以使用 `'post'` 或 `'sync'`。
- `immediate`：为 `true` 时立即执行一次回调。
- `deep`：为 `true` 时深度遍历；也可以传入数字限制遍历深度。
- `once`：触发一次后自动停止。

三种 `flush` 的时机如下：

| `flush` | 执行时机 |
| --- | --- |
| `'pre'`（默认） | 组件重新渲染前，与组件更新处在同一异步刷新批次中 |
| `'post'` | DOM 提交之后 |
| `'sync'` | 依赖变化时同步执行，不等待微任务 |

`watch` 的回调默认不会在创建时执行；设置 `immediate: true` 后会立即同步执行首次回调。`watchEffect` 则会立即同步执行一次，并自动收集其中读取到的所有响应式依赖：

```tsx
import { ref, watchEffect } from 'actview'

const count = ref(0)

watchEffect(() => {
  console.log('count 现在是', count.value) // 立即输出一次
})

count.value++ // 依赖变化后再次执行
```

### 清理副作用

侦听回调的第三个参数是 `onCleanup`，用于在下一次回调执行前或停止侦听时清理上一次的副作用：

```tsx
import { ref, watch } from 'actview'

const keyword = ref('')

watch(keyword, async (value, _oldValue, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`, {
    signal: controller.signal,
  })
  console.log(await response.json())
})
```

也可以在侦听回调中调用 `onWatcherCleanup(fn)` 注册清理函数。

::: tip 组件内的侦听器会自动清理
在组件 setup 执行期间创建的 `watch`、`watchEffect` 和 `effect` 会注册到组件的 `EffectScope`，组件卸载时自动停止，无需手动调用 `stop()`。在 `effectScope()` 中创建的侦听器同样由该 scope 管理。组件外创建的侦听器需要自行保存并清理句柄。
:::

## 等待 DOM 更新：`nextTick`

组件更新会被合并到微任务队列中批量刷新。需要等本轮更新完成后再读取或操作 DOM 时，使用 `nextTick`：

```tsx
import { ref, nextTick } from 'actview'

const count = ref(0)

async function increment() {
  count.value++
  await nextTick() // 等待本轮组件渲染与 DOM 更新完成
  console.log('DOM 已更新')
}
```

同一次事件回调中对多个状态的修改会合并到一轮刷新。`nextTick()` 返回当前刷新结束后的 Promise；也可以传入回调：`nextTick(() => { /* ... */ })`。

## 把对象属性转为 ref：`toRef` / `toRefs`

```tsx
import { reactive, toRef, toRefs } from 'actview'

const state = reactive({ count: 0, name: 'actview' })

// 单个属性 → ref，读写委托给源对象
const countRef = toRef(state, 'count')
countRef.value++ // 等价于 state.count++

// 全部属性 → refs
const { count, name } = toRefs(state)
```

还可以使用 `unref(value)` 或 `toValue(value)` 在“可能是 ref、getter 或普通值”的场景中取值。

## 下一步

- [计算属性](/guide/essentials/computed)：惰性求值、缓存与可写 computed
- [生命周期](/guide/essentials/lifecycle)：挂载、更新、卸载钩子
- [响应式原理](/guide/in-depth/reactivity-in-depth)：`track` / `trigger` / `EffectScope` 的实现
