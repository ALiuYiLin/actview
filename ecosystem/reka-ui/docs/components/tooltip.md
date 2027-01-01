---
description: ActView 原生 Tooltip：Provider 延迟、焦点打开、可悬停内容、aria-describedby、共享 Popper 定位、Arrow 与键盘关闭。
---

# Tooltip 工具提示 {#tooltip}

Tooltip 在悬停或键盘聚焦时显示一小段补充说明。它不移动焦点，也不应承载交互式内容；所有 Tooltip 都必须位于 `TooltipProvider` 内。

:::demo 工具栏提示：Provider 延迟、焦点立即打开与可悬停内容
demo/tooltip/basic
:::

## 特性

- `TooltipProvider` 提供 `delayDuration`（默认 700ms）、`skipDelayDuration`（默认 300ms）、禁用策略与 `content` 默认定位 props。
- 焦点进入触发器立即打开；悬停按 Provider 的延迟打开；失焦/点击关闭。
- 悬停后可把指针移入内容继续阅读；离开内容后短暂保留再关闭。
- Trigger 设置 `aria-describedby`（仅在打开时）指向 Content；Content 使用 `role="tooltip"`。
- 使用共享 Popper 定位与 Arrow；支持全部 Popover 的 Popper 定位 props（不包括 Popover 弹层专属的焦点/关闭逻辑）。
- `disableHoverableContent`、`disableClosingTrigger`、`disabled` 与 `ignoreNonKeyboardFocus` 均可由 Provider 默认、Root 覆盖。
- 打开另一个 Tooltip 会关闭其它已打开的 Tooltip；触发器滚动时关闭。
- 受控 `open` / `defaultOpen` / `onOpenChange` 与函数 children 作用域 `{ open }`。

## 安装与导入

```tsx
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'
```

```tsx
<TooltipProvider delayDuration={500}>
  <TooltipRoot>
    <TooltipTrigger>帮助</TooltipTrigger>
    <TooltipPortal>
      <TooltipContent side="top" sideOffset={8}>
        <TooltipArrow />
        简短说明
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</TooltipProvider>
```

`TooltipProvider` 是必需的；`TooltipRoot` 在 Provider 外会抛出错误。

## API

### TooltipProvider

不渲染 DOM，只提供共享计时与默认行为。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `delayDuration` | `number` | `700` | 悬停延迟（毫秒） |
| `skipDelayDuration` | `number` | `300` | 关闭后再次悬停时共享延迟的窗口 |
| `disableHoverableContent` | `boolean` | `false` | 不允许把指针移入内容 |
| `disableClosingTrigger` | `boolean` | `false` | 点击触发器不关闭 |
| `disabled` | `boolean` | `false` | 禁用所有后代 Tooltip |
| `ignoreNonKeyboardFocus` | `boolean` | `false` | 只有 `:focus-visible` 的聚焦才打开 |
| `content` | `TooltipContentProps` | - | 所有 Content 的 Popper 定位默认值 |

`content` 只对 Popper 定位 props 生效（`side`、`align`、偏移、碰撞、`positionStrategy`、`arrowPadding` 等）；事件回调、强制挂载与视觉样式请直接传给每个 `TooltipContent`。

### TooltipRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控打开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `delayDuration` | `number` | Provider | 本 Tooltip 的悬停延迟 |
| `disableHoverableContent` | `boolean` | Provider | 覆盖 Provider 设置 |
| `disableClosingTrigger` | `boolean` | Provider | 覆盖 Provider 设置 |
| `disabled` | `boolean` | Provider | 覆盖 Provider 设置 |
| `ignoreNonKeyboardFocus` | `boolean` | Provider | 覆盖 Provider 设置 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求变更时调用 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open }` 函数 children |

### TooltipTrigger

默认渲染 `<button type="button">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reference` | `ReferenceElement` | - | 自定义定位锚点 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |

设置 `aria-describedby`（打开时指向 Content）、`data-state="closed|delayed-open|instant-open"` 与 `data-grace-area-trigger`。行为：

- `pointermove`：按 Provider 是否处于“刚打开过”的窗口决定等待延迟还是立即打开。
- `focus`：立即打开；当 `ignoreNonKeyboardFocus` 为真且焦点不是键盘可见焦点时不打开。
- `blur`：关闭。
- `pointerleave`：默认开始一个短暂的悬停保持窗口；若 `disableHoverableContent` 为真则立即关闭。
- `pointerdown` / `click`：默认关闭；`disableClosingTrigger` 时都不关闭。

这些处理器与消费方传入的对应事件处理器合并执行。

### TooltipPortal

`to` 接受选择器或元素，默认 Teleport 到 `body`；`disabled` 时原地渲染。

### TooltipContent

默认渲染带 `role="tooltip"` 的 Content 根节点，并设置 `data-state`、`data-side`、`data-align`、`id` 与稳定 CSS 变量。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 始终渲染并显示 Content |
| `ariaLabel` | `string` | - | 覆盖 Tooltip 的可访问描述文本 |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | - | Escape 关闭前调用；可取消 |
| `onPointerDownOutside` | `(event: PointerEvent) => void` | - | 外部 pointerdown 时调用；可取消 |
| `onFocusOutside` | `(event: FocusEvent) => void` | - | 焦点移出时调用；默认不关闭 |
| `onInteractOutside` | `(event: PointerEvent \| FocusEvent) => void` | - | 外部交互时调用 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

Content 也接受与 [PopoverContent](/components/popover) 相同的 Popper 定位 props：`side`（Tooltip 默认 `'top'`）、`sideOffset`、`align`、`alignOffset`、`avoidCollisions`、`collisionBoundary`、`collisionPadding`、`arrowPadding`、`hideShiftedArrow`、`sticky`、`hideWhenDetached`、`positionStrategy`、`updatePositionStrategy`、`reference`、`dir`。

它设置 `--reka-tooltip-content-transform-origin`、`--reka-tooltip-content-available-width/height`、`--reka-tooltip-trigger-width/height` 等 CSS 变量。`forceMount` 关闭时仍显示 Content；没有 `unmountOnHide` 选项，未使用 `forceMount` 时关闭后等待退出动画再卸载。

默认内容可悬停：触发器 `pointerleave` 不会立即关闭，指针进入 Content 会取消关闭计时；离开 Content 经过短暂保持后关闭。Escape 与外部 pointerdown 立即关闭。

### TooltipArrow

与 PopoverArrow 相同的共享箭头，默认 `svg`、宽 10、高 5，支持 `width`、`height`、`rounded`、`as` / `asChild`。

## 共享延迟

`TooltipProvider` 记录最近是否有 Tooltip 打开。一个 Tooltip 打开后，状态从“需要延迟”切换为“立即打开”；关闭后经过 `skipDelayDuration` 再恢复为需要延迟。因此用户在相邻的图标按钮之间移动时，第二个 Tooltip 可以立即出现。焦点触发的打开始终立即执行，不经由悬停延迟。

Provider 的 `disabled` 与 Root 的 `disabled` 会阻止打开；Root 可以分别覆盖 Provider 的 `delayDuration`、`disableHoverableContent`、`disableClosingTrigger` 与 `ignoreNonKeyboardFocus`。

## 受控状态

```tsx
const open = ref(false)

<TooltipProvider>
  <TooltipRoot
    open={open.value}
    onOpenChange={(next) => {
      open.value = next
    }}
  >
    {/* trigger / portal / content */}
  </TooltipRoot>
</TooltipProvider>
```

受控父组件拒绝新值时，Timer 已触发的请求仍会通过 `onOpenChange` 报告，但 Content 的最终显示跟随父值。

## 可访问性

- Trigger 必须有可读名称：可见文本或 `aria-label`。Tooltip 只补充说明，不能成为 Trigger 的唯一标签。
- 打开时 Trigger 的 `aria-describedby` 指向 Content；关闭后移除关联。Content 使用 `role="tooltip"`，并可由 `ariaLabel` 覆盖描述文本。
- 键盘聚焦 Trigger 会立即打开，Escape 关闭；不要用脚本拦截用户按 Escape 的退出路径。
- Tooltip 只应包含简短、非交互文本。它不会移动焦点、不会纳入 Tab 顺序，也不适合放按钮、链接或表单；交互式内容请用 [Popover](/components/popover)。
- 触摸与无法悬停的用户可能看不到 Tooltip；同一信息应在页面文本、帮助面板或其他可访问方式中出现。
- 需要避免鼠标切换标签页等非键盘焦点误触发时，可使用 `ignoreNonKeyboardFocus`。设置后非 `:focus-visible` 的焦点不会打开。

## 当前限制

- TooltipProvider 是必需的，且不提供跨 iframe / 自定义窗口的事件总线。
- `TooltipContent` 直接把 `role="tooltip"` 放在可见内容元素上；Reka 的隐藏描述节点方案未逐字移植，但 `aria-describedby` 的语义保持一致。
- 指针离开 Trigger / Content 到最终关闭之间使用固定的约 150ms 保持窗口，没有单独配置项；它不是几何 grace-area 计算。
- `Provider.content` 只应用 Popper 定位 props，事件回调、`forceMount` 与样式请放在单个 Content 上。
- 不提供 Field 集成或 Reka 的 agent 注册 API。
