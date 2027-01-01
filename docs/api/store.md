---
description: "@actview/store API：createPinia、defineStore、store 方法、插件、订阅与类型。"
---

# 状态管理 {#store}

`@actview/store` 是 ActView 的官方状态管理包，API 参考 Pinia 4，并通过 ActView Context 注入 `pinia`。

```ts
import {
  createPinia,
  defineStore,
  storeToRefs,
  getActivePinia,
  setActivePinia,
  disposePinia,
} from '@actview/store'
```

## createPinia()

```ts
function createPinia(): Pinia
```

创建一个独立的 store 容器。

```ts
const pinia = createPinia()
app.use(pinia)
```

`createPinia()` 本身不会把新实例设为 active，也不会安装到任何 App；`app.use(pinia)` 或 `setActivePinia(pinia)` 才会完成绑定。

## Pinia

```ts
interface Pinia {
  install(app: App): void
  state: Ref<Record<string, StateTree>>
  use(plugin: PiniaPlugin): Pinia
  _p: PiniaPlugin[]       // 已安装插件（内部字段）
  _a: App | null          // 关联 App（内部字段）
  _e: EffectScope         // 根作用域（内部字段）
  _s: Map<string, StoreGeneric> // store 注册表（内部字段）
}
```

| 成员 | 说明 |
| --- | --- |
| `install(app)` | `app.use(pinia)` 调用的安装函数：写入应用 Context、设为 active pinia、安装待生效插件 |
| `state` | 所有 store 的根状态 ref，`state.value[storeId]` 是各 store 的 state |
| `use(plugin)` | 注册 store 插件；返回 `pinia` |
| `_s` / `_a` / `_e` / `_p` | 内部注册表、App、根作用域与插件列表；除调试 / 集成外不要依赖 |

## defineStore()

### setup store

```ts
function defineStore<Id extends string, SS>(
  id: Id,
  storeSetup: (helpers: SetupStoreHelpers) => SS,
  options?: DefineSetupStoreOptions,
): SetupStoreDefinition<Id, SS>

interface SetupStoreHelpers {
  action: <Fn extends (...args: any[]) => any>(fn: Fn, name?: string) => Fn
}
```

```ts
const useCounter = defineStore('counter', () => {
  const count = ref(0)
  const double = computed(() => count.value * 2)

  function increment() {
    count.value++
  }

  return { count, double, increment }
})
```

setup 返回对象时：

- `ref`（非 computed）与 `reactive` 对象成为 state；
- `computed` 成为 getter；
- 函数成为 action，自动包装以支持 `$onAction`；
- 其他普通值会保留在 store 上，但不进入 `$state`。

`action()` helper 用于包装 setup 内部间接创建的 action：

```ts
const useCounter = defineStore('counter', ({ action }) => {
  const count = ref(0)
  const increment = action(() => {
    count.value++
  }, 'increment')
  return { count, increment }
})
```

### options store

```ts
function defineStore<Id extends string, S, G, A>(
  id: Id,
  options: Omit<DefineStoreOptions<Id, S, G, A>, 'id'>,
): StoreDefinition<Id, S, G, A>

interface DefineStoreOptions {
  state?: () => S
  getters?: G
  actions?: A
  hydrate?(storeState, initialState): void
}
```

```ts
const useCart = defineStore('cart', {
  state: () => ({ items: [] as string[], coupon: '' }),
  getters: {
    count(state) {
      return state.items.length
    },
    summary(): string {
      return `${this.count} 件商品`
    },
  },
  actions: {
    add(item: string) {
      this.items.push(item)
    },
    async checkout() {
      // 异步 action 的返回 Promise 会被 $onAction 跟踪
    },
  },
})
```

`hydrate(storeState, initialState)` 只在 options store 已有初始 state（例如 SSR / 持久化恢复）时调用，适合处理 customRef 等无法直接复制的字段。

### useStore 函数

`defineStore()` 返回一个可调用函数：

