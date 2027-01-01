---
description: 需要用户确认的模态对话框，点击遮罩不会关闭。
---

# AlertDialog 确认对话框

需要用户确认的模态对话框，点击遮罩不会关闭。

:::demo 点击按钮打开确认框。
demo/alert-dialog/basic
:::

## 用法

```tsx
import { AlertDialog, AlertDialogPortal, AlertDialogTrigger, AlertDialogOverlay } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add alert-dialog
```

## 导出

`AlertDialog`、`AlertDialogPortal`、`AlertDialogTrigger`、`AlertDialogOverlay`、`AlertDialogContent`、`AlertDialogTitle`、`AlertDialogDescription`、`AlertDialogAction`、`AlertDialogCancel`、`AlertDialogHeader`、`AlertDialogFooter`

## 说明

确认操作自动关闭对话框；取消、Escape 与焦点恢复由 Reka UI 提供。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
