---
description: 悬停或聚焦时显示的提示。
---

# Tooltip 提示

悬停或聚焦时显示的提示。

:::demo 悬停或聚焦触发器显示提示。
demo/tooltip/basic
:::

## 用法

```tsx
import { TooltipProvider, TooltipPortal, Tooltip, TooltipTrigger } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add tooltip
```

## 导出

`TooltipProvider`、`TooltipPortal`、`Tooltip`、`TooltipTrigger`、`TooltipContent`、`TooltipArrow`

## 说明

使用组件时需要在外部或页面根部放置 `TooltipProvider`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
