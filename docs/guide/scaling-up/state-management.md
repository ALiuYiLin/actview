---
description: 在 ActView 中用 reactive 单例、组合式 store 与 Context 组织共享状态，不依赖额外状态管理包。
---

# 状态管理 {#state-management}

ActView 当前不提供官方的 `@actview/store` 包，状态管理直接建立在 `reactive`、`computed` 和 Context 之上。对于大多数应用，一个模块级的响应式 store 或一个组合式函数已经足够；需要按组件树隔离状态时，再使用 Context。

## 用模块级响应式对象共享状态

最直接的方式是在模块中创建一个响应式 store，并导出它：

```ts
// src/stores/counter.ts
import { computed, reactive } from 'actview'

export function createCounterStore() {
  const state = reactive({ count: 0 })
  const double = computed(() => state.count * 2)

  function increment() {
    state.count++
  }

  function reset() {
    state.count = 0
  }

  return { state, double, increment, reset }
}

// 模块级单例：所有 import 这个模块的组件共享同一份状态
export const counterStore = createCounterStore()
```

组件在 `setup` 或 render 中读取 store，读取会被自动追踪：

```tsx
// src/Counter.tsx
import { counterStore } from './stores/counter'

export function Counter() {
  return (
    <button onClick={() => counterStore.increment()}>
      计数：{counterStore.state.count}，双倍：{counterStore.double.value}
    </button>
  )
}
```

- `state` 是 `reactive` 对象，任意组件读取 `state.count` 都会订阅它的变化；
- `double` 是 `computed` ref，在 JSX 中不会被自动解包，需要写 `.value`；
- 修改 state 的方法可以放在 store 上，所有消费者共享同一个实例；
- 单例只在当前 JavaScript 模块实例内唯一。不同应用、不同测试或不同 SSR 请求复用同一个模块时，会共享这份状态。

`createCounterStore()` 返回的工厂可以用于创建互相隔离的 store 实例，例如每个测试、每个应用或每个服务端请求各创建一份。

## 用 Context 按组件树提供 store

当 store 的生命周期应该跟随某个组件子树（例如每个页面实例一份），可以把它放进 Context。先在组件树外创建 Context：

```tsx
// src/stores/counter-context.tsx
import { createContext } from 'actview'
import { createCounterStore } from './counter'

export type CounterStore = ReturnType<typeof createCounterStore>

export const CounterContext = createContext<CounterStore | null>(null)

export function CounterProvider(props: any) {
  const store = createCounterStore()

  return (
    <CounterContext.Provider value={store}>
      {props.children}
    </CounterContext.Provider>
  )
}
```

`CounterProvider` 每次挂载只执行一次 setup，因此它创建的 store 对当前 Provider 子树稳定。子组件通过 `useContext` 读取：

```tsx
// src/Counter.tsx
import { useContext } from 'actview'
import { CounterContext } from './stores/counter-context'

export function Counter() {
  const store = useContext(CounterContext)!

  return (
    <button onClick={() => store.increment()}>
      计数：{store.state.count}
    </button>
  )
}
```

把 Provider 放到需要隔离的子树外层：

```tsx
import { CounterProvider } from './stores/counter-context'
import { Counter } from './Counter'

export function App() {
  return (
    <CounterProvider>
      <Counter />
    </CounterProvider>
  )
}
```

Context 的语义是 **store-as-is**：

- Provider 只是把 `value` 原样存入上下文表，不会克隆对象、包装成 ref 或监听其变化；
- 消费方在 setup 或 render 中读取响应式对象的字段时，依赖照样会被追踪；
- 要让消费方响应变化，应传入 `reactive` 对象、`ref`，或包含这些响应式对象的稳定引用；不要每次渲染都传一个新的字面量快照；
- 没有 Provider 时，`useContext` 返回 `createContext` 时传入的默认值；
- 内层 Provider 会覆盖外层同名 Context，兄弟分支互不影响；
- Provider 只渲染 children 的 Fragment，不产生额外的 DOM 包裹元素。

同一套 Context 也可以用 `<CounterContext value={store}>` 的简写形式作为 Provider。

## app.setContext：应用级基础值

`app.setContext` 为整个应用设置 Context 的基础值，适合主题、配置或应用级单例：

```ts
import { createApp } from 'actview'
import { App } from './App'
import { CounterContext } from './stores/counter-context'
import { counterStore } from './stores/counter'

const app = createApp(App)

app.setContext(CounterContext, counterStore)
app.mount('#app')
```

根组件挂载时会从应用级 Context 表复制一份作为起始层，因此根组件及其所有后代都能通过 `useContext` 读到这个值。子树内的 Provider 可以继续就近覆盖它。

`setContext` 应在 `mount` 前调用。它原样保存传入的值，也不会把 Context 表变成响应式依赖；修改 `setContext` 本身不会让已挂载的消费者重新渲染。如果值需要动态变化，请传入 `reactive` 对象或 `ref`，并让消费方读取它的属性。

## `app.setContext` 与 Provider 的选择

| 场景 | 选择 |
| --- | --- |
| 主题、配置、全局单例等应用级基础值 | `app.setContext` |
| 只对某个子树生效，或需要局部覆盖 | Provider |
| 每个页面、每个测试或每个 SSR 请求各自一份状态 | 在 Provider 的 setup 中调用工厂创建 store |
| 服务端渲染且必须出现在 HTML 中 | 使用 Provider 或 props，而不是只依赖 `app.setContext` |

原因之一是 `renderToString` / `renderToStringAsync` 接收的是 VNode，而不是 `App` 实例，不会自动把 `app.setContext` 写入的基础层带到服务端输出中。Context 的值要参与 SSR，应通过组件树中的 Provider 提供，或在服务端创建相同的 store 后作为 props 传入。

## SSR 与测试中的隔离

- 模块级 `counterStore` 会在同一个进程内被所有请求共享。服务端渲染用户相关数据时，应避免用模块单例保存请求状态，改为每个请求调用 `createCounterStore()` 并通过 Provider 传入。
- 测试之间同样会共享模块单例。可以在 `beforeEach` 中调用 store 的 `reset()`，或每次测试重新创建 store。
- 如果 store 订阅了外部事件或定时器，需要在合适的时机清理；组件内的订阅可以放到 `onScopeDispose` 或组件卸载钩子中。

## 下一步

- [Context](/guide/components/context)：`createContext`、Provider 与 `useContext` 的完整说明
- [响应式基础](/guide/essentials/reactivity)：`ref`、`reactive`、`computed` 与 `watch`
- [服务端渲染](/guide/scaling-up/ssr)：跨请求状态与 Context 的服务端行为
- [测试](/guide/scaling-up/testing)：测试中创建与重置 store
