---
description: ActView 原生 Checkbox：受控/非受控、indeterminate、自定义 true/false 值、Space 切换、disabled 与原生表单提交。
---

# Checkbox 复选框 {#checkbox}

Checkbox 在选中与未选中之间切换，也支持不确定状态 `indeterminate`。当前实现包含 Root 与 Indicator，不包含 CheckboxGroup。

:::demo 受控复选框：点击切换，modelValue 变化会同步显示
demo/checkbox-basic
:::

## 特性

- 受控与非受控；父组件拒绝更新时不会偷偷改变受控状态。
- `trueValue` / `falseValue` 支持任意自定义值，按结构比较。
- `indeterminate` 状态，视觉 indicator 只在选中或不确定时渲染（或由 `forceMount` 保留）。
- Space 切换，Enter 不切换；`asChild` 非按钮目标会补充键盘处理。
- `disabled`、`required`、`name`、`value` 与原生表单提交。
- 原生按钮默认 `type="button"`，`asChild` 合并单个原生元素。

## 安装与导入

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

```tsx
import {
  CheckboxIndicator,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'
```

## 结构

```tsx
<CheckboxRoot aria-label="接受条款">
  <CheckboxIndicator>✓</CheckboxIndicator>
</CheckboxRoot>
```

`CheckboxRoot` 的函数 children 可以获得 `modelValue` 与 `state`：

```tsx
<CheckboxRoot aria-label="接受条款">
  {({ state }) => (
    <CheckboxIndicator>
      {state === 'indeterminate' ? '–' : '✓'}
    </CheckboxIndicator>
  )}
</CheckboxRoot>
```

`state` 为 `true | false | 'indeterminate'`；在 `data-state` 属性上分别序列化为 `"checked" | "unchecked" | "indeterminate"`。

## API

### CheckboxRoot

默认渲染 `<button role="checkbox">`，并持有值、状态与 Indicator 上下文。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `TrueValue \| FalseValue \| 'indeterminate' \| null` | - | 受控值；`undefined` 表示非受控 |
| `defaultValue` | `TrueValue \| FalseValue \| 'indeterminate'` | `falseValue` | 非受控初始值 |
| `onUpdateModelValue` | `(value: TrueValue \| FalseValue \| 'indeterminate') => void` | - | 请求变化时调用 |
| `trueValue` | `TrueValue` | `true` | 选中时使用的值 |
| `falseValue` | `FalseValue` | `false` | 未选中时使用的值 |
| `disabled` | `boolean` | `false` | 禁用交互 |
| `required` | `boolean` | `false` | 标记必填并传给隐藏原生输入 |
| `name` | `string` | - | 表单字段名；存在时渲染隐藏原生 checkbox |
| `value` | `unknown` | `'on'` | 提交的字符串值 |
| `id` | `string` | 自动生成 | 可见控件的 id |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个原生子元素 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通内容或 `{ modelValue, state }` 函数 children |

设置 `role="checkbox"`、`aria-checked`（不确定时为 `"mixed"`）、`aria-required`、`aria-disabled`、`data-state`、`data-disabled` 与 `disabled`（若为原生表单标签）。非表单标签和 `asChild` 非控件会把禁用转换为 `aria-disabled`。

### CheckboxIndicator

选中或不确定时渲染的指示器，默认 `<span>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个原生子元素 |
| `forceMount` | `boolean` | `false` | 未选中时也保留节点（可见性由消费方控制） |

设置 `data-state`、`data-disabled` 与 `pointer-events: none`。默认情况下关闭时先把 `data-state` 变为 `unchecked`，等待 CSS 退出动画后再卸载。

### 隐藏表单输入

当传入 `name` 时，`CheckboxRoot` 还会渲染一个视觉隐藏的原生 `<input type="checkbox">` 作为同级节点，以便表单提交。默认值为 `'on'`，可用 `value` 修改。该输入设置 `aria-hidden="true"`、`tabindex="-1"`，不会重复进入无障碍树；`required` 与 `disabled` 也会传给原生输入。

```tsx
<form>
  <CheckboxRoot
    aria-label="接受条款"
    name="terms"
    value="accepted"
  >
    <CheckboxIndicator>✓</CheckboxIndicator>
  </CheckboxRoot>
  <button type="submit">提交</button>
</form>
```

## 状态与样式

```css
.checkbox[data-state='checked'],
.checkbox[data-state='indeterminate'] {
  background: var(--accent);
}

.checkbox-indicator {
  pointer-events: none;
}
```

`CheckboxRoot` 的 `disabled` 会阻止点击和键盘切换；`asChild` 非按钮目标没有浏览器原生的 Space 点击行为，仍会通过 `aria-disabled` 暴露禁用状态，并由内部处理器处理点击与键盘切换。

## 示例

### 不确定状态

`indeterminate` 是受控值，不是单纯视觉状态。示例用 ref 在不确定与布尔值之间切换，并提供按钮恢复不确定状态。

:::demo indeterminate 状态与受控值：点击切换，按钮恢复 'indeterminate'
demo/checkbox-indeterminate
:::

### 自定义 true/false 值

`trueValue` 与 `falseValue` 可以使用字符串、数字或可结构比较的对象。示例使用 `'yes'` / `'no'`。

:::demo 自定义 trueValue / falseValue 值
demo/checkbox-custom-values
:::

### 受控与非受控

```tsx
import { ref } from 'actview'

const accepted = ref(false)

<CheckboxRoot
  aria-label="接受条款"
  modelValue={accepted.value}
  onUpdateModelValue={(next) => {
    accepted.value = next === true
  }}
>
  <CheckboxIndicator>✓</CheckboxIndicator>
</CheckboxRoot>
```

不传 `modelValue` 时为非受控，组件使用内部状态并仍然调用 `onUpdateModelValue`；可通过 `defaultValue` 指定初始值。受控时如果父组件不更新传入值，本地保持旧值，下一次请求仍会回调。

## 可访问性

- 可见控件必须具有可读名称：可见文本标签、`aria-label` 或其它关联标签。
- `aria-checked="mixed"` 表示不确定状态；`Space` 从不确定切换到 `trueValue`，再按一次切换到 `falseValue`。
- `Enter` 不会切换；`Space` 在原生按钮上由浏览器触发 click，在非按钮 `asChild` 目标上由库补充 keydown 处理。
- 隐藏原生输入使用 `aria-hidden`，不会产生重复的可访问控件。

完整的焦点与键盘说明见[可访问性](/guide/accessibility)；与 Reka UI 的 API 差异见[与 Reka UI 的差异](/guide/differences)。

## 当前限制

`CheckboxGroupRoot` 与 `parent` / `allValues` / `max` 等分组语义尚未实现；当前只有单复选框 Root 与 Indicator。
