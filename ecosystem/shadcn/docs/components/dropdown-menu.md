---
description: 点击触发器弹出的菜单。
---

# DropdownMenu 下拉菜单

点击触发器弹出的菜单。

:::demo 带分组、分隔符与快捷键的菜单。
demo/dropdown-menu/basic
:::

## 用法

```tsx
import { DropdownMenu, DropdownMenuPortal, DropdownMenuSub, DropdownMenuTrigger } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add dropdown-menu
```

## 导出

`DropdownMenu`、`DropdownMenuPortal`、`DropdownMenuSub`、`DropdownMenuTrigger`、`DropdownMenuContent`、`DropdownMenuItem`、`DropdownMenuGroup`、`DropdownMenuLabel`、`DropdownMenuSeparator`、`DropdownMenuCheckboxItem`、`DropdownMenuRadioGroup`、`DropdownMenuRadioItem`、`DropdownMenuItemIndicator`、`DropdownMenuSubTrigger`、`DropdownMenuSubContent`、`DropdownMenuArrow`、`DropdownMenuShortcut`

## 说明

触发器本身带基础按钮样式，也支持通过 `asChild` 组合自定义 `Button`、原生元素或其他自定义组件。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild` 与自定义组合等说明统一记录在[限制说明](/guide/limitations)。
