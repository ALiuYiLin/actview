---
description: ActView 原生 Autocomplete：复用 Combobox 底座，输入文本即模型值，键入过滤与键盘选择。
---

# Autocomplete 自动完成 {#autocomplete}

Autocomplete 复用 Combobox 的输入、列表与浮层实现，但 `modelValue` 是输入框中的字符串本身。键入文本会立即更新模型并过滤建议。

:::demo Autocomplete：输入 A 过滤建议，Enter 选择并回填输入框
demo/autocomplete/basic
:::

## 特性

- `AutocompleteInput` 复用 Combobox 输入语义：`role="combobox"`、`aria-autocomplete="list"`、`aria-activedescendant`。
- `AutocompleteRoot` 的 `modelValue` 是字符串；选择项会把项的字符串值写入模型并同步输入框显示。
- 打开时以当前输入文本过滤建议；键入时即时过滤并高亮首个匹配项。
- 其余部件（Anchor、Trigger、Portal、Content、Viewport、Item、ItemIndicator、Empty、Group、Label、Separator、Arrow、Cancel）复用 Combobox 部件，使用 `Autocomplete*` 名称导出。

## 安装与导入

```tsx
import {
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIndicator,
  AutocompletePortal,
  AutocompleteRoot,
  AutocompleteTrigger,
  AutocompleteViewport,
} from '@actview/reka-ui/autocomplete'
```

## 结构

```tsx
<AutocompleteRoot>
  <AutocompleteInput placeholder="Type to filter" />
  <AutocompletePortal>
    <AutocompleteContent position="popper">
      <AutocompleteViewport>
        <AutocompleteItem value="Apple" textValue="Apple">Apple</AutocompleteItem>
        <AutocompleteEmpty>No matches</AutocompleteEmpty>
      </AutocompleteViewport>
    </AutocompleteContent>
  </AutocompletePortal>
</AutocompleteRoot>
```

## API

### AutocompleteRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `string` | `''` | 输入文本即模型值 |
| `open` / `defaultOpen` | `boolean` | `false` | 打开状态 |
| `disabled` | `boolean` | `false` | 禁用交互 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 阅读方向 |
| `name` / `required` | `string \| boolean` | - | 表单字段信息 |
| `resetSearchTermOnBlur` | `boolean` | `false` | 关闭时复位搜索词 |
| `openOnFocus` / `openOnClick` | `boolean` | `false` | 聚焦/点击打开 |
| `ignoreFilter` | `boolean` | `false` | 禁用默认过滤 |
| `highlightOnHover` | `boolean` | `true` | 悬停高亮 |
| `loop` | `boolean` | `false` | 键盘循环 |
| `onUpdateModelValue` | `(value: string) => void` | - | 输入或选择后更新 |

### AutocompleteInput

默认 `<input type="text">`；支持 `modelValue`、`autoFocus`、`disabled`、`onUpdateModelValue`。外部修改 `AutocompleteRoot` 的 `modelValue` 会同步到输入框。

其余部件与 Combobox 同构，类型以 `Autocomplete*Props` 别名导出。

## 限制

- 未移植上游 `AutocompleteVirtualizer`；建议列表不做虚拟化。
- 自动补全只基于不区分大小写的包含过滤，不实现词干、排序评分或远程搜索。
- 与 Combobox 一样，`position="popper"` 需要 `AutocompleteAnchor` 提供锚点；`AutocompleteTrigger` 只负责打开/关闭与焦点转移，不登记 Popper 锚点。
