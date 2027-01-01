---
description: ActView 原生 ContextMenu：右键/菜单键/长按打开、Popper 定位、共享 Menu 状态机。
---

# ContextMenu 上下文菜单 {#context-menu}

ContextMenu 在指针位置或触发器旁打开菜单，支持右键、`ContextMenu` 键、Shift+F10 与触屏/笔长按。

:::demo ContextMenu：在区域内右键点击打开菜单
demo/context-menu/basic
:::

## 特性

- 右键打开；`ContextMenu` 键与 Shift+F10 也可打开；`pressOpenDelay` 控制触屏/笔长按延迟。
- 禁用时保留浏览器原生上下文菜单。
- 键盘打开时聚焦第一个菜单项；指针打开时聚焦菜单内容。
- 菜单打开时再次右键会移动到新位置。
- Escape 关闭并恢复之前的焦点；复用共享 Menu 的项导航、typeahead、复选/单选、子菜单与浮层逻辑。
- 支持 `modal`、`dir`、`unmountOnHide`、`onOpenChange` 与 Portal。

## 安装与导入

```tsx
import {
  ContextMenuArrow,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@actview/reka-ui/context-menu'
```

## 结构

```tsx
<ContextMenuRoot>
  <ContextMenuTrigger>Right click here</ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuContent>
      <ContextMenuItem>Copy</ContextMenuItem>
      <ContextMenuItem>Paste</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenuPortal>
</ContextMenuRoot>
```

## API 摘要

- `ContextMenuRoot`：继承共享菜单 Root 的 `open` / `defaultOpen` / `modal` / `dir` / `unmountOnHide` / `onOpenChange` 与根状态。
- `ContextMenuTrigger`：默认 `<div>`（可用 `as` 覆盖），监听 `contextmenu`、指针按下与键盘菜单键。
- `ContextMenuContent`：继承 Popper 定位 props 与共享菜单内容 props（`forceMount`、`loop`、`trapFocus`、自动焦点/外部交互回调等）。
- 其余 Item / CheckboxItem / RadioGroup / RadioItem / ItemIndicator / Separator / Label / Group / Sub / SubTrigger / SubContent / Portal / Arrow 与 DropdownMenu 同构。

## 限制

- 与 DropdownMenu 共享 Menu 限制：无子菜单指针 grace area 多边形；无 `onEntryFocus`；未复制 Popper 高级选项。
- 长按打开只提供基础延迟与取消逻辑；不同触屏浏览器的指针事件差异以标准 `pointerdown`/`pointermove`/`pointerup` 为准。
