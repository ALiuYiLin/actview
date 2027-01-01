---
description: 自定义滚动条区域。
---

# ScrollArea 滚动区域

自定义滚动条区域。

:::demo 固定高度的可滚动列表。
demo/scroll-area/basic
:::

## 用法

```tsx
import { ScrollArea, ScrollAreaViewport, ScrollAreaScrollbar, ScrollAreaThumb } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add scroll-area
```

## 导出

`ScrollArea`、`ScrollAreaViewport`、`ScrollAreaScrollbar`、`ScrollAreaThumb`、`ScrollAreaCorner`

## 说明

滚动行为由 Reka UI 提供；需要为根元素设置高度才能出现滚动条。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
