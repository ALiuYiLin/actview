---
description: 表单控件绑定：受控 value/checked、React 风格的 onChange，以及 checkbox、radio、select、textarea 用法。
---

# 表单绑定 {#forms}

ActView **没有 `v-model`**。表单绑定由两部分组成：

- 用 `value` / `checked` 把状态写进控件；
- 用 `onChange` / `onInput` 把用户输入写回状态。

`value` 和 `checked` 是**受控语义**：只要传入了非 `null` / `undefined` 的对应 prop，渲染结果就以传入值为准。如果事件回调没有把用户输入写回状态，用户对 DOM 的临时修改会在事件之后或下一轮刷新时被恢复。因此回调中必须更新状态，不能只改 DOM。

::: tip `onChange` 映射到哪个原生事件
`onChange` 采用 React 风格：在 `input` / `textarea`（包括 checkbox、radio）上监听原生 `input` 事件，在 `select` 上监听原生 `change` 事件。因此文本输入的 `onChange` 在每次输入时触发，而不是失焦时才触发。`onInput` 则直接监听原生 `input` 事件。本文统一使用 `onChange`，你也可以在文本输入或 textarea 上改用 `onInput`。
:::

## 文本输入

```tsx
import { ref } from 'actview'

export function TextInput() {
  const text = ref('')

  return (
    <div>
      <input
        value={text.value}
        onChange={(e) => (text.value = e.target.value)}
        placeholder="输入点什么…"
      />
      <p>你输入了：{text.value}</p>
    </div>
  )
}
```

状态更新后组件重新渲染，`value` 始终与 `text.value` 一致。要在失焦或按下回车时再提交，请分别使用 `onBlur` 或 `onKeyDown`，而不是依赖输入框的 `onChange`。

## 多行文本与数字输入

```tsx
import { ref } from 'actview'

export function MultilineAndNumber() {
  const message = ref('')
  const age = ref(0)

  return (
    <>
      <textarea
        value={message.value}
        onChange={(e) => (message.value = e.target.value)}
        placeholder="留言…"
      />
      <input
        type="number"
        value={age.value}
        onChange={(e) => {
          age.value = e.target.value === '' ? 0 : Number(e.target.value)
        }}
      />
    </>
  )
}
```

`textarea` 同样通过 `value` 受控。`e.target.value` 永远是字符串，`type="number"` 的输入也不会自动变成数字；需要数值时请显式调用 `Number(...)` 或在回调中校验。

## 复选框

单个复选框使用 `checked`，并在 `onChange` 中读取 `e.target.checked`：

```tsx
import { ref } from 'actview'

export function Agreement() {
  const agree = ref(false)

  return (
    <label>
      <input
        type="checkbox"
        checked={agree.value}
        onChange={(e) => (agree.value = e.target.checked)}
      />
      同意条款
    </label>
  )
}
```

一组复选框通常用数组保存选中的值：

```tsx
import { ref } from 'actview'

export function LanguagePicker() {
  const languages = ref<string[]>(['ts'])
  const options = ['ts', 'js', 'rust']

  function toggle(language: string) {
    languages.value = languages.value.includes(language)
      ? languages.value.filter((item) => item !== language)
      : [...languages.value, language]
  }

  return (
    <div>
      {options.map((language) => (
        <label key={language}>
          <input
            type="checkbox"
            checked={languages.value.includes(language)}
            onChange={() => toggle(language)}
          />
          {language}
        </label>
      ))}
    </div>
  )
}
```

## 单选按钮

```tsx
import { ref } from 'actview'

export function ColorPicker() {
  const color = ref<'red' | 'green' | 'blue'>('red')
  const colors = ['red', 'green', 'blue'] as const

  return (
    <div>
      {colors.map((value) => (
        <label key={value}>
          <input
            type="radio"
            name="color"
            value={value}
            checked={color.value === value}
            onChange={() => (color.value = value)}
          />
          {value}
        </label>
      ))}
    </div>
  )
}
```

