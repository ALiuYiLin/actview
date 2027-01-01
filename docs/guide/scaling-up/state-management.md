---
description: 使用官方 @actview/store 管理共享状态：setup / options store、$patch、订阅、插件与 SSR 状态恢复。
---

# 状态管理 {#state-management}

ActView 官方状态管理包是 **`@actview/store`**。它的 API 参考 Pinia 4：用 `defineStore` 定义 store，支持 setup store 与 options store，并通过应用级 Context 将每个 `pinia` 实例绑定到对应的 App。

```bash
pnpm add @actview/store
```

对于只需要一两个响应式对象的简单场景，模块级 `reactive` 单例与 Context 仍然足够；需要多个 store、订阅、插件、测试隔离或 SSR 状态恢复时，使用 `@actview/store` 更合适。

## 快速开始

在入口创建 `pinia` 并安装到应用：

```ts
// src/main.tsx
import { createApp } from 'actview'
import { createPinia } from '@actview/store'
import { App } from './App'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
```

`app.use(pinia)` 会：

- 把 `pinia` 写入应用 Context，组件内 `useStore()` 优先使用它；
- 将其设为全局 active pinia，供组件外的 store 创建与 action 使用；
- 安装创建 `pinia` 时注册的插件。

## 定义 store

### setup store

setup store 与组合式函数写法一致：返回的 ref / reactive 是 state，computed 是 getter，函数是 action。

```ts
// src/stores/counter.ts
import { computed, ref } from 'actview'
import { defineStore } from '@actview/store'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const double = computed(() => count.value * 2)

  function increment() {
    count.value++
  }

  return { count, double, increment }
})
```

在组件中使用：

```tsx
import { useCounterStore } from './stores/counter'

export function Counter() {
  const store = useCounterStore()

  return (
    <button onClick={() => store.increment()}>
      计数：{store.count}，双倍：{store.double}
    </button>
  )
}
```

store 会被 ActView 的 `reactive` 包装，因此 **state ref 与 computed 在 store 上自动解包**：写 `store.count` / `store.double`，不需要 `.value`。在 store 的 setup 内部仍然使用 `count.value`。

### options store

```ts
import { defineStore } from '@actview/store'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] as string[],
    coupon: '',
  }),
  getters: {
    count(state) {
      return state.items.length
    },
    summary(): string {
      // getter 内也可以使用 this 访问其他 getter / state
      return `${this.count} 件商品${this.coupon ? `，优惠券 ${this.coupon}` : ''}`
    },
  },
  actions: {
    add(item: string) {
      this.items.push(item)
    },
  },
})
```

- `state` 必须返回新对象；
- getter 的第一个参数是 state，也可以通过 `this` 访问 store；
- action 中的 `this` 是 store 实例，可以直接修改 state、调用其他 action；
- setup store 与 options store 可以混用，但同一个 `pinia` 中 id 必须唯一。

## 创建与隔离

```ts
import { createPinia, setActivePinia } from '@actview/store'
import { useCounterStore } from './stores/counter'

const pinia = createPinia()
setActivePinia(pinia)

const counter = useCounterStore()        // 使用 active pinia
const another = useCounterStore(pinia)   // 显式指定 pinia
```

- 同一个 `pinia` 中，相同 id 的 store 是单例。
- 不同 `pinia` 拥有独立的 store 和 state，适合多 App、测试与 SSR 请求隔离。
- 组件内的 `useStore()` 优先读取应用 Context 中的 `pinia`；在组件外使用 `setActivePinia`，或向 `useStore(pinia)` 显式传入实例。
- 如果既没有安装 `pinia`、也没有 active pinia，ActView 会惰性创建一个默认 `pinia`，以兼容旧版 `@actview/store` 的 `useStore()` 用法。正式应用与 SSR 仍建议显式创建和安装。

## State

### `$state`

`store.$state` 是当前根状态对象。setup store 的 state ref 也会挂到它上面。

