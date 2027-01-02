---
description: 右键弹出的菜单。
---

# ContextMenu 上下文菜单

右键弹出的菜单。

:::demo 在指定区域右键打开菜单。
demo/context-menu/basic
:::

## 用法

```tsx
import { ContextMenu, ContextMenuPortal, ContextMenuSub, ContextMenuTrigger } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add context-menu
```

## 导出

`ContextMenu`、`ContextMenuPortal`、`ContextMenuSub`、`ContextMenuTrigger`、`ContextMenuContent`、`ContextMenuItem`、`ContextMenuGroup`、`ContextMenuLabel`、`ContextMenuSeparator`、`ContextMenuCheckboxItem`、`ContextMenuRadioGroup`、`ContextMenuRadioItem`、`ContextMenuItemIndicator`、`ContextMenuSubTrigger`、`ContextMenuSubContent`、`ContextMenuArrow`、`ContextMenuShortcut`

## 说明

触发器支持 `asChild`，可以接受单个原生元素或自定义组件；自定义组件需要把合并后的属性透传到根元素。详细限制见限制说明。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild` 的剩余限制与组件差异统一记录在[限制说明](/guide/limitations)。
