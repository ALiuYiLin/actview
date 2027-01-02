---
description: ActView 原生 Collapsible：受控/非受控 open、触发按钮 ARIA 关联、退出动画等待、unmountOnHide 与 forceMount。
---

# Collapsible 折叠面板 {#collapsible}

Collapsible 用 Trigger 控制一块可折叠内容的显示与隐藏。它实现展开/收起状态、ARIA 关联、禁用和退出动画等待，不附带样式。

:::demo 受控折叠面板：点击标题展开或收起通知设置
demo/collapsible/basic
:::

## 特性

- `open` / `defaultOpen` / `onOpenChange`；受控父组件拒绝更新时不会改变本地状态。
- Trigger 自动设置 `aria-expanded`、`aria-controls` 与 `data-state`，Content 同步 `data-state`。
- 关闭时等待 CSS transition / animation 结束后再卸载；没有动画时在提交更新后的下一帧卸载。
- `unmountOnHide` 默认 `true`；设为 `false` 时保留面板并设置 `hidden`。
- `forceMount` 可保持面板渲染，适合外部动画库或需要自行控制可见性的场景。
- `disabled` 禁用整个面板，Trigger 获得原生 `disabled` 与 `data-disabled`。
- Root 的函数 children 接收 `{ open }`，可作为受控视觉的一部分。

## 安装与导入

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

```tsx
import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
} from '@actview/reka-ui/collapsible'
```

## 结构

```tsx
<CollapsibleRoot>
  <CollapsibleTrigger>高级设置</CollapsibleTrigger>
  <CollapsibleContent>
    <p>面板内容</p>
  </CollapsibleContent>
</CollapsibleRoot>
```

## API

### CollapsibleRoot

默认渲染 `<div>`，持有折叠状态与 Content 的关联 id。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控的展开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求切换展开状态时调用 |
| `disabled` | `boolean` | `false` | 禁用 Trigger 与状态切换 |
| `unmountOnHide` | `boolean` | `true` | 关闭时卸载 Content；`false` 时保留并隐藏 |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open: boolean }` 函数 children |

设置 `data-state="open|closed"` 与 `data-disabled`。

### CollapsibleTrigger

默认渲染 `<button type="button">`，切换 Root 的展开状态。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (attrs) => any` | - | 普通内容或显式属性组合 |

设置 `aria-expanded`、`aria-controls`、`data-state`、`data-disabled`。Root 为 `disabled` 时，原生按钮上的 `disabled` 为真，非表单目标通过 `aria-disabled` 暴露。禁用请设置在 `CollapsibleRoot` 上；Trigger 自身的 `disabled` 不单独生效。

消费方 `onClick` 先于内部切换执行，调用 `event.preventDefault()` 可以取消这次切换。默认原生按钮由浏览器处理 Enter 与 Space；如果把 `asChild` 指向非按钮元素，请使用能在 Enter/Space 时产生 click 的可聚焦控件，组件本身不额外补充键盘激活。

### CollapsibleContent

默认渲染 `<div>`，只有展开时（或 `forceMount` / 保留模式）存在于 DOM。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动生成 | 面板 id；Trigger 的 `aria-controls` 会同步 |
| `forceMount` | `boolean` | `false` | 始终渲染面板 |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

内容设置 `data-state`、`data-disabled`。`unmountOnHide={false}` 时关闭状态设置原生 `hidden`；等待退出动画期间保持可见，动画完成后再隐藏或卸载。

> `forceMount` 会同时保持面板可见，并输出关闭状态的 `data-state`。需要关闭时隐藏内容时，请在消费方样式中根据 `data-state="closed"` 控制 `display` 或动画；组件不会替它额外加 `hidden`。

## 状态与样式

```css
.collapsible-trigger[data-state='open'] {
  color: var(--accent);
}

.collapsible-content[data-state='closed'] {
  animation: collapse-out 160ms ease-in forwards;
}
```

组件不自动计算内容高度，也不输出 `--reka-collapsible-content-height` / `--reka-collapsible-content-width`。需要高度动画时，可使用 CSS Grid、固定高度或外部动画库；在退出动画结束前，Content 节点和 `data-state="closed"` 都会保留。

## 受控与非受控

```tsx
import { ref } from 'actview'

const open = ref(false)

<CollapsibleRoot
  open={open.value}
  onOpenChange={(next) => {
    open.value = next
  }}
>
  <CollapsibleTrigger>切换</CollapsibleTrigger>
  <CollapsibleContent>内容</CollapsibleContent>
</CollapsibleRoot>
```

不传 `open` 时由内部状态管理并仍然调用 `onOpenChange`。受控时父组件传入的值始终优先。

## 可访问性

- Trigger 应包含清晰的可读文本或 `aria-label`；默认原生按钮已提供按钮角色与键盘行为。
- `aria-expanded`、`aria-controls` 与 Content 的 `id` 构成 disclosure 模式；Content 默认不自动设置 `role="region"`，如果它需要成为可导航区域，请自行添加 `role` 和可读名称。
- 不要用 `aria-hidden` 隐藏仍在接收键盘焦点的内容。
- Content 的退出动画应只改变视觉属性，不要在动画期间直接设置 `display: none`，否则 Web Animations 观察可能看不到退出动画。

另导出 `useCollapsibleContext`，供自定义子部件读取当前 `open`、`disabled`、`contentId` 与切换方法。完整的键盘与 ARIA 约定见[可访问性](/guide/accessibility)。

## 当前限制

- 不提供自动高度/宽度 CSS 变量、`beforematch` 查找展开或 `until-found` 隐藏模式。
- Trigger 只绑定 click；非按钮的 `asChild` 目标需要自行提供 Enter/Space 行为。
- 不支持 Field 集成或 Reka 的 agent 注册 API。
