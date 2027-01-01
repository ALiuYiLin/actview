---
description: 组合式 API：defineComponent、setup、生命周期、useProps、useId、getCurrentInstance 与 Context。
---

# 组合式 API {#composition-api}

组合式 API 围绕组件的两个阶段组织：`setup` 在组件实例创建时执行一次，负责创建状态、注册生命周期钩子和侦听器；`setup` 返回的渲染函数在依赖变化时反复执行，负责读取数据并产出 VNode。

```ts
import {
  defineComponent,
  getCurrentInstance,
  onBeforeMount,
  onMounted,
  ref,
  useId,
  useProp,
  useProps,
} from 'actview'
```

## defineComponent()

手动定义组件有对象和函数两种形态。两者运行时都会生成 `{ __setup, name? }` 组件对象；返回类型是 `@actview/jsx` 的 `Component`。

```ts
import type { Component } from '@actview/jsx'
import type { ComponentOptions } from 'actview'

// 对象形态
function defineComponent<Props = Record<string, any>>(
  options: ComponentOptions<Props>,
  name?: string,
): Component<Props & Record<string, any>>

// 函数形态
function defineComponent<Setup extends (...args: any[]) => any>(
  setup: Setup,
  name?: string,
): Component<
  Parameters<Setup> extends []
    ? Record<string, any>
    : Parameters<Setup>[0]
>
```

### 对象形态

```tsx
import { defineComponent, ref } from 'actview'

export const Counter = defineComponent<{ label?: string }>({
  name: 'Counter',
  setup(props) {
    const count = ref(0)

    return () => (
      <button onClick={() => count.value++}>
        {props.label ?? '计数'}：{count.value}
      </button>
    )
  },
})
```

`ComponentOptions` 的字段是 `setup` 与可选的 `name`。`setup` 接收 `(props, ctx)`；第二个参数 `ctx` 目前是空的 `SetupContext` 对象，没有暴露 attrs、slots、emit 或注入表。

### 函数形态

```tsx
import { defineComponent, ref } from 'actview'

export const Greeting = defineComponent(
  (props: { name: string }) => {
    const count = ref(0)

    // setup 必须手动返回 render 函数
    return () => (
      <p>
        你好，{props.name}！点击了 {count.value} 次
      </p>
    )
  },
  'Greeting',
)
```

函数形态中，传给 `defineComponent` 的外层函数就是 `setup`；**必须手动返回 `() => JSX`**，不能直接返回 JSX。直接返回 VNode 或数组时，挂载阶段会抛出 `[actview] 组件 setup 必须返回 render 函数`。这与编译器的自动包装不同，见下一节。

组件名的取值规则：显式的第二个参数 `name` 优先；未传时，函数形态取 `setup.name`，对象形态取 `options.name`；都没有时运行时显示为 `Anonymous`。组件名用于 KeepAlive 的 `include` / `exclude` 等场景。

`defineComponent` 返回的是 `Component` 类型。它在类型层带调用签名，方便作为 JSX 标签使用；运行时是普通对象，不能被当作函数调用。

### 编译器自动包装与手动 defineComponent

`@actview/compiler` 的 `defineComponentPlugin` 会按白名单把一部分函数组件改写成 `defineComponent` 产物：

- 函数名以大写字母开头的函数声明，如 `function App() { ... }`、`export function App() { ... }`；
- `const App = function () { ... }` 形式的 `const` 函数表达式（`export const App = function () { ... }` 不在白名单内）；
- `export default function App() { ... }`。

被选中的函数自身必须恰好有一个位于末尾的 `return`，且 `return` 的参数必须直接是 JSX 元素或 JSX Fragment。编译器会把 `return <JSX />` 改写为 `return () => <JSX />`，再包成 `defineComponent(function App(...) { ... }, 'App')`。箭头函数、async 函数、generator、匿名默认导出函数等形态不会被自动包装；条件渲染应写在 JSX 内部。

需要明确的区别：

- 白名单内的函数组件由编译器转换，写起来像“函数体是 setup，末尾 JSX 是 render”。
- 白名单外的函数，或没有配置编译器插件时，原生函数不会被自动包装。此时要手写 `defineComponent(...)`，并由 `setup` 返回渲染函数；未经转换的裸函数组件若直接返回 JSX，挂载时会因为 setup 没有返回函数而报错。

```tsx
// 这个函数形态会被编译器自动包装（满足白名单规则）
export function Badge(props: { text: string }) {
  return <span>{props.text}</span>
}

// 手动写法：setup 明确返回 render 函数
export const ManualBadge = defineComponent((props: { text: string }) => {
  return () => <span>{props.text}</span>
})
```

