---
description: Context：createContext、Provider、useContext、store-as-is 响应式值与就近覆盖。
---

# Context {#context}

Context 用于让祖先组件向任意深度的后代组件提供数据，而不必逐层传递 props。ActView 采用 React 风格的 API：`createContext(defaultValue)` 创建上下文，Provider 提供值，`useContext(Ctx)` 消费。

## 创建上下文

```tsx
import { createContext } from 'actview'

const LocaleCtx = createContext<'zh' | 'en'>('zh')
```

`defaultValue` 在没有对应 Provider 时生效。每个 Context 是一个独立对象，以对象身份作为键，因此不同的 Context 之间互不干扰。

## 提供值

`<Ctx.Provider value={...}>` 和 `<Ctx value={...}>` 两种写法等价，任选其一：

```tsx
function App() {
  return (
    <LocaleCtx.Provider value="en">
      <Toolbar />
    </LocaleCtx.Provider>
  )
}
```

```tsx
function App() {
  return (
    <LocaleCtx value="en">
      <Toolbar />
    </LocaleCtx>
  )
}
```

Provider 只接受 `value` 与 `children` 两个 props。`value` 为 `undefined` 时，Provider 使用 `createContext` 的 `defaultValue`。

## 消费

```tsx
import { useContext } from 'actview'

function Toolbar() {
  const locale = useContext(LocaleCtx)
  return <span>当前语言：{locale}</span>
}
```

`useContext` 在 setup 与 render 中都可以调用。在自动包装的组件里，`useContext` 可以写在函数体（setup）中；需要随状态更新的值，应确保读取响应式数据的动作发生在 render 或 `computed` 中。

## 响应式值：store-as-is

Provider **原样存储**传入的 `value`：不把它包装成 ref，不创建内部 state，也不 watch 同步。因此，要让消费方跟随变化，必须传入响应式的东西，并在树中保持引用稳定。常见的有三种通道。

### 传入 reactive 对象

```tsx
import { createContext, reactive, useContext } from 'actview'

const ThemeCtx = createContext<{ theme: string }>(
  reactive({ theme: 'light' }),
)

function Toolbar() {
  const theme = useContext(ThemeCtx)
  return <p>当前主题：{theme.theme}</p>
}

export function App() {
  const theme = reactive({ theme: 'light' })

  return (
    <div>
      <button
        onClick={() => {
          theme.theme = theme.theme === 'light' ? 'dark' : 'light'
        }}
      >
        切换主题
      </button>
      <ThemeCtx.Provider value={theme}>
        <Toolbar />
      </ThemeCtx.Provider>
    </div>
  )
}
```

`Toolbar` 渲染时读取 `theme.theme`，依赖被收集；修改同一个 reactive 对象的属性后，`Toolbar` 更新。

### 直接传入 ref 本体

```tsx
import { createContext, ref, useContext, type Ref } from 'actview'

const CountCtx = createContext<Ref<number>>(ref(0))

function Counter() {
  const count = useContext(CountCtx)
  return <span>{count.value}</span>
}

export function App() {
  const count = ref(0)

  return (
    <div>
      <button onClick={() => count.value++}>+1</button>
      <CountCtx.Provider value={count}>
        <Counter />
      </CountCtx.Provider>
    </div>
  )
}
```

JSX 不会自动解包 ref，所以 `value={count}` 传递的是 ref 本体，消费方读取 `.value` 即可建立依赖。

### 传入包含 ref 的对象容器

```tsx
import { createContext, ref, useContext, type Ref } from 'actview'

const CountBagCtx = createContext<{ count: Ref<number> } | undefined>(undefined)

function Counter() {
  const bag = useContext(CountBagCtx)!
  return <span>{bag.count.value}</span>
}

export function App() {
  const count = ref(0)

  return (
    <div>
      <button onClick={() => count.value++}>+1</button>
      <CountBagCtx.Provider value={{ count }}>
        <Counter />
      </CountBagCtx.Provider>
    </div>
  )
}
```

容器对象里的 ref 保持同一个引用，消费方读取 `bag.count.value` 时就能追踪变化。

::: warning Provider 只在 setup 时存入一次
Provider 的 setup 只执行一次，`value` 在首次挂载时被原样写入当前实例的 context 表。父组件之后重渲染时，即使传入新的 `value`（新的原始值、另一个 reactive 对象或另一个 ref），子树中的消费方仍读取**首次存入的值**。要更新，请保持传入的 reactive 对象 / ref 引用稳定并修改它；需要更换值来源时，让 Provider 重新挂载（例如通过条件渲染重新创建）。
:::

传入普通原始值（如 `value="en"`）时，它就是一个静态快照。把 `value` 写成 `state.theme` 这样的表达式时，Provider 在首次挂载时存入的是当时的字符串快照；之后 `state.theme` 变化不会传播到消费方。只有传入响应式对象、ref 本体或带 ref 的对象容器时，消费方才能感知后续变化。

## 就近覆盖与默认值

内层 Provider 会覆盖外层同名 Context 的值，只影响自己的子树；兄弟组件继续读取外层值：

```tsx
<LocaleCtx.Provider value="zh">
  <Toolbar />
  <LocaleCtx.Provider value="en">
    <Toolbar />
  </LocaleCtx.Provider>
</LocaleCtx.Provider>
```

每次 Provider 写入都会复制父级的 context 表再写入自己的键，因此不会污染父组件或兄弟分支。没有 Provider 时，`useContext` 返回 `createContext` 的 `defaultValue`。默认值同样遵循 store-as-is：需要默认可变时，传 `reactive(...)` 的产物或 ref。

## 应用级基础值：app.setContext

`app.setContext(Ctx, value)` 为整个应用树设置基础值，根组件及其后代都可以通过 `useContext` 读取：

```tsx
import { createApp, createContext } from 'actview'

const LocaleCtx = createContext('zh')

const app = createApp(App)
app.setContext(LocaleCtx, 'en')
app.mount('#app')
```

应在 `mount` 之前调用。局部 Provider 的值优先于应用级基础值；应用级值同样原样存储，需要变化时请传入 reactive 对象或 ref。

## 默认值与类型约束

`createContext` 有两个重载：

```ts
createContext<T extends object>(defaultValue: Reactive<T>): Context<T>
createContext<T>(defaultValue: T): Context<T>
```

- 对象默认值对应第一个重载，参数类型是 `Reactive<T>`；推荐传 `reactive(...)` 的产物，让默认值本身也是响应式的。
- 原始值、`undefined`，以及对象与 `undefined` 的联合类型使用通用重载。常见写法是 `createContext<{ theme: string } | undefined>(undefined)`，消费方按需判空或使用非空断言。
- 不管默认值是什么，Provider 的 `value` 都是原样存储；`createContext` 的类型约束只约束默认值，不会替你在运行时同步快照。

## 下一步

- [Props](/guide/components/props)：单一数据源与单向数据流
- [children 与 render props](/guide/components/children)：把渲染逻辑传给子组件
- [组件基础](/guide/components/component-basics)：setup 只执行一次的含义
- [响应式基础](/guide/essentials/reactivity)：`reactive` 与 `ref`
