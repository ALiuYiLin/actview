---
description: ActView 原生 Switch：role=switch、受控/非受控、Thumb 状态、Enter/Space 与表单隐藏输入。
---

# Switch 开关 {#switch}

Switch 在开启与关闭之间切换，使用 `role="switch"` 与 `aria-checked`。它与 Checkbox 的语义不同：Switch 更适合立即生效的开关设置，Checkbox 用于表单选择。

:::demo 受控 Switch：切换邮件通知
demo/switch/basic
:::

## 用法

```tsx
import { ref } from 'actview'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'

const enabled = ref(false)

<SwitchRoot
  aria-label="启用邮件通知"
  modelValue={enabled.value}
  onUpdateModelValue={(next) => {
    enabled.value = next === true
  }}
>
  <SwitchThumb />
</SwitchRoot>
```

## API

### SwitchRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `TrueValue \| FalseValue \| null` | - | 受控值；`undefined` 为非受控 |
| `defaultValue` | `TrueValue \| FalseValue` | `falseValue` | 非受控初始值 |
| `trueValue` | `TrueValue` | `true` | 开启状态对应的值 |
| `falseValue` | `FalseValue` | `false` | 关闭状态对应的值 |
| `onUpdateModelValue` | `(value) => void` | - | 请求切换时调用 |
| `disabled` | `boolean` | `false` | 禁用交互 |
| `id` | `string` | - | 可见控件 id |
| `value` | `string` | `'on'` | 原生隐藏 checkbox 提交的 value |
| `name` | `string` | - | 存在时渲染视觉隐藏原生 checkbox |
| `required` | `boolean` | `false` | 传给隐藏输入并输出 `aria-required` |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通内容或 `{ modelValue, checked }` 函数 children |

当前 `checked` 使用 `Object.is(modelValue, trueValue)` 判断；自定义 true/false 值适合字符串、数字等原始值，对象值请使用稳定引用或在父组件中归一化。

函数 children 参数：

```ts
{
  modelValue: TrueValue | FalseValue | null | undefined
  checked: boolean
}
```

### SwitchThumb

默认渲染 `<span>`，通过 Root Context 获得当前状态：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

输出 `data-state="checked|unchecked"` 与 `data-disabled`。

## 状态、键盘与样式

- Root 输出 `role="switch"`、`aria-checked`、`aria-required`、`data-state="checked|unchecked"`、`data-disabled`。
- 原生按钮由 click 响应鼠标与 Space；Enter 由组件在 keydown 中切换并阻止默认提交。
- `asChild` 非按钮目标：Enter 与 Space 都由内部处理；原生 input 目标不重复合成。
- 消费方 `onClick` / `onKeyDown` 先运行，`preventDefault()` 可阻止内部切换。
- `disabled` 在非表单 `asChild` 目标上转换为 `aria-disabled="true"`。
- 样式通常根据 `data-state` 移动 Thumb：

```css
.switch {
  position: relative;
  width: 44px;
  height: 24px;
  border: 0;
  border-radius: 999px;
  background: #cbd5e1;
}

.switch[data-state='checked'] {
  background: #2563eb;
}

.switch-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: white;
  transition: transform 150ms;
}

.switch[data-state='checked'] .switch-thumb {
  transform: translateX(20px);
}
```

## 表单行为

传入 `name` 时，Root 会在可见开关之外渲染一个视觉隐藏的原生 checkbox：

```tsx
<SwitchRoot
  aria-label="启用邮件通知"
  name="notifications"
  value="enabled"
  required
>
  <SwitchThumb />
</SwitchRoot>
```

- 原生输入使用 `type="checkbox"`、`name`、`value`、`checked={checked}`、`disabled` 与 `required`。
- 隐藏输入在未选中时不提交，选中时提交配置的 `value`（默认 `'on'`）。
- 输入设置 `aria-hidden="true"` 与 `tabindex="-1"`，不进入无障碍树或 Tab 顺序。

## 可访问性

- 始终为可见开关提供可读名称：`aria-label`、可见文本标签或通过 `id` 关联的 `<label>`。
- 仅使用视觉样式不够；Root 的 `role="switch"` 与 `aria-checked` 才是辅助技术的状态来源。
- 隐藏原生输入只服务表单提交与原生校验，不重复暴露为第二个可访问控件。
