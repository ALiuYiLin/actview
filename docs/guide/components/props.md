---
description: 组件 Props：声明、传递、shallowReactive 更新机制、解构与 useProp/useProps。
---

# Props {#props}

Props 是父组件传给子组件的数据。在 ActView 中，props 就是 setup 的第一个参数。运行时，父组件传入的所有属性（`key` / `ref` 除外）都会进入这个对象，包括 `children`。

## 声明与使用

直接用 setup 第一个参数的 TypeScript 类型声明 props：

```tsx
// src/Greeting.tsx
export function Greeting(props: { name: string }) {
  return <p>你好，{props.name}！</p>
}
```

ActView 没有单独的 props 选项。自动包装后，函数参数类型仍是组件的 props 类型；手动 `defineComponent` 时，setup 第一个参数的类型同样决定 props 类型。可选属性用 `?` 声明：

```tsx
function Badge(props: { label?: string }) {
  return <span>{props.label ?? '未命名'}</span>
}
```

## 传递 props

```tsx
// src/App.tsx
import { ref } from 'actview'
import { Greeting } from './Greeting'

export function App() {
  const name = ref('ActView')

  return (
    <div>
      <Greeting name="世界" />
      <Greeting name={name.value} />
      <Greeting {...{ name: name.value }} />
    </div>
  )
}
```

静态值、响应式表达式和对象展开都可以传给组件。关于 ref，需要注意：

::: tip JSX 不会自动解包 ref
`<Greeting name={name.value} />` 传的是当前值，由父组件重渲染带来新值；`<Greeting name={name} />` 传的是 ref 本体，子组件需要读取 `props.name.value`。两种写法都可以保持响应式。
:::

`class`、`style`、`data-*`、`title` 等 HTML 属性以及自定义属性都会原样进入 props。`key` / `ref` 是 VNode 保留字段，不会进入 props。`children` 也是普通 prop，见 [children 与 render props](/guide/components/children)。

TypeScript 会在 JSX 处检查组件声明的 props 类型：`class`、`style`、`data-*` 等 HTML 属性由通用属性类型放行，自定义属性（如 `variant`）需要写进 props 类型声明。

## props 是 shallowReactive

组件实例上的 props 是 **shallowReactive** 代理，不是普通对象：

- 父组件传入新的 prop 值时，渲染器会增量写入这个代理对象，并触发子组件更新；
- 子组件在 render、`computed` getter 或 `watch` getter 中读取 `props.x`，可以正常收集依赖；
- `setup` 仍然只执行一次，父组件更新 props 不会重新执行 setup；
- shallow 表示只有 props 的**顶层属性**被代理。prop 值如果是普通对象，修改它的深层字段不会触发更新；请传入已经 `reactive` 的对象或 ref，或让父组件替换整个 prop 值。

`watch` 与 `computed` 可以直接读取 props：

```tsx
import { computed, watch } from 'actview'

function UserLabel(props: { name: string }) {
  const upperName = computed(() => props.name.toUpperCase())

  watch(
    () => props.name,
    (name, oldName) => console.log(`${oldName} -> ${name}`),
  )

  return <span>{upperName.value}</span>
}
```

父组件修改 `name` 后，`upperName` 重新计算、watch 回调执行，子组件的 render 也会读取到新值。`setup` 中读取 props 只得到初始化时的值，因此不要在 setup 顶层把需要后续更新的值复制到普通变量或解构结果里。

## 单向数据流

props 的数据源在父组件。子组件只应读取 props，不要直接给 `props.x` 赋值：写入只影响子组件自己的 props 代理，不会通知父组件，并会在父组件传入新的同名 prop 时被覆盖。

需要用 prop 初始化本地状态时，在 setup 中读初始值：

```tsx
import { ref } from 'actview'

function Counter(props: { initial: number }) {
  const count = ref(props.initial)

  return <button onClick={() => count.value++}>{count.value}</button>
}
```

这里的 `count` 不会跟随 `props.initial` 的后续变化。如果希望随 prop 更新，请使用 `computed` / `watch`，或把状态提升到父组件。

## 解构、默认值与 useProp / useProps

setup 只执行一次，顶层的解构或默认值会变成 setup 时的快照：

```tsx
function Greeting(props: { name?: string }) {
  const { name = '陌生人' } = props

  return <p>你好，{name}！</p>
}
```

这段代码只有在 `name` 挂载后不再变化时才是正确的；父组件之后传入新的 `name`，显示不会更新。保留属性访问即可让读取发生在每次 render：

```tsx
function Greeting(props: { name?: string }) {
  return <p>你好，{props.name ?? '陌生人'}！</p>
}
```

需要解构多个 prop 并做默认值或转换时，用 `useProp` / `useProps`。它们返回 `ComputedRef`，在 render 中读取 `.value` 即可跟随 props 更新：

```tsx
import { useProp } from 'actview'

function Greeting(props: { name?: string }) {
  const name = useProp(props, 'name', (value) => value ?? '陌生人')

  return <p>你好，{name.value}！</p>
}
```

```tsx
import { useProps } from 'actview'

function Button(props: { children?: any; variant?: string; size?: string }) {
  const { variant, size } = useProps(props, {
    variant: (value) => value ?? 'default',
    size: (value) => value ?? 'md',
  })

  return (
    <button class={`btn btn-${variant.value} btn-${size.value}`}>
      {props.children}
    </button>
  )
}
```

关于这两个 API：

- `useProp(props, key, normalize?)` 返回单个 prop 的 `ComputedRef`。`normalize` 省略时直接返回原始值；给出时在 computed getter 内惰性执行，`??` 默认值不会把显式传入的 `0`、`''`、`false` 替换掉。
- `useProps(props, map)` 返回每个声明键同名的 `ComputedRef`，外加 `rest`。`rest.value` 是 map 中未声明键的集合，可直接 `{...rest.value}` 展开；map 值为 `undefined` 表示该键裸透传。
- `rest` 包含所有未声明的 props 键（包括 `children`）。如果不想把 `children` 一并展开到元素属性中，可把 `children: undefined` 写进 map。
- 两种 API 都支持组件内单参形式：`useProp('name', fn)`、`useProps({ ... })`，自动取当前实例的 props。请在 setup 中调用；在组件外调用会抛错。

## children、key / ref 与根节点属性

- **children**：JSX 子内容进入 `props.children`，可以是任意 JSX、文本或 VNode；如果传入函数，就是由子组件调用的 render prop。详见 [children 与 render props](/guide/components/children)。
- **key / ref**：VNode 保留字段，不进入 props。`key` 用于 diff，`ref` 由渲染器处理（原生元素得到 DOM，组件得到组件实例）。
- **class / style / data-v-\***：仍然完整保留在 props 中，同时按[根节点属性透传](/guide/components/attrs-fallthrough)规则镜像合并到组件唯一根节点。`props.class` 仍是父组件传入的原值，而不是合并后的根节点 class。

## 下一步

- [组件事件](/guide/components/events)：用回调 props 实现子组件向父组件通信
- [children 与 render props](/guide/components/children)：传递内容与定制渲染
- [根节点属性透传](/guide/components/attrs-fallthrough)：`class` / `style` / `data-v-*` 如何落到根节点
- [响应式基础](/guide/essentials/reactivity)：`ref`、`reactive` 与侦听
- [计算属性](/guide/essentials/computed)：用 `computed` 派生 props
