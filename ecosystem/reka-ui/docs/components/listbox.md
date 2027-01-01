---
description: ActView 原生 Listbox：单选/多选、键盘导航、typeahead、过滤输入、分组与最大值限制。
---

# Listbox 列表框 {#listbox}

Listbox 提供一个可键盘操作的选项列表，是 Select、Combobox 与 Autocomplete 的选择语义基础。

:::demo 多选 Listbox：点击、方向键、Home/End、Space 与 typeahead
demo/listbox/basic
:::

## 特性

- 单选 / 多选（`multiple`）、`selectionBehavior`（`toggle` / `replace`）、`max` 最大值限制与 `onInvalid`。
- 方向键、Home/End、PageUp/PageDown、Enter、Space、typeahead 与 `loop`。
- `orientation`、`dir`（RTL 反向）、`disabled`、`highlightOnHover`。
- 自定义比较：`by` 支持字段名或比较函数；默认深比较值。
- `ListboxFilter` 提供 `aria-activedescendant` 与输入过滤的键盘转发（过滤逻辑由消费方完成）。
- `ListboxGroup` / `ListboxGroupLabel` 关联 `role="group"` 与 `aria-labelledby`。
- `ListboxItemIndicator` 支持 `forceMount`、退出动画与 `data-state`。
- 提供 `name` 时渲染视觉隐藏的原生文本输入以提交表单值。

## 安装与导入

```tsx
import {
  ListboxContent,
  ListboxFilter,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxRoot,
} from '@actview/reka-ui/listbox'
```

## 结构

```tsx
<ListboxRoot multiple max={2}>
  <ListboxFilter placeholder="过滤…" />
  <ListboxContent aria-label="Fruits">
    <ListboxGroup>
      <ListboxGroupLabel>Fruits</ListboxGroupLabel>
      <ListboxItem value="Apple">Apple</ListboxItem>
      <ListboxItem value="Banana">Banana</ListboxItem>
    </ListboxGroup>
  </ListboxContent>
</ListboxRoot>
```

## API

### ListboxRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `T \| T[]` | `[]`（多选） | 单选值或多选数组 |
| `multiple` | `boolean` | `false` | 多选模式 |
| `max` | `number` | `0` | 多选最大数量，`0` 表示不限制 |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | 方向键导航方向 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 阅读方向 |
| `disabled` | `boolean` | `false` | 禁用列表与选项 |
| `loop` | `boolean` | `false` | 键盘导航循环 |
| `highlightOnHover` | `boolean` | `false` | 指针悬停高亮 |
| `selectionBehavior` | `'toggle' \| 'replace'` | `'toggle'` | 多选行为 |
| `by` | `string \| ((a, b) => boolean)` | - | 值比较方式 |
| `name` / `required` | `string \| boolean` | - | 原生隐藏输入 |
| `onUpdateModelValue` | `(value) => void` | - | 值变更 |
| `onHighlight` | `(payload \| undefined) => void` | - | 高亮变化 |
| `onInvalid` | `(value) => void` | - | 超过最大值时触发 |

### ListboxItem

默认渲染 `<div role="option">`。支持 `value`、`disabled`、`onSelect`（可 `preventDefault()` 取消选择）与函数 children `{ selected }`。

### ListboxFilter

默认渲染 `<input type="text">`。支持 `modelValue`、`onUpdateModelValue`、`autoFocus`、`disabled`，并在挂载期间把键盘焦点目标从列表项转交给输入框。

### 其他部件

- `ListboxContent`：默认 `<div role="listbox" aria-orientation aria-multiselectable>`，处理方向键、Enter、typeahead。
- `ListboxGroup` / `ListboxGroupLabel`：分组与标签 ARIA 关联。
- `ListboxItemIndicator`：默认 `<span aria-hidden="true">`，根据选中状态挂载。

## 限制

- 未移植上游 `ListboxVirtualizer`；本包不包含虚拟滚动。大数据列表请等待后续专门方案。
- `ListboxFilter` 只维护输入值与高亮转发，不自动过滤 `ListboxItem`；请由消费方根据输入值渲染过滤后的项。
- `onHighlight` 的 payload 为 `{ ref, value }` 或 `undefined`；组件不承诺实例方法，需要程序化高亮时请使用 Item 的选中状态与键盘/指针交互。
