---
description: ActView 原生 DropdownMenu：共享 Menu 状态机、点击/键盘打开、复选/单选项、子菜单与 Filter。
---

# DropdownMenu 下拉菜单 {#dropdown-menu}

DropdownMenu 从按钮展开菜单，支持键盘导航、typeahead、复选/单选项、子菜单与过渡卸载。

:::demo 受控 DropdownMenu：复选菜单项显示网格状态
demo/dropdown-menu/basic
:::

## 特性

- 受控/非受控 `open`、`modal`（默认 `true`）、`dir`、`unmountOnHide`、`onOpenChange`。
- 点击、Enter、Space、ArrowDown 打开；Pointer 打开聚焦内容，键盘打开聚焦首个可用菜单项。
- 菜单项键盘：方向键、Home/End、Enter/Space、typeahead；跳过禁用项。
- `DropdownMenuCheckboxItem`（`modelValue`、`indeterminate` 等）与 `DropdownMenuRadioGroup` / `RadioItem`。
- `onSelect` 可 `preventDefault()` 取消选择；复选/单选状态在取消选择时仍会更新但菜单不关闭。
- 子菜单：悬停延迟 100ms 打开，方向键进入/返回；Escape 关闭整棵菜单。
- `DropdownMenuFilter` 过滤输入框支持 `aria-activedescendant`、方向键、Enter 与 Escape。
- `DropdownMenuPortal`、`DropdownMenuArrow`、`DropdownMenuGroup` / `Label` / `Separator`。
- 与 ContextMenu、Menubar 共享内部 Menu 状态机、项注册与浮层逻辑。

## 安装与导入

```tsx
import {
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuFilter,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@actview/reka-ui/dropdown-menu'
```

## 结构

```tsx
<DropdownMenuRoot>
  <DropdownMenuTrigger>Open menu</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuContent sideOffset={6}>
      <DropdownMenuLabel>Actions</DropdownMenuLabel>
      <DropdownMenuItem onSelect={() => {}}>Rename</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem modelValue={true}>Show grid</DropdownMenuCheckboxItem>
    </DropdownMenuContent>
  </DropdownMenuPortal>
</DropdownMenuRoot>
```

## API 摘要

- `DropdownMenuRoot`：`open`、`defaultOpen`、`modal`、`dir`、`unmountOnHide`、`onOpenChange`；函数 children `{ open, close }`（`close` 关闭菜单）与根状态。
- `DropdownMenuTrigger`：默认 `<button>`，`aria-haspopup="menu"`、`aria-expanded`、`aria-controls`、`data-state`。
- `DropdownMenuContent`：继承 Popper 定位 props；支持 `forceMount`、`loop`、`spaceExtendsTypeahead`、`trapFocus`、`disableOutsidePointerEvents`、`hideOthers`、`restoreFocusTarget` 与 `onOpenAutoFocus` / `onCloseAutoFocus` / `onEscapeKeyDown` / 外部交互回调。
- `DropdownMenuItem` / `CheckboxItem` / `RadioItem`：默认 `<div role="menuitem|menuitemcheckbox|menuitemradio">`，支持 `disabled`、`textValue`、`onSelect`（可取消）。
- `DropdownMenuSub` / `SubTrigger` / `SubContent`、`DropdownMenuFilter`、`DropdownMenuPortal`、`DropdownMenuArrow`、`DropdownMenuGroup` / `Label` / `Separator` / `ItemIndicator`。