编译器的完整转换规则见[指南：编译器与构建](/guide/in-depth/compiler)，渲染函数写法见[API：渲染函数与 JSX](./render-function)。

## setup()

`setup` 的调用签名是 `(props, ctx) => render`，其中 `render` 是 `() => any`；运行时也支持返回 `Promise<render>` 的异步 setup。

`setup` 的职责：

- 每个组件实例只执行一次；创建响应式状态、派生状态，注册生命周期钩子、`watch` / `watchEffect` 等。
- 必须返回渲染函数（或返回其 Promise）；渲染函数在首次渲染和每次依赖变化时执行，读取响应式数据并生成 VNode。
- 状态变化会重新执行渲染函数并 patch 差异，`setup` 不会再次执行。
- 返回值是 Promise 时表示异步 `setup`：解析完成前组件渲染 `null`，解析后触发更新；配合 `Suspense` 可以协调等待状态。

```tsx
import { defineComponent, ref } from 'actview'

export const Counter = defineComponent(() => {
  // setup：每个实例执行一次
  const count = ref(0)

  // render：首次渲染与依赖变化时执行
  return () => (
    <button onClick={() => count.value++}>
      计数：{count.value}
    </button>
  )
})
```

渲染函数中的依赖跟踪由组件的渲染 effect 完成。客户端 `setup` 执行期间会暂停依赖收集：在 `setup` 中直接读取 `props.x` 或 `someRef.value` 并存入普通变量，不会让组件渲染依赖这些值。需要派生值时，使用 `computed`、`useProps` / `useProp`，或在渲染函数中读取。自动编译组件函数与手动 `defineComponent` 的内联 setup 顶层的 `const { ... } = props` 解构会由编译器转换为响应式读取；其他场景仍可使用显式 API。

### props 与 setup 上下文

- `setup` 接收全部传入属性，没有独立的 props 声明与校验，也没有 `attrs` 单独集合；`key`、`ref` 不进入 props。
- props 是 `shallowReactive` 代理：顶层 prop 更新可被 `computed`、`watch` 与渲染函数追踪；嵌套普通对象不会被递归代理（除非这个对象自身是响应式的）。
- `class`、`style`、`data-*` 等也会进入 props。根节点属性透传是另一条机制：按 `app.config.inheritAttrs` 白名单，把值额外合并到组件唯一根节点，不会从 props 中移除。
- `children` 是普通 props 的一部分，没有具名插槽；需要复用内容时使用 `props.children` 或函数 children。
- JSX 和 props 不会自动解包 ref。ref 作为 prop 传入时仍是 ref 对象，需要读取 `.value`；在 JSX 中读取 `count.value`。

根节点属性透传的规则见[指南：根节点属性透传](/guide/components/attrs-fallthrough)。

## 生命周期钩子

```ts
function onBeforeMount(hook: () => void): void
function onMounted(hook: () => void): void
function onBeforeUpdate(hook: () => void): void
function onUpdated(hook: () => void): void
function onBeforeUnmount(hook: () => void): void
function onUnmounted(hook: () => void): void
function onActivated(hook: () => void): void
function onDeactivated(hook: () => void): void
function onErrorCaptured(
  hook: (
    err: unknown,
    instance: ComponentInstance | null,
    info: string,
  ) => boolean | void,
): void
function onServerPrefetch(hook: () => Promise<any> | any): void
function onRenderTracked(hook: (event: DebuggerEvent) => void): void
function onRenderTriggered(hook: (event: DebuggerEvent) => void): void
```

上面的签名中，`ComponentInstance` 从 `@actview/runtime-core` 导入，`DebuggerEvent` 由 `actview` 导出。

