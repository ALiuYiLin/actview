---
description: 二选一或不确定态的勾选框。
---

# Checkbox 复选框

二选一或不确定态的勾选框。

:::demo 默认选中与未选中状态。
demo/checkbox/basic
:::

## 用法

```tsx
import { Checkbox, CheckboxIndicator } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add checkbox
```

## 导出

`Checkbox`、`CheckboxIndicator`

## 说明

使用 `modelValue` / `defaultValue`，变化时触发 `onUpdateModelValue`。指示器只在选中时渲染。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
