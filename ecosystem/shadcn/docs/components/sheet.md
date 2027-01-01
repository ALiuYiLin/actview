---
description: 从屏幕边缘滑出的面板。
---

# Sheet 抽屉面板

从屏幕边缘滑出的面板。

:::demo 右侧抽屉面板。
demo/sheet/basic
:::

## 用法

```tsx
import { Sheet, SheetPortal, SheetTrigger, SheetClose } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add sheet
```

## 导出

`Sheet`、`SheetPortal`、`SheetTrigger`、`SheetClose`、`SheetOverlay`、`SheetTitle`、`SheetDescription`、`SheetContent`、`SheetHeader`、`SheetFooter`

## 说明

`SheetContent` 支持 `side="top" | "right" | "bottom" | "left"`；外观由主题 CSS 提供。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