```ts
console.log(store.$state.count)

store.$state.count = 10
store.$state = {
  count: 5,
  items: [],
  coupon: '',
}
```

直接给 `$state` 赋一个新对象使用 `$patch` 语义：对顶层字段做合并，未出现的已有字段不会被删除。

### `$patch`

`$patch` 支持对象与同步函数两种形式：

```ts
store.$patch({ count: 1 })
store.$patch((state) => {
  state.count++
})
```

对象形式会递归合并普通对象，但会替换数组、Map、Set 等值。需要一次完成多步修改并只触发一次订阅时，使用函数形式。

### `$reset`

options store 支持 `$reset()`，会重新执行 `state()` 并写回：

```ts
store.$reset()
```

setup store **不会**自动生成 `$reset()`，调用会抛出明确错误。可以在 setup 中自行定义一个 reset action：

```ts
const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  function reset() {
    count.value = 0
  }
  return { count, reset }
})
```

## 解构 store

直接解构 store 会丢失响应式，应使用 `storeToRefs()`；它只提取 state 与 getter，不包含 action 和内置方法。

```tsx
import { storeToRefs } from '@actview/store'
import { useCounterStore } from './stores/counter'

export function Counter() {
  const store = useCounterStore()
  const { count, double } = storeToRefs(store)

  return (
    <button onClick={() => count.value++}>
      {count.value} / {double.value}
    </button>
  )
}
```

- state 字段返回可写的 `Ref`；
- getter 返回 `ComputedRef`；
- action 请留在 store 上调用，不要放进 `storeToRefs`。

## 订阅状态

`$subscribe` 监听整个 store state 的变化：

```ts
store.$subscribe(
  (mutation, state) => {
    console.log(mutation.type, state)
  },
  { flush: 'sync' },
)
```

`mutation.type` 可能是：

| 类型 | 触发方式 |
| --- | --- |
| `MutationType.direct` | `store.count++`、`store.$state.count++` 等直接修改 |
| `MutationType.patchObject` | `store.$patch({ ... })` |
| `MutationType.patchFunction` | `store.$patch(state => { ... })` |

`$patch` 无论修改多少字段，都会以一次独立的 mutation 通知订阅者，不会与内部 watcher 的 `direct` 回调重复触发。`$subscribe` 返回退订函数；在组件 / 作用域内注册时（未传 `detached: true`），所在 scope 停止时会自动退订。

## 监听 action

`$onAction` 在 action 开始前同步触发，并提供 `after` 与 `onError`：

```ts
const remove = store.$onAction(
  ({ name, args, store, after, onError }) => {
    console.log('before', name, args)

    after((result) => {
      console.log('after', name, result)
    })

    onError((error) => {
      console.log('error', name, error)
    })
  },
)
```

- 同步 action 的 `after` 在返回后立即执行；Promise action 会在 resolve 后以结果调用；
- 抛错或 reject 时调用 `onError`，错误仍会继续向外传播；
- 同样返回退订函数，组件内注册会自动随 scope 清理；
- setup store 返回的函数会自动包装；通过 `action()` helper 包装的间接函数同样可以被监听。

```ts
const useCounterStore = defineStore('counter', ({ action }) => {
  const count = ref(0)
  const increment = action(() => {
    count.value++
  }, 'increment')

  return { count, increment }
})
```

## 插件

```ts
import { ref } from 'actview'
import { createPinia } from '@actview/store'

const pinia = createPinia()

pinia.use(({ store, options, pinia, app }) => {
  const lastAction = ref('')

  store.$onAction(({ name }) => {
    lastAction.value = name
  })

  return {
    lastAction,
    actionNames: Object.keys(options.actions),
  }
})
```