同一组 radio 使用相同的 `name`，每个 radio 的 `checked` 由当前状态比较得出，选中时在 `onChange` 中把状态更新为对应值。

## 下拉选择

### 单选

```tsx
import { ref } from 'actview'

export function CityPicker() {
  const city = ref('beijing')

  return (
    <select value={city.value} onChange={(e) => (city.value = e.target.value)}>
      <option value="beijing">北京</option>
      <option value="shanghai">上海</option>
      <option value="guangzhou">广州</option>
    </select>
  )
}
```

### 多选

`select multiple` 的 `value` 可以是字符串数组：

```tsx
import { ref } from 'actview'

export function CityMultiPicker() {
  const cities = ref<string[]>(['beijing', 'shanghai'])

  return (
    <select
      multiple
      value={cities.value}
      onChange={(e) => {
        if (e.target instanceof HTMLSelectElement) {
          cities.value = Array.from(
            e.target.selectedOptions,
            (option) => option.value
          )
        }
      }}
    >
      <option value="beijing">北京</option>
      <option value="shanghai">上海</option>
      <option value="guangzhou">广州</option>
    </select>
  )
}
```

多选控件中，`e.target.value` 只表示单个值，不能表示完整的选择集合。这里用 `instanceof HTMLSelectElement` 将事件目标收窄为具体元素，再读取 `selectedOptions`。

## 表单提交

```tsx
import { ref } from 'actview'
import type { FormEvent } from '@actview/jsx'

export function SearchForm() {
  const keyword = ref('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    console.log('搜索：', keyword.value)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={keyword.value}
        onChange={(e) => (keyword.value = e.target.value)}
      />
      <button type="submit">搜索</button>
    </form>
  )
}
```

`onSubmit` 接收 `FormEvent`，可以直接调用 `e.preventDefault()`。如果提交后要清空输入，记得同时把 `keyword.value` 重置为空字符串。

## 可复用的受控输入组件

把“`value` + 回调”封装成组件，可以避免重复绑定：

```tsx
import { ref } from 'actview'

function TextField(props: {
  label: string
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <label>
      {props.label}
      <input
        value={props.value}
        onChange={(e) => props.onValueChange(e.target.value)}
      />
    </label>
  )
}

export function ProfileForm() {
  const name = ref('')
  const email = ref('')

  return (
    <form>
      <TextField
        label="姓名"
        value={name.value}
        onValueChange={(value) => (name.value = value)}
      />
      <TextField
        label="邮箱"
        value={email.value}
        onValueChange={(value) => (email.value = value)}
      />
    </form>
  )
}
```

`onValueChange` 是组件自己声明的普通回调 prop，组件内部把它接到 `input` 的 `onChange` 上。组件层面的回调 prop 不会经过 DOM 事件系统，名称由组件作者决定；更多内容见 [组件事件](/guide/components/events)。

::: tip 类型提示
`onChange` / `onInput` / `onSubmit` 的回调参数由 JSX 事件类型推断为 `FormEvent`。`FormEvent` **不是泛型接口**，不要写 `FormEvent<HTMLInputElement>`。它的 `target` 上已经声明了 `value: string` 和 `checked: boolean`，通常可以直接使用 `e.target.value` / `e.target.checked`；需要其他元素属性时，再用 `instanceof` 收窄，例如上面的多选下拉示例。
:::

::: details 非受控默认值
不传 `value` / `checked` 时不会启用受控还原；`defaultValue` / `defaultChecked` 只提供默认值，不驱动后续的当前值。如果希望控件始终由状态决定，请使用 `value` / `checked`。
:::

## 下一步

- [事件处理](/guide/essentials/event-handling)：事件命名、原生事件对象与事件解绑
- [组件事件](/guide/components/events)：子组件通过回调 props 向父组件通信
