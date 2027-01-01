---
description: 在 JSX 中监听原生 DOM 事件：camelCase 事件 prop、捕获阶段、passive 监听与事件解绑。
---

# 事件处理 {#event-handling}

## 监听事件

ActView 的事件 prop 使用 `on` 前缀加 **camelCase** 事件名：`onClick`、`onInput`、`onChange`、`onSubmit`、`onKeyDown`、`onMouseDown` 等。运行时会去掉 `on` 前缀并把事件名转换为小写，再通过 `addEventListener` 监听原生 DOM 事件。

事件 prop 的完整名称就是 JSX 中的属性名，请始终使用 camelCase；类型定义中不存在全小写形式。

```tsx
import { ref } from 'actview'

export function Counter() {
  const count = ref(0)

  return (
    <div>
      <p>计数：{count.value}</p>
      <button onClick={() => count.value++}>+1</button>
      <button onClick={() => count.value--}>-1</button>
    </div>
  )
}
```

## 事件对象

事件处理器收到的是**原生 DOM 事件**，不是合成事件，也没有额外的事件包装层。`onClick` 的参数是 `MouseEvent`，`onKeyDown` 是 `KeyboardEvent`，`onInput` / `onChange` / `onSubmit` 是 `FormEvent`。

```tsx
function handleClick(e: MouseEvent) {
  console.log(e.target, e.clientX, e.clientY)
}

export function ClickLogger() {
  return <button onClick={handleClick}>点击</button>
}
```

在 JSX 中直接写内联回调时，参数类型会自动推断，通常不需要手动标注。只有把处理函数抽成独立函数、或作为参数传递给其他函数时，才需要显式写出类型。

## 内联 vs 具名函数

```tsx
import { ref } from 'actview'

export function CounterActions() {
  const count = ref(0)

  function reset() {
    count.value = 0
    console.log('已重置')
  }

  function setCount(n: number) {
    count.value = n
  }

  return (
    <div>
      <p>计数：{count.value}</p>
      <button onClick={() => count.value++}>+1</button>
      <button onClick={reset}>重置</button>
      <button onClick={() => setCount(10)}>设为 10</button>
    </div>
  )
}
```

简单逻辑适合内联箭头函数；需要在多处复用或逻辑较长时，使用具名函数。React 中常见的“合成事件 + 事件池”概念在 ActView 中不存在。

## 捕获阶段与 passive 监听

事件名后缀可以映射到 `addEventListener` 的选项：

- `Capture` 后缀（如 `onClickCapture`、`onKeyDownCapture`、`onChangeCapture`、`onScrollCapture`）以捕获阶段监听；
- `Passive` 后缀（如 `onScrollPassive`）以 `passive: true` 监听。

```tsx
export function EventPhase() {
  function handleCapture() {
    console.log('捕获阶段触发（先于冒泡）')
  }

  return (
    <div onClickCapture={handleCapture}>
      <button onClick={() => console.log('冒泡阶段触发')}>点击我</button>
    </div>
  )
}
```

这些后缀是事件 prop 名称的一部分，不是 `v-on` 修饰符。类型定义中提供了常用事件的 `Capture` 变体；滚动监听可以使用 `onScrollPassive`。

## 事件更新与解绑

ActView 为每个元素、每个事件 prop 使用一个 invoker：同一个监听只注册一次 `addEventListener`，处理函数更新时只替换 invoker 内部引用。因此重新渲染时不会反复添加监听。

当处理函数变为 `undefined` 时，监听会被解绑：

```tsx
import { ref } from 'actview'

export function ToggleHandler() {
  const enabled = ref(true)

  return (
    <button onClick={enabled.value ? () => console.log('on') : undefined}>
      点击（{enabled.value ? '有处理函数' : '无处理函数'}）
    </button>
  )
}
```

运行时传入 `null` 或 `undefined` 都会解绑监听；在 JSX 类型中，可选事件 prop 接受 `undefined`。

## 没有事件修饰符

ActView 没有 `v-on` 的 `.stop`、`.prevent` 等事件修饰符。需要时直接在回调中调用原生事件方法：

```tsx
import type { FormEvent } from '@actview/jsx'

function handleSubmit(e: FormEvent) {
  e.preventDefault()
  console.log('提交表单')
}

function handleInnerClick(e: MouseEvent) {
  e.stopPropagation()
}

export function EventMethods() {
  return (
    <form onSubmit={handleSubmit}>
      <div onClick={() => console.log('外层收到点击')}>
        <button type="button" onClick={handleInnerClick}>
          内层按钮
        </button>
      </div>
      <button type="submit">提交</button>
    </form>
  )
}
```

按键过滤、阻止默认行为和阻止冒泡分别使用 `e.key`、`e.preventDefault()`、`e.stopPropagation()`。

## 表单相关事件

```tsx
import { ref } from 'actview'

export function FormFields() {
  const text = ref('')
  const checked = ref(false)

  return (
    <div>
      <input
        value={text.value}
        onInput={(e) => (text.value = e.target.value)}
        placeholder="输入…"
      />
      <label>
        <input
          type="checkbox"
          checked={checked.value}
          onChange={(e) => (checked.value = e.target.checked)}
        />
        选中
      </label>
    </div>
  )
}
```

::: tip `onChange` 的行为
`onChange` 采用 React 风格的映射：在 `input` / `textarea`（包括 checkbox、radio）上监听原生 `input` 事件，在 `select` 上监听原生 `change` 事件。因此文本输入框的 `onChange` 在每次输入时实时触发，**不是**失焦时才触发。`onInput` 则直接监听原生 `input` 事件。

如果需要在失焦或按下回车时提交，请使用 `onBlur` 或 `onKeyDown`。
:::

## 具名处理函数与 `FormEvent`

```tsx
import { ref } from 'actview'
import type { FormEvent } from '@actview/jsx'

export function NameInput() {
  const name = ref('')

  function handleInput(e: FormEvent) {
    name.value = e.target.value
  }

  return <input value={name.value} onInput={handleInput} />
}
```

`FormEvent` 是当前 JSX 事件类型中使用的表单事件接口，**不是泛型**，不要写成 `FormEvent<HTMLInputElement>`。它的 `target` 已经声明了 `value: string` 和 `checked: boolean`，因此可以直接读取 `e.target.value` / `e.target.checked`。需要访问具体元素的其他属性时（例如多选下拉的 `selectedOptions`），再通过 `instanceof` 或类型断言收窄元素类型。

完整的表单绑定写法见 [表单绑定](/guide/essentials/forms)。

## 下一步

- [表单绑定](/guide/essentials/forms)：受控输入、checkbox、radio、select 与 textarea
- [组件事件](/guide/components/events)：子组件通过回调 props 向父组件通信
- [Props](/guide/components/props)：组件 props 的类型与响应式语义