```ts
const store = useCounter()          // active pinia / 应用 Context
const store = useCounter(pinia)     // 显式 pinia
useCounter.$id                      // 'counter'
```

- 组件 setup 中，优先使用应用 Context 中的 `pinia`；组件外使用 active pinia。
- 若既没有 Context 也没有 active pinia，ActView 会惰性创建一个默认 `pinia`（旧版兼容），并将它设为 active。
- 在已销毁的 `pinia` 上创建 store 会抛错。
- 同一个 `pinia` 中相同 id 只创建一次；`$dispose()` 后再次调用会重新创建。

## Store 实例

```ts
interface Store {
  $id: string
  $state: UnwrapRef<S>
  $patch(partial): void
  $patch(state => void): void
  $reset(): void
  $subscribe(callback, options?): () => void
  $onAction(callback, detached?): () => void
  $dispose(): void
}
```

store 会被 `reactive` 包装，state ref 与 getter computed 在 store 上自动解包。setup 内仍然通过 `ref.value` 读写。

### `$id`

store 的 id。

### `$state`

当前根状态对象。读取 `store.$state.count` 可以追踪变化；给 `$state` 赋值等价于：

```ts
store.$patch((state) => Object.assign(state, nextState))
```

也就是顶层字段合并，未包含的已有字段保留。

### `$patch`

```ts
store.$patch({ count: 1 })
store.$patch((state) => {
  state.count++
})
```

- 对象形式递归合并普通对象，数组 / Map / Set 等作为整体替换；
- 函数形式传入根 state，必须同步执行；
- 每次 `$patch` 作为一个独立 mutation 通知 `$subscribe`；对象形式的 `mutation.payload` 是传入对象。

### `$reset()`

仅 options store 可用；重新执行 `state()` 并用 `$patch` 写回。setup store 调用会抛出：

```text
Store "id" is built using the setup syntax and does not implement $reset().
```

setup store 可以在 setup 中自行定义 reset action。

### `$subscribe`

```ts
type SubscriptionCallback<S> = (
  mutation: SubscriptionCallbackMutation<S>,
  state: UnwrapRef<S>,
) => void

store.$subscribe(callback, {
  deep: true,
  flush: 'pre' | 'post' | 'sync',
  detached: false,
})
```

| mutation.type | 触发 |
| --- | --- |
| `MutationType.direct` | 直接修改 state |
| `MutationType.patchObject` | `$patch(object)` |
| `MutationType.patchFunction` | `$patch(fn)` |

- 第二参数是 ActView `WatchOptions` 加 `detached`；`flush` 同时影响默认 watcher，但 `$patch` 总是只触发一次对应 mutation。
- 返回退订函数。
- 连续对同一个 callback 注册会返回 noop，不会增加第二个订阅。
- 在组件 / 当前 effect scope 内注册时，除非 `detached: true`，scope 停止会自动退订。

### `$onAction`

```ts
store.$onAction(({ name, args, store, after, onError }) => {
  after((result) => {})
  onError((error) => {})
})
```

- 在 action 执行前同步调用；
- 同步 action 的 `after` 在返回后调用；Promise action 的 `after` 在 resolve 后以结果调用；
- action 同步抛错或 reject 时调用 `onError`，错误继续向外传播；
- 返回退订函数；组件 / scope 内注册会自动清理；
- 第二个参数 `detached: true` 可关闭自动清理。

### `$dispose()`

停止 store 的 effect scope、清空订阅、从 `pinia._s` 中移除。根 state 不删除，因此再次创建同 id store 时会恢复上次状态。需要彻底销毁整个容器时调用 `disposePinia(pinia)`。

## storeToRefs()

```ts
function storeToRefs<SS extends StoreGeneric>(
  store: SS,
): StoreToRefs<SS>
```

从 store 提取 state / getter 的 refs，忽略 action 与内置方法：

```ts
const { count, double } = storeToRefs(store)
count.value++
double.value // getter 是 ComputedRef
```