| 钩子 | 触发时机 |
| --- | --- |
| `onBeforeMount` | `setup` 完成后、首次调用渲染函数之前，同步执行。 |
| `onMounted` | 首次渲染与挂载完成后进入 post 队列。后代的 `onMounted` 先入队，因此子组件早于父组件执行。 |
| `onBeforeUpdate` | 组件已经挂载后，每次重新渲染之前同步执行；首次挂载不触发。 |
| `onUpdated` | 每次重新渲染、子树 patch 完成后进入 post 队列；首次挂载不触发。 |
| `onBeforeUnmount` | 组件开始卸载时同步执行，位于组件 effect scope 停止和子树卸载之前。 |
| `onUnmounted` | 组件 effect scope 停止、子树卸载完成后进入 post 队列。 |
| `onActivated` | KeepAlive 缓存组件的首次挂载完成后，以及每次从缓存恢复时进入 post 队列。 |
| `onDeactivated` | KeepAlive 缓存组件被移入缓存时进入 post 队列；此时实例和 effect 保留，并未卸载。 |
| `onErrorCaptured` | 捕获后代组件渲染或生命周期钩子中的错误；从错误组件的父组件开始向上调用。返回 `false` 会阻止继续向上传播。 |
| `onServerPrefetch` | 仅在服务端渲染时执行：`setup` 完成后、渲染函数求值前。 |
| `onRenderTracked` | 开发调试：渲染 effect 收集依赖时调用。 |
| `onRenderTriggered` | 开发调试：渲染 effect 的依赖触发更新时调用。 |

### 注册规则

- 生命周期 API 依赖当前组件实例，必须在组件 `setup` 的同步执行窗口内调用（`setup` 中注册的钩子在被同步调用期间也保留实例上下文）。
- 在渲染函数、事件回调、定时器或 `await` 之后注册不会生效，并会输出 `[actview] <钩子名> 钩子只能在组件 setup 中调用` 警告。
- 客户端 `setup` 执行期间会暂停依赖收集；钩子执行期间也会暂停依赖收集，因此在 `onUpdated` 等钩子中读写响应式状态不会意外污染渲染依赖。
- 钩子抛出的同步异常，以及钩子返回 Promise 的拒绝，都会进入组件错误处理链：先尝试 `onErrorCaptured` 与 `ErrorBoundary`，再交给 `app.config.errorHandler`。
- 同一个钩子注册多次时按注册顺序执行。

`onErrorCaptured` 接收三个参数：

```ts
onErrorCaptured((err, instance, info) => {
  // err：错误对象
  // instance：抛出错误的组件实例
  // info：渲染错误为 'render'，钩子错误为 'hook:<钩子名>'
  reportError(err, info)
  return false // 阻止继续向上传播
})
```

`onErrorCaptured` 不能捕获组件自身的错误：从错误组件的父组件开始查找。返回 `false` 以外的值（包括 `undefined`）会继续向上传播。

### SSR 中的生命周期

SSR 序列化不建立客户端组件实例与更新 effect。实现上：

- `onBeforeMount`、`onMounted`、`onBeforeUpdate`、`onUpdated`、`onBeforeUnmount`、`onUnmounted`、`onRenderTracked`、`onRenderTriggered` 在 SSR 的 `setup` 阶段会被跳过，不会注册。
- `onServerPrefetch` 例外，会正常注册并由服务端渲染器执行；`renderToString` 在渲染前同步调用它但不等待 Promise，`renderToStringAsync` 使用 `Promise.all` 等待全部返回值。
- `onActivated`、`onDeactivated`、`onErrorCaptured` 的注册函数不受上述 SSR 跳过逻辑影响，但 SSR 序列化过程不会调用它们。

### 示例

```tsx
import {
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'actview'

export const Timer = defineComponent(() => {
  const seconds = ref(0)
  let timer: number | undefined

  onMounted(() => {
    timer = window.setInterval(() => {
      seconds.value++
    }, 1000)
  })

  onBeforeUnmount(() => {
    window.clearInterval(timer)
  })

  return () => <p>已运行 {seconds.value} 秒</p>
})
```

更多用法见[指南：生命周期](/guide/essentials/lifecycle)与 [API：内置组件](/api/built-in-components)。

## useProps() 与 useProp() {#use-props}

`useProps` / `useProp` 把 props 转换为 `ComputedRef`，解决“`setup` 只执行一次且不收集依赖”的问题。它们返回的是活引用：父组件更新 prop 后，读取 `.value`（例如在渲染函数中）会得到新值并触发组件更新。

自动编译的组件函数与手动 `defineComponent` 的内联 setup 顶层的 `const { ... } = props` 解构会被编译器改写为这些 API 的调用；显式调用仍适合动态 map、默认值转换等场景。

### useProp()

```ts
function useProp<T = any>(
  key: string,
  normalize?: (value: any) => T,
): ComputedRef<T>

function useProp<T = any>(
  props: Record<string, any>,
  key: string,
  normalize?: (value: any) => T,
): ComputedRef<T>
```

