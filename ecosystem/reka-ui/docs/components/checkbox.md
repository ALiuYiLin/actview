---
description: ActView 原生 Checkbox 与 CheckboxGroup：受控/非受控、indeterminate、自定义值、父级全选、max、roving focus 与表单提交。
---

# Checkbox 复选框 {#checkbox}

Checkbox 在选中与未选中之间切换，也支持不确定状态 `indeterminate`。`CheckboxGroupRoot` 管理值数组，并可通过 `parent` 复选框汇总全部值。

:::demo 受控复选框：点击切换，modelValue 变化会同步显示
demo/checkbox/basic
:::

## 特性

- 受控与非受控；父组件拒绝更新时不会偷偷改变受控状态。
- `trueValue` / `falseValue` 支持任意自定义值，按结构比较。
- `indeterminate` 状态，视觉 indicator 只在选中或不确定时渲染（或由 `forceMount` 保留）。
- Space 切换，Enter 不切换；`asChild` 非按钮目标会补充键盘处理。
- `disabled`、`required`、`name`、`value` 与原生表单提交。
- `CheckboxGroupRoot`：值数组、`allValues` 父子汇总、`max` 上限、roving focus 与结构化表单字段。
- 原生按钮默认 `type="button"`，`asChild` 合并单个子元素或自定义组件。

## 安装与导入

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

```tsx
import {
  CheckboxGroupRoot,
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

分组选择使用同族子路径：

```tsx
<CheckboxGroupRoot name="tags" defaultValue={['a']}>
  <CheckboxRoot value="a" aria-label="A" />
  <CheckboxRoot value="b" aria-label="B" />
</CheckboxGroupRoot>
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
| `disabled` | `boolean` | `false` | 禁用交互；在组内与 group.disabled 取或 |
| `required` | `boolean` | `false` | 独立使用时标记必填并传给隐藏原生输入 |
| `parent` | `boolean` | `false` | 在 `CheckboxGroupRoot` 中作为父级汇总复选框 |
| `name` | `string` | - | 独立使用的表单字段名；组内由 Group 统一处理 |
| `value` | `unknown` | `'on'` | 独立使用时提交值；组内表示该项的值 |
| `id` | `string` | 自动生成 | 可见控件的 id |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通内容或 `{ modelValue, state }` 函数 children；组内 `modelValue` 跟随组状态 |

设置 `role="checkbox"`、`aria-checked`（不确定时为 `"mixed"`）、`aria-required`、`aria-disabled`、`data-state`、`data-disabled` 与 `disabled`（若为原生表单标签）。非表单标签和 `asChild` 非控件会把禁用转换为 `aria-disabled`。

在组内时，选中由组的 `modelValue` 数组和本项 `value` 决定；本项的 `modelValue`、`trueValue` / `falseValue` 与 `onUpdateModelValue` 不负责组状态。组回调收到完整数组。

### CheckboxGroupRoot

默认渲染 `<div>`，用值数组管理一组 Checkbox。根元素不额外设置 `role`；需要分组语义时请用 `fieldset` / `legend` 包裹或提供外部可读标题。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `any[]` | - | 受控的选中值数组 |
| `defaultValue` | `any[]` | `[]` | 非受控初始值 |
| `onUpdateModelValue` | `(value: any[]) => void` | - | 请求变化时调用，收到新数组 |
| `disabled` | `boolean` | `false` | 禁用整组并禁用隐藏表单输入 |
| `required` | `boolean` | `false` | 空组时提供 required 隐藏输入以触发表单校验 |
| `name` | `string` | - | 表单字段名；按值数组输出隐藏 text 输入 |
| `rovingFocus` | `boolean` | `true` | 是否启用组内 roving tabindex |
| `orientation` | `'horizontal' \| 'vertical'` | 未指定 | roving 方向键轴；未指定时接受两个轴 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `loop` | `boolean` | `false` | roving 到达边界后是否循环 |
| `max` | `number \| null` | - | 最多选中的数量；阻止新增，不阻止取消 |
| `allValues` | `any[]` | - | `parent` 汇总的全部值，需覆盖组内可用值 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue }` 函数 children |

设置 `dir`；启用 roving 时由共享 roving 根设置 `data-orientation`。无 `role="group"`，请通过页面结构提供名称。

#### 子项与父级

- 非 `parent` 子项注册 `{ value, disabled, id }`；其 `value` 与组的数组按结构比较。
- `parent` 子项（需放在组内）不提交自己的值。它根据 `allValues` 与当前数组计算 `aria-checked`：全部选中为 `true`，部分为 `"mixed"`，没有为 `false`。`allValues` 必须显式传入。
- 点击父级会勾选所有可用项，最多达到 `max`；已禁用的子项保持原值。父级已为 `true` 时点击会清除可用值，即使已达到 `max` 也可以清除。禁用项的值不会被父级移除。
- 组达到 `max` 后，未选中子项保持原生可聚焦（不设置原生 disabled / `data-disabled`），只设置 `aria-disabled="true"`；已选中项仍可取消。点击或 Space 在达到上限时不会再增加。
- 父级设置 `aria-controls`，列出当前 `allValues` 中已注册子项的 `id`；没有自定义 id 时使用自动生成 id。

#### Roving 与表单

- `rovingFocus` 默认开启；组的初始 tab stop 是第一个可用子项（如果父级在 DOM 首位，父级也可以成为 tab stop），**不随选中状态改变**。方向键、Home/End/PageUp/PageDown 在可用项间移动；禁用项被跳过。
- `rovingFocus={false}` 时每个子项都是正常的按钮 Tab stop，不接管方向键。
- `name` 存在时，组根为数组中的每个值输出隐藏 text 输入：标量数组使用 `name[index]`，对象数组使用 `name[index][key]`；组内 CheckboxRoot 自己的 `name` 不生成重复输入。
- `required` 且数组为空时，组根额外渲染一个 required 的隐藏 text 输入（有 `name` 时使用该名称，否则名称为空），供表单原生校验使用。
- 隐藏输入设置 `aria-hidden="true"`、`tabindex="-1"`，不会产生第二个可访问控件。`disabled` 时这些输入也带 `disabled`，不参与提交。

### CheckboxIndicator

选中或不确定时渲染的指示器，默认 `<span>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `forceMount` | `boolean` | `false` | 未选中时也保留节点（可见性由消费方控制） |

