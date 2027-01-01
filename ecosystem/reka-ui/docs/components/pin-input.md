---
description: ActView 原生 PinInput：逐格输入、粘贴、键盘导航、OTP/密码模式、隐藏表单值。
---

# PinInput 验证码输入 {#pin-input}

PinInput 提供一组逐格输入框，支持输入、粘贴、键盘导航、OTP 与密码模式。

:::demo PinInput：4 位验证码，逐格输入与回退
demo/pin-input/basic
:::

## 特性

- 逐格输入、自动前进；粘贴时可从当前格或满长度从头分配。
- Backspace/Delete：已填时仅清空；为空时回退并清空上一格。
- 方向键、Home/End 导航并尊重 `dir`；OTP 模式下点击/聚焦首个空格会重定向。
- `type="text" | "number"` 数字过滤；数字模式下模型值为 `number`，清空格为显式 `undefined`，`0` 有效。
- `mask` 密码模式、`otp` 自动完成 `one-time-code`、`requireComplete` 自定义有效性。
- 提供 `name` 时渲染隐藏原生输入提交拼接值；支持 `required`、`disabled`。
- 函数 children 作用域为 `{ modelValue }`。

## 安装与导入

```tsx
import { PinInputInput, PinInputRoot } from '@actview/reka-ui/pin-input'
```

## 结构

```tsx
<PinInputRoot otp name="pin" defaultValue={['', '', '', '']}>
  {[0, 1, 2, 3].map((index) => (
    <PinInputInput key={index} index={index} />
  ))}
</PinInputRoot>
```

## API

### PinInputRoot

`modelValue` / `defaultValue`、`placeholder`、`mask`、`otp`、`requireComplete`、`type`、`dir`、`disabled`、`id`、`name`、`required`、`onUpdateModelValue`、`onComplete`。

### PinInputInput

`index` 必填，用于把输入框与模型下标绑定；支持 `as` / `asChild` 与原生输入属性。

## 限制

- 当前固定上游导出版本只包含 `PinInputRoot` 与 `PinInputInput`，没有 `PinInputSeparator`。
- 隐藏提交输入的值在客户端挂载后同步；SSR 输出逐格输入值但不保证隐藏输入已拼接。
- 未实现 `ConfigProvider` 全局 `dir` 继承。
