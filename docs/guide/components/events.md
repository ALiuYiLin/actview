---
description: 组件事件：用回调 props 实现子组件向父组件通信。
---

# 组件事件 {#events}

ActView 没有独立的 `emit` 机制。子组件向父组件通信的方式就是**调用父组件传入的回调 props**：父组件把一个函数作为 prop 传给子组件，子组件在合适的时机调用它，并把需要上报的数据作为参数传回。

## 基本用法

```tsx
// src/SearchInput.tsx
export function SearchInput(props: {
  value: string
  onSearch: (keyword: string) => void
}) {
  return (
    <input
      value={props.value}
      onInput={(e) => props.onSearch(e.target.value)}
    />
  )
}
```

```tsx
// src/App.tsx
import { ref } from 'actview'
import { SearchInput } from './SearchInput'

export function App() {
  const keyword = ref('')

  return (
    <div>
      <SearchInput
        value={keyword.value}
        onSearch={(kw) => (keyword.value = kw)}
      />
      <p>当前关键词：{keyword.value}</p>
    </div>
  )
}
```

这里 `onInput` 是原生 `<input>` 的 DOM 事件 prop，`onSearch` 是组件自己声明的普通回调 prop。数据流是：用户输入 → `props.onSearch(...)` → 父组件更新 `keyword` → 新值通过 `value` 传回子组件。

## 命名约定

事件 prop 统一使用 camelCase，例如 `onClick`、`onInput`、`onChange`、`onSubmit`；组件自定义的回调 prop 也建议以 `on` 开头，例如 `onSearch`、`onChange`、`onSubmit`。

| 位置 | 示例 | 由谁触发 |
| --- | --- | --- |
| 原生元素（`button`、`input`、`form` 等） | `onClick`、`onInput`、`onChange`、`onSubmit` | 浏览器 DOM 事件 |
| 组件 | `onSearch`、`onChange`、`onSubmit` 等 | 子组件代码显式调用 |

## 与 DOM 事件的区别

原生元素上的 `onXxx` 由运行时绑定到 DOM 事件；组件上的 `onXxx` 默认只是普通 props，**不会自动绑定到根元素**。根节点属性透传的默认白名单只有 `class`、`style`、`data-v-*`，不包含事件（除非显式把某个事件 prop 加入 `inheritAttrs` 白名单）。子组件必须显式调用回调，或把它绑定到内部元素：

```tsx
function Button(props: { children?: any; onClick?: () => void }) {
  return (
    <button onClick={props.onClick}>
      {props.children}
    </button>
  )
}
```

```tsx
<Button onClick={() => console.log('点击')}>保存</Button>
```

::: tip 原生事件对象
原生元素的事件处理器接收浏览器事件对象。表单相关的 `onInput`、`onChange`、`onSubmit` 使用 `FormEvent` 类型（它不是泛型接口），通常由 JSX 类型自动推导，不需要显式标注。组件回调的签名由你声明，建议直接传业务数据，而不是把 DOM 事件对象一路透传。
:::

## 带参数的回调

回调的参数完全由子组件决定，可以是任意数据或多个值：

```tsx
import { ref } from 'actview'

function LoginForm(props: {
  onSubmit: (data: { username: string; password: string }) => void
}) {
  const username = ref('')
  const password = ref('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        props.onSubmit({ username: username.value, password: password.value })
      }}
    >
      <input
        value={username.value}
        onInput={(e) => (username.value = e.target.value)}
        placeholder="用户名"
      />
      <input
        type="password"
        value={password.value}
        onInput={(e) => (password.value = e.target.value)}
        placeholder="密码"
      />
      <button type="submit">登录</button>
    </form>
  )
}
```

父组件用匹配的函数接收数据：

```tsx
function App() {
  return (
    <LoginForm
      onSubmit={({ username }) => console.log('提交登录：', username)}
    />
  )
}
```

## 可选回调

回调可能没有被传入时，调用前先判空：

```tsx
function DeleteButton(props: { onDelete?: () => void }) {
  return (
    <button onClick={() => props.onDelete?.()}>
      删除
    </button>
  )
}
```

## 受控组件：value + onChange

「`value` 向下传、回调向上传」是常见的受控组件模式。父组件持有状态，子组件负责把用户输入转换为回调参数：

```tsx
import { ref } from 'actview'

function TextField(props: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label>
      {props.label}：
      <input
        value={props.value}
        onInput={(e) => props.onChange(e.target.value)}
      />
    </label>
  )
}

function Profile() {
  const name = ref('')

  return (
    <TextField
      label="姓名"
      value={name.value}
      onChange={(value) => (name.value = value)}
    />
  )
}
```

子组件把原生 `onInput` 的输入值转成业务回调 `onChange(value)`；父组件更新状态后，通过 `value` prop 把新值传回去。表单绑定的完整说明见[表单绑定](/guide/essentials/forms)。

## 下一步

- [Props](/guide/components/props)：props 的声明、传递与更新机制
- [children 与 render props](/guide/components/children)：用函数 children 传递渲染逻辑
- [根节点属性透传](/guide/components/attrs-fallthrough)：哪些属性会自动落根
- [事件处理](/guide/essentials/event-handling)：原生 DOM 事件的写法
