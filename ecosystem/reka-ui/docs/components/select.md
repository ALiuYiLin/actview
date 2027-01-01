---
description: ActView 原生 Select：受控值、单选/多选、键盘选择、Portal、Popper 定位与隐藏原生 select。
---

# Select 选择器 {#select}

Select 在触发按钮旁显示选项列表，支持单选/多选、键盘导航、Portal 与表单提交。

:::demo 受控 Select：默认 Apple，列表定位到触发器下方
demo/select/basic
:::

## 特性

- `modelValue` / `defaultValue`、`multiple`、`nullableValue`、`by` 比较、`disabled`、`required`、`dir`。
- `SelectTrigger` 语义：`role="combobox"`、`aria-expanded`、`aria-controls`（仅打开时）、`aria-required`、`aria-autocomplete="none"`、`data-placeholder`。
- 打开时聚焦选中项（没有选中项时聚焦首个可用项）；选择关闭后焦点返回 Trigger。
- 键盘：方向键在打开后移动焦点，Home/End 定位首尾，Enter/Space 选择，Escape 关闭。
- 关闭状态下的 typeahead 直接选中匹配项，跳过禁用项；重复字符循环匹配。
- `SelectContent` 支持 `position="item-aligned"`（默认）与 `position="popper"`，复用共享 Popper 定位与碰撞翻转。
- 提供 `name` 时渲染视觉隐藏的原生 `<select>`（`BubbleSelect`），支持 `multiple`、`required`、`autocomplete` 与 `nullableValue`。
- 打开期间当前选项仍可显示在 `SelectValue`：关闭时选项渲染到隐藏宿主中保持文本注册。
- 支持 `onCloseAutoFocus`、`onEscapeKeyDown`、`onPointerDownOutside`、`onFocusOutside`、`onInteractOutside`；模态打开时锁定页面指针与滚动并隐藏其余页面对辅助技术的影响。

## 安装与导入

```tsx
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/reka-ui/select'
```

## 结构

```tsx
<SelectRoot defaultValue="Apple">
  <SelectTrigger>
    <SelectValue placeholder="Pick a fruit" />
    <SelectIcon />
  </SelectTrigger>
  <SelectPortal>
    <SelectContent position="popper" sideOffset={6}>
      <SelectViewport>
        <SelectItem value="Apple">
          <SelectItemText>Apple</SelectItemText>
          <SelectItemIndicator>✓</SelectItemIndicator>
        </SelectItem>
      </SelectViewport>
    </SelectContent>
  </SelectPortal>
</SelectRoot>
```

## API 摘要

### SelectRoot

`open` / `defaultOpen`、`modelValue` / `defaultValue`、`multiple`、`nullableValue`、`by`、`dir`、`autocomplete`、`disabled`、`required`、`name`、`onOpenChange`、`onUpdateModelValue`。函数 children 接收 `{ modelValue, open }`。

### SelectTrigger

默认 `<button type="button">`；支持 `disabled` 与 `asChild`。指针按下即打开，不抢走列表项焦点；触摸设备在 `pointerup` 打开。

### SelectContent

继承 Popper 定位 props（`side`、`sideOffset`、`align`、`collisionPadding` 等）；额外支持 `position`、`bodyLock`、`forceMount`、`loop`、`disableOutsidePointerEvents` 与关闭/外部交互回调。默认 `align="start"`、`collisionPadding={10}`。

### SelectItem

默认 `<div role="option">`；`value` 不可为空字符串。支持 `disabled`、`textValue`、`onSelect`（可 `preventDefault()` 取消选择）与函数 children `{ selected }`。选择由 `pointerup`（鼠标/笔）或 `click`（触摸/虚拟点击）触发，避免重复选择。

### 其他部件

- `SelectViewport`：`role="presentation"`，`data-reka-select-viewport`，处理滚动区域。
- `SelectValue`：显示当前选中项文本，支持 `placeholder` 与函数 children `{ selectedLabel, modelValue }`。
- `SelectGroup` / `SelectLabel`：分组与标签关联。
- `SelectSeparator`、`SelectIcon`、`SelectArrow`、`SelectItemText`、`SelectItemIndicator`、`SelectScrollUpButton` / `SelectScrollDownButton`。

## 与 Reka UI 的差异

- `position="item-aligned"` 以贴触发器下方、左对齐并自动翻转的简化 Popper 定位实现，不复制上游按选中项精确对齐与可展开滚动区域的几何算法；需要完全可预测的 Popper 行为时请使用 `position="popper"`。
- 滚动按钮基于视口滚动位置显示，按住/移动时每 50ms 按选中项高度滚动视口。
- 未接入 `FieldRoot` 的控件注册；请使用 Field 部件或自行关联 `aria-describedby` / `aria-invalid`。
- `SelectArrow` 仅在 `position="popper"` 时渲染。
