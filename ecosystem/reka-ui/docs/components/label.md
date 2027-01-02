---
description: ActView 原生 Label：关联表单控件的标签，支持 for 与 asChild。
---

# Label 标签 {#label}

Label 渲染与表单控件关联的 `<label>`，主要用于提供可读名称与点击聚焦。它默认使用原生 `for` 属性，不封装额外的校验或表单状态。

:::demo Label 与输入框：点击标签聚焦输入框
demo/label/basic
:::

## 用法

```tsx
import { Label } from '@actview/reka-ui/label'

<div>
  <Label for="email">工作邮箱</Label>
  <input id="email" type="email" />
</div>
```

也可以让标签包裹控件：

```tsx
<Label>
  工作邮箱
  <input type="email" />
</Label>
```

## API

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `for` | `string` | - | 关联控件的 id |
| `as` | `string` | `'label'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | 节点 | - | 标签文本或内容 |

## 行为

- 默认渲染 `<label>`，将 `for` 等 DOM 属性透传到根元素。
- 双击标签（`event.detail > 1`）会阻止默认的文本选择；消费方 `onMouseDown` 先运行，若已调用 `preventDefault()` 则不再处理。
- 单次点击、键盘与焦点行为沿用原生 `<label>` 与关联控件。
- `asChild` 支持单个原生元素或自定义组件；自定义组件需要把收到的 props 透传到根元素。函数 children 仍可用于显式接收属性。

```tsx
<Label asChild>
  <span>自定义标签元素</span>
</Label>
```

## 可访问性

- `for` 应与目标控件的 `id` 一致，或通过包裹控件建立关联。
- 不要把 Label 当成提交按钮或表单字段状态容器；表单状态由具体控件管理。
- 与 `CheckboxRoot`、`SwitchRoot` 等自定义控件配合时，优先使用控件的 `aria-label`、可见文本标签，或通过 `for` + 控件 `id` 建立关联。
