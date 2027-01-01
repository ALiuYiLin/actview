---
description: ActView 原生 RadioGroup：radiogroup/radio 语义、roving tabindex、方向键自动选中、RTL、禁用跳过、Indicator 与隐藏表单输入。
---

# RadioGroup 单选组 {#radio-group}

RadioGroup 在一组互斥选项中选择一个值。它由 Root、Item 与 Indicator 组成，默认使用 roving tabindex 让 Tab 键只进入当前项，并以方向键在组内移动。

:::demo 付款方式单选组：方向键聚焦即选中
demo/radio-group/basic
:::

## 特性

- `modelValue` / `defaultValue` / `onUpdateModelValue`，支持任意标量或结构比较的值。
- `role="radiogroup"` 与 `role="radio"`，Item 自动设置 `aria-checked`、`data-state`。
- roving tabindex：已选项是唯一的 `0` tab stop；没有选中项时第一个可用项获得 `0`。
- 方向键移动焦点时自动选中目标；Home/End/PageUp/PageDown 移到首尾。
- 支持水平/垂直方向、RTL、`loop`（默认开启）、禁用跳过和受控拒绝更新。
- `RadioGroupIndicator` 按选中状态挂载/卸载，支持 `forceMount` 与退出动画等待。
- Root 有 `name` 时输出视觉隐藏的表单输入；Root/Item 的 `required` 与 `disabled` 同步到表单语义。

## 安装与导入

```tsx
import {
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
} from '@actview/reka-ui/radio-group'
```

## 结构

```tsx
<RadioGroupRoot defaultValue="card" aria-label="付款方式">
  <RadioGroupItem value="card" id="pay-card">
    <RadioGroupIndicator />
  </RadioGroupItem>
  <label for="pay-card">信用卡</label>
</RadioGroupRoot>
```

## API

### RadioGroupRoot

默认渲染 `<div>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `any` | - | 受控的选中值 |
| `defaultValue` | `any` | - | 非受控初始值 |
| `onUpdateModelValue` | `(value: any) => void` | - | 选中值变化时调用 |
| `disabled` | `boolean` | `false` | 禁用整组 |
| `required` | `boolean` | `false` | 必填；Root、Item 与隐藏输入都会得到对应标记 |
| `name` | `string` | - | 表单字段名；存在时渲染隐藏 text 输入 |
| `orientation` | `'horizontal' \| 'vertical'` | 未指定 | 方向键轴；未指定时同时接受两个轴 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `loop` | `boolean` | `true` | 到达边界后循环 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue }` 函数 children |

Root 设置 `role="radiogroup"`、`aria-orientation`（指定方向时）、`aria-disabled`、`aria-required`、`data-disabled`、`dir` 与 `data-orientation`（指定方向时）。`aria-required` 为真时，Item 也会继承 `required` 语义。

### RadioGroupItem

默认渲染 `<button type="button" role="radio">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `any` | - | 选中时写回 Root 的值；建议提供并在组内唯一 |
| `disabled` | `boolean` | `false` | 禁用本项 |
| `required` | `boolean` | `false` | 本项必填；与 Root 的 `required` 取或 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ checked, disabled, required }` 函数 children |

Item 设置 `role="radio"`、`aria-checked`、`aria-required`、`data-state="checked|unchecked"`、`data-disabled` 与原生 `disabled`（非表单目标转为 `aria-disabled`）。

点击选中当前项；消费方 `onClick` 先执行，调用 `event.preventDefault()` 可以取消选择。原生按钮的 Enter 被阻止，Space 由浏览器触发点击；非按钮 `asChild` 目标由组件补充 Space 处理。方向键只移动焦点；焦点到达目标时自动选中。

### RadioGroupIndicator

默认渲染 `<span>`，只在选中时渲染；未选中时在退出动画完成后卸载。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 未选中时也保留节点 |
| `as` / `asChild` | `string` / `boolean` | `'span'` / `false` | 渲染方式 |

设置 `data-state` 与 `data-disabled`。它只是视觉指示器，不承担可访问名称。

## 键盘与表单

| 操作 | 行为 |
| --- | --- |
| `Tab` | 只进入当前选中项的 tab stop；没有选中项时进入第一个可用项 |
| 方向键 | 聚焦并选中相邻可用项；到达边界时按 `loop` 决定是否循环 |
| `Home` / `End` / `PageUp` / `PageDown` | 聚焦并选中第一个/最后一个可用项 |
| `Space` | 选中当前项；原生按钮由浏览器触发 click |
| `Enter` | 阻止默认激活，不改变选择 |

禁用项从 roving 导航中移除，`Root` 禁用时整组项不参与 Tab 顺序。受控父组件拒绝新值时保持传入值，下一次请求仍会回调：

```tsx
const value = ref('card')

<RadioGroupRoot
  modelValue={value.value}
  onUpdateModelValue={(next) => {
    value.value = String(next)
  }}
>
  {/* items */}
</RadioGroupRoot>
```

Root 带 `name` 时渲染一个或多个视觉隐藏的 `<input type="text">` 作为同级节点，带 `aria-hidden="true"` 与 `tabindex="-1"`。标量值作为 `name=value` 提交；数组与对象按 `name[index]` / `name[key]` 展开，与 Root 的值保持同步。`required` 在没有可提交值时提供可校验的 required 输入；禁用组的隐藏输入也带 `disabled`，不参与提交。

## 可访问性

- 为 `RadioGroupRoot` 提供可读名称，例如 `aria-label`、`aria-labelledby`，或用 `fieldset` / `legend` 包裹。
- 每个 Item 都需要可读名称：关联 `<label for>`、可见文本或 `aria-label`。`aria-checked` 才是选中状态的语义来源。
- 把 `RadioGroupIndicator` 设为纯视觉元素并避免吞掉点击；示例把它放在按钮内部并由 Item 负责交互。
- 用 `data-state`、`aria-checked` 与 `:focus-visible` 提供高对比的选中与焦点样式，不要仅靠颜色区分。

另导出 `useRadioGroupContext` 与 `useRadioGroupItemContext` 供自定义部件组合。完整的 ARIA 与焦点表见[可访问性](/guide/accessibility)。

## 当前限制

- 不导出独立的 `Radio` 部件；请使用 `RadioGroupItem` 与 `RadioGroupRoot`。
- Indicator 使用 `usePresence` 等待退出动画；`forceMount` 只控制渲染，不自动切换视觉样式。
- 不提供 Field 集成、Reka 的 agent 注册 API 或 `value` 缺失时的开发期校验；请提供唯一值。