- 插件在 store **创建时**执行，返回的对象会合并进 store；返回的 ref / computed 会被 store 解包。
- 插件拿到的 `options.actions` 是 action 表；`app` 为安装该 pinia 的 App（未安装时为 `null`）。
- 在 `pinia.use()` 之后创建的 store 才会获得插件；已创建的 store 不会被追加扩展。
- 插件运行在 store 的 effect scope 内，随 `$dispose()` / `disposePinia()` 一起清理。
- 可以通过声明合并扩展 `PiniaCustomProperties` / `PiniaCustomStateProperties` 的类型，让插件属性获得类型提示。

## 清理与销毁

```ts
store.$dispose()
```

`$dispose()` 会停止该 store 的 effect scope、清空订阅并从 `pinia._s` 中移除；根 state 默认保留，因此再次 `useStore()` 时会恢复上次的状态。需要彻底清空时：

```ts
import { disposePinia } from '@actview/store'

disposePinia(pinia)
```

销毁后不能再在该 `pinia` 上创建 store；重新 `createPinia()` 即可开始一套新的 store。

## SSR 与状态恢复

`renderToString` / `renderToStringAsync` 接收 VNode 而不是 App，因此服务端不会自动带入 `app.use(pinia)`。推荐用 `piniaContext` Provider 为整棵 VNode 树指定 `pinia`：

```tsx
// server
import { renderToStringAsync } from 'actview'
import { createPinia, piniaContext } from '@actview/store'
import { App } from './App'

export async function render(url: string) {
  const pinia = createPinia()

  // 如需预置初始状态，在首次 useStore 前写入
  pinia.state.value.counter = { count: 10 }

  const html = await renderToStringAsync(
    <piniaContext.Provider value={pinia}>
      <App />
    </piniaContext.Provider>,
  )

  return { html, state: JSON.stringify(pinia.state.value) }
}
```

客户端在 `app.use(pinia)` / 首次 `useStore()` 前恢复服务端状态：

```ts
const pinia = createPinia()

if (window.__PINIA_STATE__) {
  pinia.state.value = window.__PINIA_STATE__
}

app.use(pinia)
```

- options store 会读取已存在的 `pinia.state` 作为初始状态；setup store 则按字段把初始值恢复到对应的 ref / reactive state。
- 如果 setup store 的某个状态字段没有出现在初始 state 中，该字段会被恢复为 `undefined`。请保证序列化状态与 store 的 state 形状一致。
- ref / reactive 的 SSR 状态序列化、反序列化是手动的；组件内只存在于客户端的状态（如 DOM 测量结果）可以用 `skipHydrate()` 跳过恢复。
- 若不想通过 Provider，也可以在服务端调用 `setActivePinia(pinia)` 后使用全局 active pinia。并发渲染多个请求时优先使用 Provider，避免请求之间共享 active pinia。
- `renderToString` 不等待异步 setup；store 中需要在服务端准备的数据应放在 `onServerPrefetch` 或渲染前的初始化逻辑中。

## 旧版 API 兼容

为兼容历史版本，`@actview/store` 还导出：

```ts
applyPlugin(plugin)
resetStore(id)
resetAllStores()
getActiveStoreIds()
getStore(id)
```

它们作用于当前 active pinia。`applyPlugin` 注册的回调会在之后创建的 store 上执行，参数为 `{ id, state }`，其中 `state` 就是 store 实例。新代码建议使用 `pinia.use()`、`$dispose()` 与显式 `pinia` 实例。

## 生态范围

`@actview/store` 当前不包含：

- Vue Options API 的 `mapState` / `mapActions` 等映射助手（ActView 没有 Options API）；
- DevTools 集成与 HMR `acceptHMRUpdate`；
- 自动持久化插件。

这些能力可以在应用层或第三方插件中基于 `pinia.use()`、`$subscribe()` 与 `$onAction()` 实现。

## 下一步

- [API：状态管理](/api/store)：所有导出、store 方法与类型
- [路由](/guide/scaling-up/routing)：`@actview/router` 的导航、守卫与嵌套视图
- [服务端渲染](/guide/scaling-up/ssr)：Context Provider 与请求隔离
- [Context](/guide/components/context)：`createContext` / `useContext` 的基础语义
