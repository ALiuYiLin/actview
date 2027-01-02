---
description: ActView 原生 Accordion：单/多选、可折叠规则、ARIA 手风琴标题与区域、方向键、RTL、禁用跳过和受控状态。
---

# Accordion 手风琴 {#accordion}

Accordion 把多个可折叠区域组织成一组。当前实现包含 Root、Item、Header、Trigger 与 Content，支持单开与多开模式。

:::demo 基础手风琴：默认展开配送方式，禁用的发票项会被方向键跳过
demo/accordion/basic
:::

## 特性

- `type` 可显式设为 `single` / `multiple`，也可由 `modelValue` / `defaultValue` 是否为数组推断。
- single 模式支持 `collapsible`：关闭时点击已打开项可以收起；未开启时打开项保持展开。
- multiple 模式可独立开关多个 Item。
- Root 的函数 children 接收 `{ modelValue }`，Item 的函数 children 接收 `{ open }`。
- Header、Trigger、Content 建立标题与区域语义，Content 通过 `aria-labelledby` 关联 Trigger。
- Root 上的方向键在可用 Trigger 之间移动；支持 Home/End、水平/垂直方向、RTL 和禁用跳过。
- `unmountOnHide` 默认按 Root 设置，也可由 Item 覆盖；关闭时等待退出动画。
- `disabled` 在 Root 或 Item 上禁用交互。

## 安装与导入

```tsx
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'
```

## 结构

```tsx
<AccordionRoot type="single" collapsible>
  <AccordionItem value="shipping">
    <AccordionHeader>
      <AccordionTrigger>配送方式</AccordionTrigger>
    </AccordionHeader>
    <AccordionContent>配送说明</AccordionContent>
  </AccordionItem>
</AccordionRoot>
```

## API

### AccordionRoot

默认渲染 `<div>`，默认 `orientation="vertical"`，single 为默认模式。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'single' \| 'multiple'` | 由值推断，否则 `'single'` | 选择模式 |
| `modelValue` | `string \| string[]` | - | 受控的打开值 |
| `defaultValue` | `string \| string[]` | - | 非受控初始值 |
| `onUpdateModelValue` | `(value: string \| string[] \| undefined) => void` | - | 请求变更时调用；single 关闭时可为 `undefined` |
| `collapsible` | `boolean` | `false` | single 模式下允许关闭当前打开项 |
| `disabled` | `boolean` | `false` | 禁用整个手风琴 |
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | 方向键轴 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `unmountOnHide` | `boolean` | `true` | 关闭时卸载 Content |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue }` 函数 children |

单开且未设置 `collapsible` 时，点击当前已展开项不会关闭它。Root 本身不强制统一设置 `data-orientation`；Item、Trigger、Header 与 Content 会输出方向信息。

### AccordionItem

默认渲染 `<div>`，必须提供在当前手风琴内唯一的字符串 `value`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | **必填** | 对应 Root 的值 |
| `disabled` | `boolean` | `false` | 禁用本项 |
| `unmountOnHide` | `boolean` | 继承 Root | 覆盖本项关闭时是否卸载 Content |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 根元素渲染方式 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open }` 函数 children |

Item 设置 `data-state`、`data-disabled` 与 `data-orientation`。

### AccordionHeader

默认渲染 `<h3>`，用于包裹 Trigger。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'h3'` | 标题标签名，可按页面层级调整 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

设置 `data-state`、`data-disabled` 与 `data-orientation`。

### AccordionTrigger

默认渲染 `<button type="button">`，由 Item 提供交互状态。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动生成 | Trigger id；Content 的 `aria-labelledby` 会同步 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |

设置 `aria-controls`、`aria-expanded`、`aria-disabled`、`data-state`、`data-disabled`、`data-orientation`，并在 Root/Item 禁用时设置原生 `disabled`（非表单目标转为 `aria-disabled`）。

原生按钮由浏览器处理 Enter/Space；非按钮的 `asChild` 目标由组件补充 Enter/Space。消费方 `onClick` / `onKeyDown` 先于内部处理执行，调用 `event.preventDefault()` 可取消本次切换或按键处理。禁用请设置在 `AccordionRoot` 或 `AccordionItem` 上。

### AccordionContent

默认渲染 `<div role="region">`，通过 `aria-labelledby` 指向 Trigger。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动生成 | 面板 id；Trigger 的 `aria-controls` 会同步 |
| `forceMount` | `boolean` | `false` | 始终渲染面板 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

关闭时遵循 Item 的 `unmountOnHide`。保留模式使用原生 `hidden`；退出动画期间保持节点并保留 `data-state="closed"`，动画结束后卸载或隐藏。

> 与 Collapsible 相同，`forceMount` 会保持内容可见；关闭时隐藏请消费方按 `data-state="closed"` 控制。组件不自动输出内容高度 CSS 变量。

## 键盘与受控状态

| 操作 | 行为 |
| --- | --- |
| `ArrowDown` / `ArrowUp`（vertical） | 移动到下一个/上一个可用 Trigger |
| `ArrowLeft` / `ArrowRight`（horizontal） | RTL 下交换左右方向 |
| `Home` / `End` | 移动到第一个/最后一个可用 Trigger |
| `Enter` / `Space` | 切换当前聚焦项；非按钮 `asChild` 由组件补充 |

方向键会跳过禁用项，并在首尾循环。每个 Trigger 默认仍是正常的按钮 Tab stop；方向键是额外的焦点导航。内容切换由根状态的 `onUpdateModelValue` 报告，受控父组件可以不接受请求值：

```tsx
const open = ref<string | undefined>('shipping')

<AccordionRoot
  type="single"
  collapsible
  modelValue={open.value}
  onUpdateModelValue={(next) => {
    open.value = typeof next === 'string' ? next : undefined
  }}
>
  {/* items */}
</AccordionRoot>
```

## 可访问性

- 用合适的标题层级包裹 Trigger（默认 `h3`，可通过 `as` 改为 `h2` 等）。
- Trigger 应包含可读文本；Content 的 `role="region"` 通过 `aria-labelledby` 关联 Trigger。
- 禁用项有原生 `disabled` 和 `aria-disabled`，也不会被方向键或阅读顺序之外的交互激活。
- 若移除、替换 Trigger，请确保每项有唯一 `value` 与 `id`；自定义 id 在 SSR 首次输出后需要水合校准关联。

另导出 `useAccordionRootContext` 与 `useAccordionItemContext` 供自定义部件组合。完整的焦点与 ARIA 约定见[可访问性](/guide/accessibility)。

## 当前限制

- 不提供 Reka 的自动高度/宽度 CSS 变量、`data-nested` 嵌套标记、Collapsible 查找展开（`beforematch`）或外部 `onOpenChange` 项级事件。
- Item 的 `value` 需为字符串，`type` 推断与受控拒绝更新行为遵循当前内部共享状态实现。
- 不支持 Field 集成或 Reka 的 agent 注册 API。
