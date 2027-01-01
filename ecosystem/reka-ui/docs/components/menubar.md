---
description: ActView 原生 Menubar：顶部菜单栏、roving focus、方向键切换、共享 Menu 与子菜单。
---

# Menubar 菜单栏 {#menubar}

Menubar 横向排列多个菜单，使用 roving focus 在触发器之间移动，并复用共享 Menu 的内容与子菜单逻辑。

:::demo Menubar：左右方向键切换菜单，Enter 打开列表
demo/menubar/basic
:::

## 特性

- `MenubarRoot` 使用 `RovingFocusGroup` 实现水平导航（左右方向键、Home/End，跳过禁用项）；额外支持 `orientation="vertical"` 扩展。
- `MenubarMenu` 管理单个菜单的打开状态；`value` 可选用于 `MenubarRoot` 的受控 `modelValue`。
- ArrowDown 打开菜单，Enter/Space 切换；悬停时切换菜单。
- 菜单内左右方向键切换相邻菜单；子菜单内也支持切换。
- 支持 `loop`、`dir`、`disabled`、`modal`、`unmountOnHide` 与 `onOpenChange`。
- 复用共享 Menu 的 Item / CheckboxItem / RadioGroup / RadioItem / ItemIndicator / Separator / Label / Group / Sub / SubTrigger / SubContent / Portal / Arrow。

## 安装与导入

```tsx
import {
  MenubarArrow,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarItemIndicator,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarRoot,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@actview/reka-ui/menubar'
```

## 结构

```tsx
<MenubarRoot>
  <MenubarMenu value="file">
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarPortal>
      <MenubarContent>
        <MenubarItem>New</MenubarItem>
        <MenubarItem>Open</MenubarItem>
      </MenubarContent>
    </MenubarPortal>
  </MenubarMenu>
  <MenubarMenu value="edit">
    <MenubarTrigger>Edit</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>Undo</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</MenubarRoot>
```

## API 摘要

- `MenubarRoot`：`modelValue` / `defaultValue`（当前菜单 value）、`loop`、`orientation`（扩展）、`dir`、`onUpdateModelValue`。
- `MenubarMenu`：`value`、`open` / `defaultOpen`、`modal`、`unmountOnHide`、`onOpenChange`。
- `MenubarTrigger`：默认 `<button>`，`role="menuitem"`、`aria-haspopup="menu"`、`aria-expanded`。
- `MenubarContent` 及项部件：与 DropdownMenu 共享同一实现与 props 语义。

## 限制

- `MenubarRoot` 的 `orientation` 是本包扩展；上游只有水平方向。
- 与 DropdownMenu/ContextMenu 共享的限制：无子菜单指针 grace area 多边形、无 `onEntryFocus`、未实现 Popper 高级定位选项。
- 未实现 `ConfigProvider` 全局方向继承。
