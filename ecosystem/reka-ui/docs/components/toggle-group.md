---
description: ActView 原生 ToggleGroup：单选/多选切换按钮、roving tabindex、方向键、禁用、受控状态、函数 children 与表单提交。
---

# ToggleGroup 切换按钮组 {#toggle-group}

ToggleGroup 把多个 `aria-pressed` 双态按钮组织为一组。它支持单选与多选，默认用 roving tabindex 管理 Tab 与方向键焦点；无样式且不依赖 Vue。

:::demo 文本对齐按钮组：单选组再次点击当前项会清空值
demo/toggle-group/basic
:::

## 特性

- `type`: `'single' | 'multiple'`；也可从 `modelValue` / `defaultValue` 是否为数组推断。
- `modelValue` / `defaultValue` / `onUpdateModelValue`；受控父组件可以拒绝变化。
- single 模式点击已按下项会清空值至 `undefined`；multiple 模式按值增删，数组顺序跟随点击顺序。
- `ToggleGroupItem` 设置 `aria-pressed`、`data-state="on|off"`、`data-disabled`。
- `rovingFocus` 默认开启：只有当前 tab stop 可 Tab 到达，方向键、Home/End/PageUp/PageDown 移动焦点。
- 初始 tab stop 为第一个按下项；没有按下项时为第一个可用项。禁用项被方向键跳过。
- 支持 `orientation`、`dir`、`loop`（默认开启）、`disabled`、`as` / `asChild` 与函数 children。
- `name` 存在时输出视觉隐藏的表单输入；结构化值使用索引/键字段名。

## 安装与导入

```tsx
import {
  ToggleGroupItem,
  ToggleGroupRoot,
} from '@actview/reka-ui/toggle-group'
```

## 结构

```tsx
<ToggleGroupRoot type="single" defaultValue="left" aria-label="对齐">
  <ToggleGroupItem value="left">左</ToggleGroupItem>
  <ToggleGroupItem value="center">中</ToggleGroupItem>
  <ToggleGroupItem value="right">右</ToggleGroupItem>
</ToggleGroupRoot>
```

## API

### ToggleGroupRoot

默认渲染 `<div role="group">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'single' \| 'multiple'` | 由值推断，否则 `'single'` | 选择模式 |
| `modelValue` | `any` | - | 受控值；multiple 时为数组 |
| `defaultValue` | `any` | - | 非受控初始值 |
| `onUpdateModelValue` | `(value: any) => void` | - | 请求变化时调用 |
| `rovingFocus` | `boolean` | `true` | 是否启用组内 roving tabindex 与方向键导航 |
| `disabled` | `boolean` | `false` | 禁用组内交互 |
| `orientation` | `'horizontal' \| 'vertical'` | 未指定 | roving 方向键轴；未指定时接受两个轴 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `loop` | `boolean` | `true` | roving 到达边界后循环 |
| `name` | `string` | - | 隐藏表单字段名 |
| `required` | `boolean` | `false` | 把 required 传给隐藏表单输入 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue }` 函数 children |

`ToggleGroupRoot` 始终设置 `role="group"` 与 `dir`；启用 `rovingFocus` 时由 roving 根输出 `data-orientation`。在 `ToolbarToggleGroup` 中，`rovingFocus` 被强制为 `false`，方向与 dir 由 Toolbar 提供。

隐藏表单位于 Root 的同级子节点：单值保留 `name`，数组/对象按 `name[index]` 与 `name[key]` 展开。输入设置 `aria-hidden`、`tabindex="-1"`、`required` 与 `disabled`；禁用组不提交。

### ToggleGroupItem

默认渲染 `<button type="button">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `any` | **必填** | 组内唯一值 |
| `disabled` | `boolean` | `false` | 禁用本项 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue, pressed, state, disabled }` 函数 children |

Item 设置 `aria-pressed`、`data-state`、`data-disabled` 与原生 `disabled`（非表单目标转为 `aria-disabled`）。`state` 为 `'on'` / `'off'`，`modelValue` 与 `pressed` 都是当前布尔按下状态。

点击切换；消费方 `onClick` / `onKeyDown` 先执行，`event.preventDefault()` 可取消。原生按钮由浏览器处理 Enter/Space；非按钮 `asChild` 目标由组件补上键盘切换。

## 键盘与 roving 行为

| 操作 | 行为 |
| --- | --- |
| `Tab` | 只进入当前 tab stop；`rovingFocus={false}` 时逐项 Tab |
| `ArrowLeft` / `ArrowRight`（horizontal） | 在可用项间移动焦点，不改变按下状态 |
| `ArrowUp` / `ArrowDown`（vertical） | 在可用项间移动焦点，不改变按下状态 |
| `Home` / `End` / `PageUp` / `PageDown` | 移动到首/尾可用项 |
| `Enter` / `Space` | 切换当前聚焦项的按下状态 |

方向键只移动焦点，不会像 RadioGroup 一样自动选中。single 模式再次点击已选项会变为未选中；multiple 模式独立维护每一项。受控值可以只接受特定变化：

```tsx
const align = ref<string | undefined>('left')

<ToggleGroupRoot
  type="single"
  modelValue={align.value}
  onUpdateModelValue={(next) => {
    align.value = typeof next === 'string' ? next : undefined
  }}
>
  {/* items */}
</ToggleGroupRoot>
```

## 与 Toolbar 组合

在 Toolbar 中使用 `ToolbarToggleGroup` 与 `ToolbarToggleItem`，而不是直接嵌套 `ToggleGroupRoot`。`ToolbarToggleGroup` 会把 roving 交给外层 Toolbar，使按钮、链接和切换项共享同一个实现：

```tsx
<ToolbarRoot aria-label="编辑器">
  <ToolbarToggleGroup type="single" defaultValue="center">
    <ToolbarToggleItem value="center">居中</ToolbarToggleItem>
  </ToolbarToggleGroup>
</ToolbarRoot>
```

Toolbar 始终提供单一的组内 tab stop；`ToolbarToggleGroup` 自身不会形成第二个 roving 组。`ToolbarToggleItem` 复用本族的按下状态计算，但 roving 焦点由 Toolbar 提供。

## 可访问性

- 为组提供可读名称（`aria-label` 或 `aria-labelledby`）；按钮的可见文本或 `aria-label` 说明每个操作。
- 这是 pressed-button 模式，使用 `aria-pressed`，不要把它当作 `role="switch"`。
- `rovingFocus={false}` 适合所有项都应保持独立 Tab 顺序的布局，但会失去组内方向键移动与单一 tab stop。
- 不要只靠颜色表现 on/off；为 `:focus-visible` 和 `[aria-pressed="true"]` 提供高对比样式。

另导出 `useToggleGroupContext` 供自定义部件组合。完整的 ARIA 与键盘约定见[可访问性](/guide/accessibility)。

## 当前限制

- 不提供独立的 `ToggleGroupIndicator`；按下状态由 `aria-pressed` 与 `data-state` 暴露。
- `ToggleGroupRoot` 的隐藏表单输入始终是 text 输入；它不是一组原生 radio/checkbox 控件。
- 不提供 Field 集成或 Reka 的 agent 注册 API。
