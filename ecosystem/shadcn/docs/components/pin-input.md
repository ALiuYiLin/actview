---
description: 分段验证码输入。
---

# PinInput 验证码输入

分段验证码输入。

:::demo 6 位验证码，中间显示分组分隔符。
demo/pin-input/basic
:::

## 用法

```tsx
import { PinInput, PinInputSlot, PinInputGroup, PinInputSeparator } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add pin-input
```

## 导出

`PinInput`、`PinInputSlot`、`PinInputGroup`、`PinInputSeparator`

## 说明

`PinInput` 使用 Reka 的 `modelValue` / `onUpdateModelValue`；`PinInputGroup` 与 `PinInputSeparator` 是纯展示包装。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
