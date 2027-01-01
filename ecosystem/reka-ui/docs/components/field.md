---
description: ActView 原生 Field：标签/控件/描述/错误关联、校验状态镜像、自定义同步/异步校验与 server errors。
---

# Field 字段 {#field}

Field 为单个表单字段提供可访问的标签、描述、错误与校验状态管理，并可与 `FormRoot` 协作。

:::demo Field：标签、描述与必填错误信息
demo/field/basic
:::

## 特性

- `FieldRoot` 生成字段 id，并协调 `FieldLabel` 的 `for`、`FieldControl` 的 `id` 与 `FieldError` / `FieldDescription` 的 `aria-describedby`。
- 将 `data-disabled`、`data-valid`、`data-invalid`、`data-dirty`、`data-touched`、`data-filled`、`data-focused` 镜像到各部件。
- 原生约束校验（`required`、`type` 等）+ 自定义 `validate(value, values)`，支持同步/异步函数与字符串或字符串数组错误。
- `validationMode`：`onSubmit`（默认，提交后转为随输入校验）、`onBlur`、`onChange`；`validationDebounceTime` 控制异步防抖。
- `invalid`、`dirty`、`touched` 可外部控制；`FieldError` 支持 `match`（`keyof ValidityState`、`boolean`）与 `forceMount`。
- 错误显示后会在编辑该字段时清除；新的 `errors` 对象或键值可重新显示。
- 函数 children 作用域：`FieldRoot` 为 `{ invalid, errors }`；`FieldValidity` 为 `{ validity, errors, error, value, initialValue }`。
- 提供 `name` 时，`FieldControl` 作为原生表单控件参与提交。

## 安装与导入

```tsx
import {
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldRoot,
  FieldValidity,
} from '@actview/reka-ui/field'
```

## 结构

```tsx
<FieldRoot name="email" required>
  <FieldLabel>Email</FieldLabel>
  <FieldControl type="email" />
  <FieldDescription>We never share it.</FieldDescription>
  <FieldError match="valueMissing">Email is required</FieldError>
</FieldRoot>
```

## API 摘要

### FieldRoot

`name`、`disabled`、`required`、`invalid`、`dirty`、`touched`、`validate`、`validationMode`、`validationDebounceTime`。

### FieldControl

默认渲染 `<input>`；支持 `as` / `asChild`、受控/非受控值、`defaultValue`、原生校验属性。上游 select/checkbox 等 pilot 控件接入 Field 的集成不在本包范围内。

### FieldError

默认渲染 `<div role="alert">` 或文本容器（以 `as` 覆盖）；支持 `match`、`forceMount` 与多消息列表。

### FieldValidity

提供函数 children 作用域与字段校验结果，便于自定义提示。

## 限制

- 当前固定上游版本的 `index.ts` 只导出 Root/Control/Label/Description/Error/Validity；没有 `FieldSet` / `FieldLegend`。
- `FormRoot` 只提供 ActView 可表达的提交、重置与校验语义，不复制 Vue 的 `useForm` / 表单库集成。
- SSR 时描述/错误的 `aria-describedby` 关联在客户端挂载后补齐（与上游行为一致）。
- 不承诺组件实例的 Reka expose 形状；`FieldRoot` 实例上提供 `validate()` 便于测试/程序化触发。