- 单参形式从当前组件实例读取 props：`useProp('size')`。通常只在 `setup` 中使用；当前没有组件实例时（组件外调用）会抛出错误。
- 双参形式显式传入 props 对象：`useProp(props, 'size')`，可在组件外或组合式函数中使用。
- 省略 `normalize` 时等价于直接返回 `props[key]` 原值；需要默认值或类型转换时，在 `normalize` 中处理（运行时不会自动补默认值）。
- `normalize` 在 computed getter 中求值，读取 `props[key]` 时会追踪该 prop；在 `normalize` 中读取的其他响应式状态也会建立派生依赖。

```tsx
import { defineComponent, useProp } from 'actview'

export const Button = defineComponent<{ disabled?: boolean }>({
  setup() {
    const disabled = useProp('disabled', (value) => Boolean(value))

    return () => <button disabled={disabled.value}>按钮</button>
  },
})
```

### useProps()

```ts
function useProps<
  M extends Record<string, ((value: any) => any) | undefined>,
>(
  map: M,
): {
  [K in keyof M]: M[K] extends (value: any) => infer T
    ? ComputedRef<T>
    : ComputedRef<any>
} & { rest: ComputedRef<Record<string, any>> }

function useProps<
  M extends Record<string, ((value: any) => any) | undefined>,
>(
  props: Record<string, any>,
  map: M,
): {
  [K in keyof M]: M[K] extends (value: any) => infer T
    ? ComputedRef<T>
    : ComputedRef<any>
} & { rest: ComputedRef<Record<string, any>> }
```

`map` 为每个键提供一个 `normalize` 函数，或在值为 `undefined` 时声明“原样透传”。返回值是同名的 `ComputedRef` 集合，外加保留键 `rest`：

- 单参形式 `useProps(map)` 从当前组件实例读取 props；双参形式 `useProps(props, map)` 显式传入 props。
- `map` 中值为 `undefined` 的键仍然算已声明：该键原样返回，并且不会进入 `rest`。
- `rest` 是未在 `map` 中声明的全部 props 的值集合。父组件之后新增的未声明 prop 键也会出现在 `rest` 中；`map` 若声明了名为 `rest` 的键，会被实际的 `rest` 覆盖。
- 返回值都是 `ComputedRef`，JSX 中也要写 `.value`；`rest.value` 可直接用于展开。
- `rest` 是显式的 props 剩余集合，不等同于 `app.config.inheritAttrs` 的根节点属性透传白名单。

```tsx
import { defineComponent, useProps } from 'actview'

export const Panel = defineComponent<{
  title: string
  tone?: string
}>({
  setup() {
    const { title, tone, children, rest } = useProps({
      title: (value) => String(value ?? ''),
      tone: (value) => value ?? 'neutral',
      // 声明后原样透传，并且不进入 rest
      children: undefined,
    })

    return () => (
      <section {...rest.value} data-tone={tone.value}>
        <h3>{title.value}</h3>
        {children.value}
      </section>
    )
  },
})
```

## useId()

```ts
function useId(): string
```

为当前组件实例生成唯一 id，常用于把 `label` 的 `htmlFor` 与输入控件的 `id` 关联：

```tsx
import { defineComponent, useId } from 'actview'

export const EmailField = defineComponent(() => {
  const id = useId()

  return () => (
    <>
      <label htmlFor={id}>邮箱</label>
      <input id={id} type="email" />
    </>
  )
})
```

- id 的格式类似 `actview-id-1-1`，由组件实例编号和实例内的调用序号组成；格式仅供调试，不要依赖。
- 应在 `setup` 中调用一次并保存结果。`setup` 每个实例只执行一次，因此 id 在多次渲染之间保持稳定。
- 如果在渲染函数中调用，每次渲染都会分配新的调用序号，id 会随之变化，这不是推荐用法。
- SSR 与客户端水合按相同的组件遍历顺序分配实例编号；服务端与客户端按相同顺序调用时，两端得到相同 id。并发 SSR 调用之间的 id 状态相互隔离。

## getCurrentInstance()

```ts
function getCurrentInstance(): ComponentInstance | null
```

返回当前组件实例，类型是 `@actview/runtime-core` 导出的 `ComponentInstance`。可用于需要访问实例的高级场景。

```ts
import { defineComponent, getCurrentInstance } from 'actview'
import type { ComponentInstance } from '@actview/runtime-core'

export const NameProbe = defineComponent(() => {
  const instance: ComponentInstance | null = getCurrentInstance()
  const name = instance?.name ?? 'unknown'

  return () => <span>{name}</span>
})
```

可用窗口：

