---
description: ActView 原生 HoverCard：悬停/聚焦延迟打开、内容可进入、文本选择保留、Popper 定位、Arrow 与受控 open。
---

# HoverCard 悬停卡片 {#hover-card}

HoverCard 在悬停或聚焦触发器时显示预览资料。它不移动焦点、不锁定页面，适合头像、用户名等只需要快速浏览的上下文。

:::demo 资料悬停卡片：默认 250ms 延迟，鼠标可移入卡片
demo/hover-card/basic
:::

## 特性

- 悬停与聚焦按 `openDelay` 打开；离开触发器/内容或失焦后按 `closeDelay` 关闭。
- 鼠标从触发器移入内容时保持打开；内容文本可悬停，并在有文本选区时延迟关闭。
- 支持 `enableTouch`：触摸抬起可切换打开/关闭，触摸的 pointerenter/leave 被忽略。
- 受控 `open` / `defaultOpen` / `onOpenChange` 与函数 children 作用域 `{ open }`。
- 使用共享 Popper 定位；支持 `side`、`align`、偏移、碰撞、Arrow、Portal。
- Escape 与外部 pointerdown 立即关闭；焦点移出内容不会自动关闭。
- 滚动触发器或其祖先容器时关闭。
- 打开时把内容内的可聚焦元素暂时设为 `tabindex="-1"`，避免悬停预览插入 Tab 顺序。

## 安装与导入

```tsx
import {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'
```

## 结构

```tsx
<HoverCardRoot openDelay={300} closeDelay={150}>
  <HoverCardTrigger asChild>
    <button>@ada</button>
  </HoverCardTrigger>
  <HoverCardPortal>
    <HoverCardContent side="bottom" align="start" sideOffset={8}>
      <HoverCardArrow />
      <strong>Ada Lovelace</strong>
      <p>关注可访问性与数据可视化。</p>
    </HoverCardContent>
  </HoverCardPortal>
</HoverCardRoot>
```

默认触发器是 `<a>`；它没有 `href` 时不会进入键盘 Tab 顺序。需要键盘用户可靠访问时，请使用带 `href` 的链接，或 `asChild` 到 `<button>`。

## API

### HoverCardRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控打开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `openDelay` | `number` | `700` | 触发器请求打开后的延迟（毫秒） |
| `closeDelay` | `number` | `300` | 离开后延迟关闭（毫秒） |
| `enableTouch` | `boolean` | `false` | 允许触摸抬起切换打开/关闭 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求变更时调用 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open }` 函数 children |

`HoverCardRoot` 不渲染 DOM 元素，也不提供 `disabled` 或 `unmountOnHide`。

### HoverCardTrigger

默认渲染 `<a>`，也可 `asChild` 到按钮或其它可聚焦元素。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reference` | `ReferenceElement` | - | 自定义定位锚点 |
| `as` / `asChild` | `string` / `boolean` | `'a'` / `false` | 渲染方式 |

设置 `data-state="open|closed"` 与 `data-grace-area-trigger`。指针进入、聚焦与触摸抬起用于打开；指针离开、失焦用于延迟关闭。消费方事件处理器会与内部处理器合并执行。

### HoverCardContent

默认渲染 `<div>`，没有固定 `role`。它接受与 [PopoverContent](/components/popover) 相同的 Popper 定位 props：
`side`、`sideOffset`、`align`、`alignOffset`、`avoidCollisions`、`collisionBoundary`、`collisionPadding`、`arrowPadding`、`sticky`、`hideWhenDetached`、`hideShiftedArrow`、`positionStrategy`、`updatePositionStrategy`、`reference`、`dir`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 关闭时也保留并显示 Content |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | - | Escape 关闭前调用；可取消 |
| `onPointerDownOutside` | `(event: PointerEvent) => void` | - | 外部 pointerdown 时调用；可取消 |
| `onFocusOutside` | `(event: FocusEvent) => void` | - | 焦点移到外部时调用；默认不关闭 |
| `onInteractOutside` | `(event: PointerEvent \| FocusEvent) => void` | - | 外部交互时调用 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

设置 `data-state`、`data-side`、`data-align` 及 HoverCard 命名的 Popper CSS 变量：`--reka-hover-card-content-transform-origin`、`--reka-hover-card-content-available-width/height`、`--reka-hover-card-trigger-width/height`。没有 `unmountOnHide`；关闭后默认等待退出动画再卸载，`forceMount` 时保留并显示。

### HoverCardArrow

与 PopoverArrow 相同的共享箭头，默认 `svg`、宽 10、高 5，支持 `width`、`height`、`rounded`、`as` / `asChild`。

### HoverCardPortal

`to` 接受选择器或元素，默认 Teleport 到 `body`；`disabled` 时原地渲染。

## 交互细节

- 触发器 `pointerenter`/`focus` 调用延迟打开；`pointerleave`/`blur` 调用延迟关闭。指针在 `closeDelay` 内进入内容会取消关闭，因此鼠标可以从触发器平滑移动到卡片。
- 内容 `pointerenter` 保持打开；`pointerleave` 重新启动关闭延迟。内容上的 `pointerdown` 开始一次选择，`pointerup` 后若存在非空文本选区，则暂缓关闭；下一次点击、外部交互或重新打开会清除该状态。
- 内容区域中的 `a[href]`、`button`、`input`、`select`、`textarea`、`[tabindex]` 在打开时被设为 `tabindex="-1"`。这不是一个可交互菜单，若卡片内必须有点击按钮、链接或表单，请使用 [Popover](/components/popover)。
- `enableTouch` 打开时，触摸 `pointerup` 切换状态；普通悬停事件不会由触摸触发。
- `forceMount` 关闭时 Content 仍显示，并由 `data-state="closed"` 供外部动画控制。

## 受控状态

```tsx
const open = ref(false)

<HoverCardRoot
  open={open.value}
  onOpenChange={(next) => {
    open.value = next
  }}
>
  {/* trigger / portal / content */}
</HoverCardRoot>
```

非受控模式在计时器触发后写入内部 open 并调用回调。受控模式保持父组件传入值；父组件拒绝更新时不会显示 Content。

## 可访问性

- 触发器应能通过键盘聚焦（默认 `<a>` 建议设置 `href`，或使用 `asChild` 的 `<button>`）。
- HoverCard 不会移动焦点、不会锁定页面，也不会自动提供 `aria-controls` 或 `aria-describedby`；它适合补充资料，不应成为访问信息的唯一途径。关键信息应同时出现在页面文本或可通过 Popover 访问。
- 内容内可聚焦元素在打开期间被移出 Tab 顺序；如果这些控件是完成任务所必需的，请改用可模态或非模态 Popover。
- 悬停打开的内容对触摸设备可能不可达；如要支持触摸，请开启 `enableTouch`，并为相同信息提供可直接点击的触发方式。

## 当前限制

- 没有 `disabled`、`unmountOnHide`、独立关闭按钮或 onClose 事件；关闭由计时器、外部交互、Escape、滚动与失焦驱动。
- 不提供 FocusScope/FocusTrap；内容不会自动获得焦点，Tab 也不会进入内容。
- `onFocusOutside` 回调会被调用，但默认关闭始终被阻止。
- 内容焦点元素的 `tabindex="-1"` 由打开时设置，未在关闭时恢复；需要长期保留在页面中的内容建议使用 `forceMount` 时谨慎管理 Tab 顺序。