- state 字段为 `ToRef`（可写）；
- getter 字段为 `ComputedRef`；
- 插件添加到 store 的 ref / reactive 属性也会被提取。

## 插件

```ts
type PiniaPlugin = (context: {
  pinia: Pinia
  app: App | null
  store: StoreGeneric
  options: DefineStoreOptionsInPlugin
}) => Partial<PiniaCustomProperties & PiniaCustomStateProperties> | void
```

```ts
const pinia = createPinia()

pinia.use(({ store, options, app }) => {
  const lastAction = ref('')
  store.$onAction(({ name }) => {
    lastAction.value = name
  })
  return { lastAction, actionNames: Object.keys(options.actions) }
})
```

- 插件返回值会合并进 store；
- 插件在 store 创建时调用，之后的 store 才会获得新注册的插件；
- 插件在 store 的 effect scope 中执行；
- `options.actions` 对 options store 是定义时的 actions 表，对 setup store 是提取出的 action 表；
- 未调用 `app.use(pinia)` 时 `app` 为 `null`；ActView 允许 `pinia.use()` 在安装前注册的插件应用到提前创建的 store。

## 生命周期与辅助函数

| 函数 | 说明 |
| --- | --- |
| `getActivePinia(): Pinia \| undefined` | 当前 active pinia |
| `setActivePinia(pinia \| undefined)` | 设置 / 清除 active pinia，返回传入值 |
| `disposePinia(pinia)` | 停止根作用域、清空 store / state / 插件，并将 `_a` 置空 |
| `skipHydrate(obj)` | 标记对象跳过 setup store 的 SSR 状态恢复 |
| `shouldHydrate(obj)` | 判断对象是否会参与恢复 |
| `piniaContext` / `piniaSymbol` | 应用级 pinia 的 Context 键；SSR 可用 `piniaContext.Provider` 指定实例 |

`disposePinia()` 后不能在该实例上创建 store，但全局 `activePinia` 指针不会自动清除；需要时调用 `setActivePinia(undefined)`。

## 旧版兼容导出

| 导出 | 说明 |
| --- | --- |
| `applyPlugin(plugin)` | 注册全局回调；之后创建的 store 会收到 `{ id, state }`，`state` 是 store 实例 |
| `resetStore(id)` | 销毁 active pinia 中指定 store 并删除根 state，下次创建重新 setup |
| `resetAllStores()` | 重置 active pinia 中的全部 store |
| `getActiveStoreIds()` | active pinia 中已创建的 store id 列表 |
| `getStore(id)` | 返回 `{ id, state: store }` 或 `undefined` |

这些接口只用于从旧版 `@actview/store` 迁移。新代码使用显式 `pinia`、`pinia.use()`、`$dispose()` 与 `storeToRefs()`。注意新版 store 会解包 setup store 的 computed，因此旧代码中的 `store.double.value` 需要改为 `store.double`；需要保留 ref 语义时使用 `storeToRefs()`。

## 类型

常用导出类型：

- `Pinia`、`PiniaPlugin`、`PiniaPluginContext`
- `StoreDefinition`、`SetupStoreDefinition`、`Store`、`StoreGeneric`
- `DefineStoreOptions`、`DefineSetupStoreOptions`、`SetupStoreHelpers`
- `StateTree`、`StoreState`、`StoreGetters`、`StoreActions`
- `StoreToRefs`
- `SubscriptionCallback`、`SubscriptionCallbackMutation`、`MutationType`
- `StoreOnActionListener`、`StoreOnActionListenerContext`

可通过声明合并扩展 `PiniaCustomProperties` 与 `PiniaCustomStateProperties`。

## 当前范围

不包含 Options API 的 `mapState` / `mapActions` / `mapGetters` / `mapStores`、DevTools 集成与 HMR `acceptHMRUpdate`；安装 setup store 的 `$reset()` 不会自动生成。
