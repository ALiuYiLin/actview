---
description: children 与 render props：通过 props.children 传递内容，用函数 children 定制渲染。
---

# children 与 render props {#children}

组件标签之间的内容会作为 `children` 进入子组件的 props。ActView 目前支持两种形式：

1. **普通 children**：任意 JSX、文本、数字、VNode、数组，子组件通过 `props.children` 决定把它渲染在哪里；
2. **函数 children**：父组件传入一个函数，子组件决定何时调用它、传什么参数，这就是 render prop。

::: warning 内容 API 只有 children
ActView 只支持 `props.children` 与函数 children。需要多个内容区域时，用函数 props / render props 由子组件分别调用渲染。
:::

## 通过 props.children 传递内容

子组件不会自动渲染 children，需要在 JSX 中显式输出 `props.children`：

```tsx
function Card(props: { title: string; children?: any }) {
  return (
    <section class="card">
      <h2>{props.title}</h2>
      <div class="card-body">{props.children}</div>
    </section>
  )
}

export function App() {
  return (
    <Card title="公告">
      <p>本周五发布新版本。</p>
      <p>请留意更新日志。</p>
    </Card>
  )
}
```

`props.children` 可以是任意 JSX、文本、数字、VNode 或数组；多个子节点会以数组形式传入。只写文本也可以：

```tsx
function Button(props: { children?: any }) {
  return <button class="btn">{props.children}</button>
}

// props.children 是字符串 "保存"
<Button>保存</Button>
```

渲染时把 `{props.children}` 放进任意位置即可；文本、数组和嵌套元素会像普通 JSX 子节点一样被处理。没有传 children 时它是 `undefined`，渲染出来为空，可以用 `props.children ?? null` 明确表达。children 是普通 prop，父组件重新渲染时也会以新的内容更新子组件。

## 函数 children：render prop

当 children 是函数时，子组件可以带着自己的数据调用它：

```tsx
function List(props: {
  items: string[]
  children: (scope: { item: string; index: number }) => any
}) {
  return (
    <ul>
      {props.items.map((item, index) => (
        <li key={item}>{props.children({ item, index })}</li>
      ))}
    </ul>
  )
}

export function App() {
  return (
    <List items={['苹果', '香蕉', '橙子']}>
      {({ item, index }) => (
        <span>
          {index + 1}. {item}
        </span>
      )}
    </List>
  )
}
```

要点：

- 父组件只提供「如何渲染」的函数；调用时机、调用次数和参数都由子组件决定；
- 子组件必须显式调用 `props.children(...)` 才会渲染，传入的参数可以是任意作用域数据；
- 这是普通函数 prop，不是额外的内容 API；同样的模式也可以放在其他 prop 上（如 `render`、`header`），由子组件调用；
- 函数 children 在子组件渲染时执行，函数体中读取的 ref / reactive 会被当前渲染追踪，状态变化后自动更新。

## 函数 children 的常见用法

列表、表格、选择器等「外壳组件」适合用函数 children 把渲染权交回调用方：

```tsx
import { ref } from 'actview'

function Toggle(props: {
  children: (state: { on: boolean; toggle: () => void }) => any
}) {
  const on = ref(false)
  const toggle = () => (on.value = !on.value)

  return <>{props.children({ on: on.value, toggle })}</>
}

function App() {
  return (
    <Toggle>
      {({ on, toggle }) => (
        <button onClick={toggle}>{on ? '已开启' : '已关闭'}</button>
      )}
    </Toggle>
  )
}
```

`Toggle` 持有状态和切换函数，父组件只决定按钮长什么样。为 `on.value` 建立依赖的是 `Toggle` 的 render：它在自己的渲染中读取 `on.value` 并传给函数；因此点击按钮后 `Toggle` 会重新渲染并再次调用函数 children。

## 下一步

- [Props](/guide/components/props)：children 也是 props 的一部分
- [组件事件](/guide/components/events)：用回调 props 传递事件
- [Context](/guide/components/context)：跨层传递共享数据，而不是层层传 children
- [条件渲染](/guide/essentials/conditional)：在 children 中使用条件表达式
