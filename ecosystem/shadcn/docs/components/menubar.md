---
description: 顶部菜单栏。
---

# Menubar 菜单栏

顶部菜单栏。

:::demo 文件、编辑与视图菜单。
demo/menubar/basic
:::

## 用法

```tsx
import { Menubar, MenubarMenu, MenubarPortal, MenubarSub } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add menubar
```

## 导出

`Menubar`、`MenubarMenu`、`MenubarPortal`、`MenubarSub`、`MenubarTrigger`、`MenubarContent`、`MenubarItem`、`MenubarGroup`、`MenubarLabel`、`MenubarSeparator`、`MenubarCheckboxItem`、`MenubarRadioGroup`、`MenubarRadioItem`、`MenubarItemIndicator`、`MenubarSubTrigger`、`MenubarSubContent`、`MenubarArrow`、`MenubarShortcut`

## 说明

每个菜单使用 `MenubarMenu` 包裹，并为子菜单提供 `value`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
