---
description: ActView 原生 Toggle：受控/非受控按压状态、aria-pressed、函数 children 与隐藏表单值。
---

# Toggle 切换按钮 {#toggle}

Toggle 是一个带按压状态的双态按钮，使用 `aria-pressed` 表示选中。它默认渲染 `<button type="button">`，也可以使用 `asChild` 换成其它原生元素。

:::demo 受控 Toggle：点击切换 on / off
demo/toggle/basic
:::

## 用法

```tsx
import { ref } from 'actview'
import { Toggle } from '@actview/reka-ui/toggle'

const bold = ref(false)

<Toggle
  aria-label="加粗"
  modelValue={bold.value}
  onUpdateModelValue={(next) => {
    bold.value = next
  }}
>
  <strong>B</strong>
</Toggle>
```

## API

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean \| null` | - | 受控按压状态；`undefined` 为非受控，`null` 按 `false` 处理 |
| `defaultValue` | `boolean` | `false` | 非受控初始值 |
| `onUpdateModelValue` | `(value: boolean) => void` | - | 请求切换时调用 |
| `disabled` | `boolean` | `false` | 禁用交互 |
| `name` | `string` | - | 存在时渲染视觉隐藏的原生 checkbox，仅按下时提交 |
| `required` | `boolean` | `false` | 传给隐藏原生输入 |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通内容或状态作用域函数 |

函数 children 参数：

```ts
{
  modelValue: boolean
  pressed: boolean
  state: 'on' | 'off'
  disabled: boolean
}
```

## 状态与交互

- 输出 `aria-pressed="true|false"` 与 `data-state="on|off"`；禁用时输出 `data-disabled=""`。
- 原生按钮通过 click 响应鼠标、Enter 与 Space；`asChild` 非按钮目标会由内部 keydown 处理 Enter/Space。
- 消费方 `onClick` 先运行；如果调用 `event.preventDefault()`，内部不再切换。
- `disabled` 在原生按钮上使用原生属性，在 `asChild` 非表单标签上转换为 `aria-disabled="true"`。
- 受控父组件拒绝更新时，Toggle 保持传入值，下一次请求仍会触发回调。

## 表单行为

传入 `name` 时，Toggle 会在按钮之外渲染一个同类节点之后的视觉隐藏原生 checkbox：

```tsx
<form>
  <Toggle aria-label="Bold" name="bold">B</Toggle>
  <button type="submit">提交</button>
</form>
```

- 隐藏输入 `type="checkbox"`，原生 `checked` 跟随 `modelValue`。
- 隐藏输入的 `value` 为当前布尔值的字符串形式（`"true"` / `"false"`），只在实际选中时参与表单提交。
- 该输入设置 `aria-hidden="true"` 与 `tabindex="-1"`，不重复进入无障碍树。

## `asChild`

```tsx
<Toggle asChild aria-label="Italic">
  <span class="toolbar-button">I</span>
</Toggle>
```

`asChild` 接受单个原生元素或自定义组件。class、style、事件、ARIA、ref 与 `scopedId` 会被合并：原生元素直接落到 DOM；自定义组件以 props 形式收到，需要由组件透传到自己的根元素。

## 与 ToggleGroup 的选择

`Toggle` 是独立双态按钮；组级单选/多选、roving focus 与组级禁用请使用 [ToggleGroup](/components/toggle-group)。在 Toolbar 中由 [ToolbarToggleGroup 与 ToolbarToggleItem](/components/toolbar) 提供组合语义，而不是把独立 Toggle 直接放进工具栏。
