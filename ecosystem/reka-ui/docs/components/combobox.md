---
description: ActView 原生 Combobox：可输入过滤、虚拟高亮、单选/多选、键盘选择、Portal 与 Popper 定位。
---

# Combobox 组合框 {#combobox}

Combobox 把输入框与可筛选列表组合在一起，支持键入过滤、虚拟高亮（焦点留在输入框）、单选/多选与键盘选择。

:::demo 单选 Combobox：键入过滤、方向键高亮与 Enter 选择
demo/combobox/basic
:::

## 特性

- `ComboboxInput` 设置 `role="combobox"`、`aria-expanded`、`aria-controls`、`aria-activedescendant`、`aria-autocomplete="list"`。
- 键入时自动打开并按文本过滤；过滤为不区分大小写的包含匹配（简单 contains）。
- `ComboboxEmpty` 在没有匹配项时渲染 `role="option" aria-disabled="true"`；`hideWhenEmpty` 可同时隐藏内容。
- `openOnFocus`、`openOnClick`、`ignoreFilter`、`loop`、`highlightOnHover`、`max`、`disabled`、`dir`、`name`、`required`。
- 单选选择后关闭并回填输入框显示；多选保持打开并把焦点还给输入框。
- `ComboboxCancel` 清空输入与过滤，`resetModelValueOnClear` + `clearValue` 可同时重置模型。
- `displayValue` 自定义选中值在输入框中的显示文本；`resetSearchTermOnBlur`（默认 `true`）与 `resetSearchTermOnSelect`（默认 `true`）控制搜索词复位。
- `ComboboxContent` 默认 `position="inline"`；`position="popper"` 复用共享 Popper，需配合 `ComboboxAnchor` 提供定位基准。
- 支持 `unmountOnHide`（默认 `true`）、`forceMount`、`bodyLock`、`hideWhenEmpty`、Portal 与分组/标签。

## 安装与导入

```tsx
import {
  ComboboxAnchor,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from '@actview/reka-ui/combobox'
```

## 结构

```tsx
<ComboboxRoot defaultValue="Apple">
  <ComboboxAnchor>
    <ComboboxInput placeholder="Search" />
    <ComboboxTrigger />
  </ComboboxAnchor>
  <ComboboxPortal>
    <ComboboxContent position="popper">
      <ComboboxViewport>
        <ComboboxItem value="Apple" textValue="Apple">Apple</ComboboxItem>
        <ComboboxEmpty>No results</ComboboxEmpty>
      </ComboboxViewport>
    </ComboboxContent>
  </ComboboxPortal>
</ComboboxRoot>
```

## API 摘要

### ComboboxRoot

继承 Listbox 的 `modelValue`、`defaultValue`、`multiple`、`max`、`disabled`、`name`、`required`、`by`、`loop`、`highlightOnHover`，并新增：

| Prop | 默认值 | 说明 |
| --- | --- | --- |
| `open` / `defaultOpen` | `false` | 受控/非受控打开状态 |
| `resetSearchTermOnBlur` | `true` | 关闭后将输入恢复为选中项显示文本 |
| `resetSearchTermOnSelect` | `true` | 模型变化时同步输入显示 |
| `openOnFocus` / `openOnClick` | `false` | 聚焦/点击输入框时打开 |
| `ignoreFilter` | `false` | 禁用默认过滤 |
| `resetModelValueOnClear` | `false` | 清空时重置模型 |
| `clearValue` | `() => null` | 清空时使用的自定义值 |
| `unmountOnHide` | `true` | 关闭后卸载内容 |

### ComboboxInput

默认 `<input type="text">`；支持 `modelValue`、`defaultValue`、`autoFocus`、`disabled`、`displayValue`、`focusOnOpen`。`focusOnOpen={false}` 时打开后焦点留在 Trigger，Trigger 上的方向键会转移到输入框。

### ComboboxContent

`position`（`'inline' \| 'popper'`）、`forceMount`、`bodyLock`、`hideWhenEmpty`、`disableOutsidePointerEvents`、`onEscapeKeyDown`、`onPointerDownOutside`、`onFocusOutside`、`onInteractOutside`，以及 Popper 定位 props。

### 其他部件

- `ComboboxTrigger`：默认 `<button type="button" tabindex="-1">`，`aria-haspopup="listbox"`，点击切换打开状态。
- `ComboboxItem`：注册过滤文本（`textValue` 或文本内容），`value` 不可为空字符串；支持 `onSelect` 取消。
- `ComboboxCancel`：清空输入框与过滤。
- `ComboboxEmpty`、`ComboboxGroup`、`ComboboxLabel`、`ComboboxSeparator`、`ComboboxViewport`、`ComboboxItemIndicator`、`ComboboxArrow`、`ComboboxPortal`、`ComboboxAnchor`。

## 限制

- 未移植上游 `ComboboxVirtualizer`；本包不提供虚拟化选项。
- 过滤只做单个搜索串的大小写无关包含匹配，不包含上游多词/特殊字符搜索扩展。
- `position="popper"` 需要 `ComboboxAnchor`（或外部注册的 Popper 锚点）；未提供锚点时内容不会获得有效定位坐标。
- `ComboboxItemIndicator` 复用 Listbox 的项上下文；在 `ComboboxItem` 内使用。