设置 `data-state`、`data-disabled` 与 `pointer-events: none`。默认情况下关闭时先把 `data-state` 变为 `unchecked`，等待 CSS 退出动画后再卸载。

### 隐藏表单输入

**独立使用时**，传入 `name` 的 `CheckboxRoot` 会渲染一个视觉隐藏的原生 `<input type="checkbox">` 作为同级节点。默认值为 `'on'`，可用 `value` 修改；输入设置 `aria-hidden="true"`、`tabindex="-1"`，`required` 与 `disabled` 也会传给它。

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

**在 `CheckboxGroupRoot` 中**，子项的隐藏输入被组根替代：组根依据 `modelValue` 数组输出 `<input type="text">`，字段名使用 `name[index]`；对象数组使用 `name[index][key]`。因此下面的组会提交 `tags[0]=a`：

```tsx
<form>
  <CheckboxGroupRoot name="tags" defaultValue={['a']}>
    <CheckboxRoot value="a" aria-label="A" />
    <CheckboxRoot value="b" aria-label="B" />
  </CheckboxGroupRoot>
</form>
```

`required` 且空组时还会输出一个 required 的隐藏 text 输入以触发表单校验。组内子项即使声明了 `name` 也不会再次生成输入；禁用组会禁用所有隐藏输入并且不提交。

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
demo/checkbox/indeterminate
:::

### 自定义 true/false 值

`trueValue` 与 `falseValue` 可以使用字符串、数字或可结构比较的对象。示例使用 `'yes'` / `'no'`。

:::demo 自定义 trueValue / falseValue 值
demo/checkbox/custom-values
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

### 分组选择与父级全选

下面的示例使用受控数组与 `allValues` 父级复选框：父级显示混合状态，点击后选择全部值，再次点击清除可用值。`CheckboxGroupRoot` 自身不提供样式，字段集与标题由消费方提供。

:::demo CheckboxGroup：父级全选、混合状态与数组值
demo/checkbox/group
:::

## 可访问性

- 可见控件必须具有可读名称：可见文本标签、`aria-label` 或其它关联标签。
- `aria-checked="mixed"` 表示不确定状态；`Space` 从不确定切换到 `trueValue`，再按一次切换到 `falseValue`。
- `Enter` 不会切换；`Space` 在原生按钮上由浏览器触发 click，在非按钮 `asChild` 目标上由库补充 keydown 处理。
- 隐藏原生输入使用 `aria-hidden`，不会产生重复的可访问控件。
- 组内每个子项也必须提供可读名称；组本身没有隐式 `role`，建议使用 `fieldset` + `legend` 或带标题的容器。
- 父级 `parent` 复选框的 `aria-checked="mixed"` 和 `aria-controls` 帮助辅助技术理解汇总关系；`allValues` 必须与实际子项值一致。
- 达到 `max` 的未选中项使用 `aria-disabled="true"` 但仍可聚焦，避免键盘用户无法发现剩余选项；不要只靠禁用颜色表达。

完整的焦点与键盘说明见[可访问性](/guide/accessibility)；与 Reka UI 的 API 差异见[与 Reka UI 的差异](/guide/differences)。

## 当前限制

- 不提供 `CheckboxGroup` 的默认子项渲染封装；需要显式编写 CheckboxRoot，并放置在同一 `CheckboxGroupRoot` 内。
- `CheckboxGroupRoot` 不自动设置 `role="group"`，也不提供 Field / agent 集成。
- 组内单项的 `modelValue` / `trueValue` / `falseValue` 与 `onUpdateModelValue` 不参与组状态；请只通过组值读写。
- `allValues` 需要消费方显式提供；父级复选框不会从子项自动推导全部值。
- `required` 只提供原生表单校验用的隐藏输入；不会为每个子项自动设置 `aria-required`。
