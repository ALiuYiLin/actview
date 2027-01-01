---
description: ActView 原生 Popover：@floating-ui/dom 定位、Portal、Arrow、Anchor、焦点管理、模态模式、外部关闭与自定义锚点。
---

# Popover 弹出层 {#popover}

Popover 在触发器旁显示一个可聚焦的弹出面板。它使用共享的 Popper 定位、FocusScope 与 DismissableLayer，适合表单、设置面板和临时操作。

:::demo 受控 Popover：定位到触发器下方，打开后聚焦第一个输入框
demo/popover/basic
:::

## 特性

- 基于 `@floating-ui/dom` 的 `computePosition` / `autoUpdate` 定位；支持 `side`、`align`、偏移、翻转、碰撞边界、`shift`、`sticky`、`arrow` 与 `hideWhenDetached`。
- Content 默认 `role="dialog"`，通过 `aria-labelledby` 指向 Trigger，打开时聚焦第一个可聚焦内容。
- `PopoverTrigger` 设置 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls` 与 `data-state`；点击切换开关。
- `PopoverPortal` 把内容 Teleport 到 `body` 或指定容器。
- `PopoverArrow` 使用浮动元素的箭头 middle-ware，自动跟随 placement。
- `PopoverAnchor` 可把定位基准改成另一个元素或虚拟元素；Trigger 仍负责开关。
- 默认非模态；`modal` 开启焦点陷阱、页面滚动/指针锁、页面其余部分的无障碍隐藏与 `aria-modal`。
- 支持受控状态、`unmountOnHide`、`forceMount`、Escape、外部点击/焦点关闭和可取消的自动焦点回调。

## 安装与导入

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

```tsx
import {
  PopoverAnchor,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
```

`@floating-ui/dom` 是本包的运行时依赖，会随消费端构建进入实际使用的 Popover / HoverCard / Tooltip 代码。

## 结构

```tsx
<PopoverRoot>
  <PopoverTrigger>打开</PopoverTrigger>
  <PopoverPortal>
    <PopoverContent side="bottom" align="center" sideOffset={8}>
      <PopoverArrow />
      <button>第一个操作</button>
      <PopoverClose>完成</PopoverClose>
    </PopoverContent>
  </PopoverPortal>
</PopoverRoot>
```

## API

### PopoverRoot

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控打开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `modal` | `boolean` | `false` | 启用焦点陷阱、页面锁与模态无障碍行为 |
| `unmountOnHide` | `boolean` | `true` | 关闭后卸载 Content；`false` 时保留并隐藏 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求变更时调用 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open, close }` 函数 children |

`PopoverRoot` 不渲染 DOM 元素；它提供状态、id、Trigger 元素与 Popper Anchor 上下文。

### PopoverTrigger

默认渲染 `<button type="button">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 禁用触发器与点击切换 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |

设置 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`（打开时）、`data-state` 与 `id`。消费方 `onClick` 先执行，调用 `event.preventDefault()` 可以取消这次打开/关闭。Trigger 的点击不会作为外部交互处理。

### PopoverAnchor

默认渲染 `<div>`，设置 Popper 的定位基准。`reference` 可以是元素或实现 `getBoundingClientRect` 的虚拟元素。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `reference` | `ReferenceElement` | - | 自定义元素或虚拟锚点 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

存在 `PopoverAnchor` 时，`PopoverTrigger` 不再更新定位锚点；Trigger 仍记录打开状态和关闭后焦点恢复目标。Anchor 卸载后 Trigger 会恢复为默认锚点。

### PopoverPortal

`to` 接受 CSS 选择器或元素，默认 Teleport 到 `body`；`disabled` 时原地渲染。

### PopoverContent

默认渲染 Content 根节点本身，带 `role="dialog"`、`aria-labelledby`（Trigger）、`data-state`、`data-side`、`data-align` 与 `tabindex="-1"`。没有额外的定位包裹元素，定位样式直接应用在 Content 根节点上。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 始终渲染并显示 Content（适合外部动画控制） |
| `disableOutsidePointerEvents` | `boolean` | Root.modal | 锁定页面指针事件 |
| `onOpenAutoFocus` | `(event: Event) => void` | - | 自动聚焦前调用；`preventDefault` 可取消默认聚焦 |
| `onCloseAutoFocus` | `(event: Event) => void` | - | 恢复焦点前调用；`preventDefault` 可取消恢复 |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | - | Escape 关闭前调用；可取消 |
| `onPointerDownOutside` | `(event: PointerEvent) => void` | - | 外部 pointerdown 时调用 |
| `onFocusOutside` | `(event: FocusEvent) => void` | - | 焦点移到外部时调用 |
| `onInteractOutside` | `(event: PointerEvent \| FocusEvent) => void` | - | 外部交互时调用 |
| `as` / `asChild` | `string` / `boolean` | `'div'` / `false` | 渲染方式 |

Content 还接受以下 Popper 定位 props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | 首选方向 |
| `sideOffset` | `number` | `0` | 与触发器主轴的距离；有 Arrow 时会加箭头高度 |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | 对齐方式 |
| `alignOffset` | `number` | `0` | 对齐轴偏移 |
| `avoidCollisions` | `boolean` | `true` | 使用 flip / shift 避免溢出 |
| `collisionBoundary` | `Element \| null \| Array<Element \| null>` | `[]` | 碰撞边界；为空时使用视口 |
| `collisionPadding` | `number \| Partial<Record<Side, number>>` | `0` | 距离边界的留白 |
| `sticky` | `'partial' \| 'always'` | `'partial'` | shift 的粘性策略 |
| `hideWhenDetached` | `boolean` | `false` | 触发器移出视口时隐藏内容 |
| `hideShiftedArrow` | `boolean` | `true` | 箭头无法居中时隐藏 |
| `arrowPadding` | `number` | `0` | 箭头与内容边缘的留白 |
| `positionStrategy` | `'fixed' \| 'absolute'` | `'fixed'` | CSS 定位策略 |
| `updatePositionStrategy` | `'optimized' \| 'always'` | `'optimized'` | 使用 autoUpdate 的动画帧策略 |
| `reference` | `ReferenceElement` | Root 锚点 | 单次 Content 的自定义定位基准 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 内容方向与箭头 transform-origin |

Content 根节点设置与 Popper 同名的 CSS 变量，并映射为 Popover 变量：`--reka-popover-content-transform-origin`、`--reka-popover-content-available-width`、`--reka-popover-content-available-height`、`--reka-popover-trigger-width`、`--reka-popover-trigger-height`。

#### 模态、焦点与关闭

- 非模态：打开时把焦点移入 Content 的第一个可聚焦元素（没有时聚焦 Content）；Tab 在首尾循环，但程序化焦点可以离开。焦点移到外部时默认关闭，且不会把焦点抢回 Trigger。
- `modal={true}`：Tab 与程序化焦点都不能离开 Content；`aria-modal="true"`，页面滚动、指针事件与其余无障碍树在打开时被锁定/隐藏。此时焦点离开会被拉回，不关闭。
- 关闭后，若关闭来源是 Escape、Close 按钮或 Trigger 点击，焦点返回 Trigger；若来源是外部交互，通常不返回。`onCloseAutoFocus` 可以阻止默认恢复。
- 点击 Trigger 由 Trigger 自己切换；外部 pointerdown 才进入 DismissableLayer。外部回调调用 `event.preventDefault()` 可以取消对应关闭。
- Escape 调用 `onEscapeKeyDown`，未被阻止时关闭。`forceMount` 或 `unmountOnHide={false}` 下组件会保留或显示 Content 的可见性语义，保持与 Collapsible 一致：`forceMount` 关闭时仍显示，`unmountOnHide={false}` 关闭后隐藏。

### PopoverArrow

默认 `as="svg"`，宽 10、高 5；也可使用 `as` / `asChild` 与 `rounded`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `number` | `10` | SVG 宽度 |
| `height` | `number` | `5` | SVG 高度 |
| `rounded` | `boolean` | `false` | 使用圆角箭头路径（不适用于自定义 `asChild`） |
| `as` / `asChild` | `string` / `boolean` | `'svg'` / `false` | 渲染方式 |

箭头会根据最终 placement 自动翻转/旋转，并在被移位到无法居中时隐藏；消费方只需要提供 `fill` / `stroke`。

### PopoverClose

默认渲染 `<button type="button">`，点击请求关闭。内部关闭先执行，再调用消费方 `onClick`；不能通过点击回调阻止关闭，请使用受控状态。

## 定位与样式

```css
.popover-content {
  width: 300px;
  padding: 16px;
  border-radius: 10px;
  background: var(--surface);
  box-shadow: 0 18px 48px rgb(15 23 42 / 20%);
}

.popover-arrow {
  fill: var(--surface);
}
```

Content 的定位由 `position: fixed|absolute`、`left`、`top` 与 `data-side` / `data-align` 管理。请避免在消费方样式中覆盖这些定位声明；内容根节点仍是可样式化的普通元素，可以使用 `--reka-popover-trigger-width` 等变量让内容匹配触发器宽度。

## 可访问性

- 每个 Popover 都需要可读名称：Content 的 `aria-labelledby` 指向 Trigger 的文本；如果 Trigger 只有图标，请给它 `aria-label`。
- 非模态适合不打断当前流程的轻量编辑；模态模式会锁住页面其余部分，应只在确实需要用户先处理弹层时使用。
- 弹层内应提供清晰的关闭方式（PopoverClose、Escape 或显式操作）。
- 不要让 `forceMount` 的内容在不可见时仍在 Tab 顺序中；与 `aria-hidden` 一起使用时需自行确保没有可聚焦后代。
- 外部点击通常立即关闭，非模态 Popover 不承诺恢复焦点；键盘用户仍可用 Escape 或关闭按钮返回。

另导出 `usePopoverContext` 供自定义部件组合。完整键盘与焦点约定见[可访问性](/guide/accessibility)。

## 当前限制

- Popper 只实现了核心定位 props；未实现 Reka 的 `sideFlip`、`fallbackAxisSideDirection`、`alignFlip`、`prioritizePosition`、`disableUpdateOnLayoutShift` 与 `memoDependencies`。当前 flip 覆盖主轴与交叉轴的基本碰撞翻转，但不支持垂直于首选轴的 fallback side 顺序。
- 模态 Popover 的页面锁、`aria-hidden` 与他页隐藏按关闭请求立即释放，不会像 Dialog 一样保持到退出动画结束；如果需要在退出动画期间保持锁，请使用受控状态或外部遮罩。
- 没有指向 Trigger 的 `onPointerDownOutside` 回调；Trigger 点击由 Trigger 自己处理。
- 不提供 Field 集成或 Reka 的 agent 注册 API。
