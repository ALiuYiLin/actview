---
description: 下拉选择器。
---

# Select 选择器

下拉选择器。

:::demo 带分组、标签与选中指示的下拉选择。
demo/select/basic
:::

## 用法

```tsx
import { Select, SelectPortal, SelectTrigger, SelectValue } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add select
```

## 导出

`Select`、`SelectPortal`、`SelectTrigger`、`SelectValue`、`SelectIcon`、`SelectContent`、`SelectViewport`、`SelectGroup`、`SelectLabel`、`SelectItem`、`SelectItemText`、`SelectItemIndicator`、`SelectSeparator`、`SelectScrollUpButton`、`SelectScrollDownButton`、`SelectArrow`

## 说明

`SelectContent` 的 `position="popper"` 使用浮层定位；默认的 `item-aligned` 会对齐到触发器。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
