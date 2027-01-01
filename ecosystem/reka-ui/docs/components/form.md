---
description: ActView 原生 Form：原生 submit 校验、首个无效字段聚焦、字段值收集、server errors 与 reset。
---

# Form 表单 {#form}

Form 在 `FieldRoot` 之上提供表单级校验、提交、重置与 server errors。

:::demo Form：空字段提交会聚焦第一个无效控件，成功后显示字段值
demo/form/basic
:::

## 特性

- 渲染 `<form novalidate>`，由内部统一校验所有字段后决定是否阻止原生提交。
- 提交失败时按文档顺序聚焦第一个无效控件。
- 校验通过后调用 `onSubmit(event)`；若提供 `onFormSubmit`，则阻止原生提交并调用 `(values, event)`，`values` 包含所有具名字段。
- `validationMode` 下传给子 `FieldRoot`（字段级配置优先）。
- `errors` 支持 `Record<string, string | string[]>` server errors，并在用户编辑对应字段或提供新错误对象后清除。
- `onReset` 在重置字段后调用；实例上提供 `validate(name?)`。

## 安装与导入

```tsx
import { FormRoot } from '@actview/reka-ui/form'
```

## 结构

```tsx
<FormRoot onFormSubmit={(values) => console.log(values)}>
  <FieldRoot name="email" required>
    <FieldLabel>Email</FieldLabel>
    <FieldControl type="email" />
    <FieldError match="valueMissing">Email is required</FieldError>
  </FieldRoot>
  <button type="submit">Submit</button>
</FormRoot>
```

## API

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `errors` | `Record<string, string \| string[]>` | server 端错误 |
| `validationMode` | `'onSubmit' \| 'onBlur' \| 'onChange'` | 表单默认校验时机 |
| `onSubmit` | `(event: SubmitEvent) => void` | 校验通过后的原生提交回调 |
| `onFormSubmit` | `(values, event) => void` | 收集值并阻止原生提交 |
| `onReset` | `(event: Event) => void` | 重置后回调 |

## 限制

- 只覆盖 ActView 可表达的校验与提交语义，不复制 Vue 专属集成。
- `errors` 仅匹配 `FieldRoot` 的 `name`；无名控件不会进入 `onFormSubmit` 收集结果。
- 异步 `validate` 在 `onSubmit` 模式下不会阻止同步原生提交（与上游一致）。
