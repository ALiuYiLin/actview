---
description: 可输入过滤的选择器。
---

# Combobox 组合框

可输入过滤的选择器。

:::demo 输入关键字过滤并选择水果。
demo/combobox/basic
:::

## 用法

```tsx
import { Combobox, ComboboxPortal, ComboboxAnchor, ComboboxInput } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add combobox
```

## 导出

`Combobox`、`ComboboxPortal`、`ComboboxAnchor`、`ComboboxInput`、`ComboboxTrigger`、`ComboboxContent`、`ComboboxViewport`、`ComboboxEmpty`、`ComboboxGroup`、`ComboboxLabel`、`ComboboxItem`、`ComboboxItemIndicator`、`ComboboxSeparator`、`ComboboxArrow`、`ComboboxCancel`

## 说明

基于 Reka UI Combobox，过滤与键盘导航由底座处理。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