- `setup` 执行期间，以及 `setup` 中注册的钩子的同步执行期间；
- 生命周期钩子执行期间；
- 组件渲染函数执行期间（此时返回正在渲染的实例）。

在组件外、事件回调中，或 `await` 之后的异步续体中调用会返回 `null`。组件实例的字段见[类型参考](./utility-types)。

## Context {#context}

ActView 的 Context 是“原样存值”的组件树上下文，不使用 `provide` / `inject`，`SetupContext` 也不暴露注入表。

```ts
import type { Component } from '@actview/jsx'

interface Context<T> extends Component<{ value?: T; children?: any }> {
  readonly Provider: Component<{ value?: T; children?: any }>
}

function createContext<T extends object>(defaultValue: Reactive<T>): Context<T>
function createContext<T>(defaultValue: T): Context<T>
function useContext<T>(context: Context<T>): T
```

基本用法：

```tsx
import {
  createContext,
  defineComponent,
  reactive,
  useContext,
} from 'actview'

const themeState = reactive({ mode: 'light' })

// 没有 Provider 时使用的默认值；传入响应式对象可让默认值也能驱动更新
const ThemeCtx = createContext(themeState)

const Toolbar = defineComponent(() => {
  const theme = useContext(ThemeCtx)

  return () => (
    <button
      onClick={() => {
        theme.mode = theme.mode === 'light' ? 'dark' : 'light'
      }}
    >
      当前主题：{theme.mode}
    </button>
  )
})

export const App = defineComponent(() => {
  return () => (
    <ThemeCtx.Provider value={themeState}>
      <Toolbar />
    </ThemeCtx.Provider>
  )
})
```

`Provider` 有两种等价写法：`<ThemeCtx.Provider value={themeState}>` 与 `<ThemeCtx value={themeState}>`。`value` 为 `undefined` 时回退到 `createContext` 的默认值。

行为约定：

- Provider 只原样保存 `value`：不解包 ref、不复制响应式对象、不建立内部 state。要让消费方自动更新，请传入 `reactive` 对象、ref，或包含 ref 的稳定对象。
- 消费方通过 `useContext(Context)` 读取。Context 值本身不是响应式数据源；响应式来自传入的对象/ref。请在渲染函数（或 `computed` getter）中读取其属性或 `.value`，在 `setup` 中一次性读取属性不会让渲染依赖它。
- `useContext` 需要当前组件实例，应在 `setup` 或渲染窗口调用并保存结果；在事件回调等没有当前实例的上下文中调用会回退到默认值。读取持有 ref 的 `.value` 不需要重新调用 `useContext`。
- 就近覆盖：内层 Provider 会基于父级表复制一层再写入自己的值，父组件与兄弟组件不受影响。
- 没有 Provider 时使用 `createContext` 的默认值；应用级 `app.setContext` 的值可作为根组件树的起始值。

应用级 Context 的写法见 [app.setContext()](./application#app-setcontext)，更多示例见[指南：Context](/guide/components/context)。

## 编写组合式函数

组合式函数把“状态 + 逻辑 + 生命周期钩子”封装为可复用的函数。由于内部会注册钩子，调用方需要在 `setup` 的同步窗口内调用它。

```ts
// src/useMouse.ts
import { onMounted, onUnmounted, ref } from 'actview'

export function useMouse() {
  const x = ref(0)
  const y = ref(0)

  const onMove = (event: MouseEvent) => {
    x.value = event.clientX
    y.value = event.clientY
  }

  onMounted(() => window.addEventListener('mousemove', onMove))
  onUnmounted(() => window.removeEventListener('mousemove', onMove))

  return { x, y }
}
```

```tsx
import { defineComponent } from 'actview'
import { useMouse } from './useMouse'

export const MouseTracker = defineComponent(() => {
  const { x, y } = useMouse()

  return () => <p>鼠标位置：{x.value}，{y.value}</p>
})
```

组合式函数返回的 ref 不会在 JSX 中自动解包；在渲染函数和事件回调中读写时都要使用 `.value`。

## 下一步

- [API：响应式核心](./reactivity-core)：`ref`、`reactive`、`computed`、`watch`
- [API：响应式进阶](./reactivity-advanced)：`EffectScope`、`effect`、`nextTick`
- [API：应用实例](./application)：应用级配置与 `app.setContext`
- [API：渲染函数与 JSX](./render-function)：`setup` 返回的渲染函数与 JSX
- [指南：生命周期](/guide/essentials/lifecycle)：常见生命周期使用模式
