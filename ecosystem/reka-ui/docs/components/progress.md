---
description: ActView 原生 Progress：进度 role、aria 数值、indeterminate、校验与 Indicator 状态。
---

# Progress 进度 {#progress}

Progress 由 Root 与 Indicator 组成。Root 暴露 `role="progressbar"` 及数值 ARIA，Indicator 只负责根据当前进度渲染视觉条。

:::demo 受控进度：增减数值并观察 loading / complete 状态
demo/progress/basic
:::

## 用法

```tsx
import {
  ProgressIndicator,
  ProgressRoot,
} from '@actview/reka-ui/progress'

<ProgressRoot modelValue={40} max={100}>
  <ProgressIndicator />
</ProgressRoot>
```

## API

### ProgressRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| null` | - | 当前值；`null` / `undefined` 表示 indeterminate |
| `max` | `number` | `100` | 最大值，必须大于 0 |
| `getValueLabel` | `(value, max) => string \| undefined` | 四舍五入百分比 | 生成默认 `aria-label`；可由用户传入 `aria-label` 覆盖 |
| `getValueText` | `(value, max) => string \| undefined` | - | 生成 `aria-valuetext` |
| `onUpdateModelValue` | `(value) => void` | - | 值变化或非法值被纠正时调用 |
| `onUpdateMax` | `(max: number) => void` | - | 非法 max 回退为 100 时调用 |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 内容或 `{ modelValue }` 函数 children |

Root 输出：

- `role="progressbar"`
- `aria-valuemin="0"`、`aria-valuemax`、数字时的 `aria-valuenow`
- `aria-valuetext`、`aria-label`
- `data-state="indeterminate | loading | complete"`（空值、0..max 且不等于 max、等于 max）
- `data-value`（有数字时）与 `data-max`

### ProgressIndicator

默认渲染 `<div>`，读取 Root 上下文，输出 `data-state`、`data-value`、`data-max`。它不设置 `role`，数值语义由 Root 提供。

```tsx
<ProgressIndicator style={{ width: '40%' }} />
```

## 校验与状态

- 非法 `max`（非数字、`NaN`、`<= 0`）会输出错误并回退为 `100`，同时触发 `onUpdateMax(100)`。
- 非法值（非数字、`NaN`、小于 0、大于 max）会输出错误并规范化成 `null`，同时触发 `onUpdateModelValue(null)`。
- 状态由校验后的值决定：`null` / `undefined` 是 indeterminate；`value === max` 是 complete；其余是 loading。
- 校正后的值会回传给受控父组件；如果父组件拒绝，显示仍按校验后的规范化值计算。
- 无障碍名称优先使用用户传入的 `aria-label`，否则使用 `getValueLabel` 的默认百分比。

## 样式示例

```css
.progress {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: #e5e7eb;
}

.progress-indicator {
  height: 100%;
  background: #2563eb;
  transition: width 160ms ease;
}
```

Indicator 的宽度由消费方根据当前值和布局决定；库只负责状态与 ARIA。
