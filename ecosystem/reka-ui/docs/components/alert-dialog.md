---
description: ActView 原生 AlertDialog：强制模态的警告对话框、alertdialog 语义、初始聚焦取消按钮、禁止外部点击关闭与共享 Dialog 底座。
---

# AlertDialog 警告对话框 {#alert-dialog}

AlertDialog 用于需要用户明确确认的中断式场景，例如删除、发布或不可逆操作。它复用 Dialog 的模态底座，但固定使用 `role="alertdialog"`、初始聚焦 Cancel，并阻止点击外部关闭。

:::demo 警告对话框：初始聚焦取消，遮罩点击不关闭
demo/alert-dialog/basic
:::

## 特性

- 强制模态：焦点陷阱、页面滚动与指针锁、对辅助技术隐藏页面其余部分。
- `role="alertdialog"`、`aria-modal="true"`、`aria-labelledby` / `aria-describedby` 自动关联。
- 打开时初始焦点移到 `AlertDialogCancel`；没有 Cancel 时不额外强制聚焦。
- 点击遮罩或内容外部会先调用 `onPointerDownOutside` / `onInteractOutside`，随后默认行为仍被阻止，不会关闭。
- `AlertDialogAction` / `AlertDialogCancel` 通过 DialogClose 关闭；Escape 仍会请求关闭，可由 `onEscapeKeyDown` 阻止。
- `AlertDialogCancel` 自动注册为初始焦点目标；`AlertDialogAction` 不注册。
- 共享批次 3 的 FocusScope / DismissableLayer 底座，保持与 Dialog 一致的层叠和焦点行为。

## 安装与导入

```tsx
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@actview/reka-ui/alert-dialog'
```

## 结构

```tsx
<AlertDialogRoot>
  <AlertDialogTrigger>删除项目</AlertDialogTrigger>
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogContent>
      <AlertDialogTitle>确认删除？</AlertDialogTitle>
      <AlertDialogDescription>删除后无法恢复。</AlertDialogDescription>
      <AlertDialogCancel>取消</AlertDialogCancel>
      <AlertDialogAction>确认删除</AlertDialogAction>
    </AlertDialogContent>
  </AlertDialogPortal>
</AlertDialogRoot>
```

## API

### AlertDialogRoot

与 `DialogRoot` 相同的 props，但不接受 `modal`，始终按模态运行。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控的打开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `unmountOnHide` | `boolean` | `true` | 关闭后卸载 Content；`false` 时保留并隐藏 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求变更时调用 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ open, close }` 函数 children |

### AlertDialogTrigger

默认渲染 `<button type="button">`，打开对话框。设置 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`（打开时）与 `data-state`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 禁用触发器 |
| `as` / `asChild` | `string` / `boolean` | `'button'` / `false` | 渲染方式 |

它复用 DialogTrigger 的点击顺序：内部切换先执行，再调用消费方 `onClick`。需要阻止打开时请使用受控状态或禁用触发器。

### AlertDialogPortal

把内容 Teleport 到 `body` 或指定容器。`to` 接受选择器或元素；`disabled` 时原地渲染。

### AlertDialogOverlay

默认渲染一个无样式的遮罩元素，支持 `forceMount`、`as` / `asChild`。模态打开期间被隐藏的页面等同于 Dialog。

### AlertDialogContent

默认渲染带 `role="alertdialog"` 的容器，接受 DialogContent 的 props：

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `forceMount` | `boolean` | `false` | 关闭时也保留节点 |
| `trapFocus` | `boolean` | `true` | Tab 与程序化焦点陷阱 |
| `disableOutsidePointerEvents` | `boolean` | `true` | 启用页面指针锁 |
| `onOpenAutoFocus` | `(event: Event) => void` | - | 聚焦 Cancel 前调用；`preventDefault` 可取消默认聚焦 |
| `onCloseAutoFocus` | `(event: Event) => void` | - | 关闭时恢复焦点前调用；可取消恢复 |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | - | Escape 关闭前调用；可取消关闭 |
| `onPointerDownOutside` | `(event: PointerEvent) => void` | - | 外部 pointerdown 时调用；默认关闭被 AlertDialog 阻止 |
| `onInteractOutside` | `(event: PointerEvent \| FocusEvent) => void` | - | 外部交互时调用；默认关闭被阻止 |

Content 的初始 `onOpenAutoFocus` 默认行为会查找当前注册的 `AlertDialogCancel` 并聚焦它。之后 Dialog 的焦点陷阱负责 Tab/Shift+Tab 循环与程序化焦点恢复；焦点最终在退出动画完成后返回打开前的元素。

### AlertDialogTitle 与 AlertDialogDescription

分别提供可访问名称与描述，默认 `h2` 与 `p`。它们通过稳定的 id 与 Content 的 `aria-labelledby` / `aria-describedby` 关联。

### AlertDialogAction 与 AlertDialogCancel

都是 `DialogClose` 的包装，默认 `<button>`；点击后请求关闭。

- **Action**：确认操作的按钮，不参与初始焦点注册。
- **Cancel**：取消或“稍后”按钮；挂载时注册为 AlertDialogContent 的初始焦点目标，卸载时释放。

这两个部件继承 DialogClose 的点击顺序：内部关闭先执行，再执行消费方 `onClick`；不要依靠它们的点击回调阻止关闭，请使用受控状态。

## 行为

- 外部点击与遮罩点击只会触发回调，不会关闭 AlertDialog。想要可点击外部关闭，请使用 [Dialog](/components/dialog) 或 [Popover](/components/popover)。
- Escape 会请求关闭；如果业务要求强制二选一，请在 `onEscapeKeyDown` 中调用 `preventDefault()`，但仍建议保留可预测的键盘出口。
- 打开时固定锁定页面滚动与指针事件，并隐藏页面其余部分的无障碍树；退出动画结束后恢复。
- 受控父组件拒绝 `onOpenChange(false)` 时对话框保持打开。Action/Cancel 的点击已触发内部关闭请求，因此需要由父值决定最终状态。
- 嵌套的其他浮层通过共享层栈工作：只有最上层接收 Escape 与外部关闭。

## 与 Dialog 的选择

| 场景 | 建议 |
| --- | --- |
| 删除、发布、不可逆操作 | AlertDialog |
| 表单、设置或非中断式详情面板 | Dialog 或 Popover |
| 点击外部即可关闭的轻量浮层 | Popover |
| 只需一段简短说明 | Tooltip 或 HoverCard |

AlertDialog 的视觉样式仍由消费方提供；`AlertDialogContent` 不自带居中、尺寸或背景。示例中的定位与配色均为演示样式。

## 可访问性

- 使用 `alertdialog` 而不是普通 `dialog`，让辅助技术知道这是一个需要立即回应的警告；不要用它展示普通信息。
- 始终提供 `AlertDialogTitle`；对破坏性操作建议同时提供 `AlertDialogDescription`。
- 初始焦点放在 Cancel 上，为键盘和触摸用户提供更安全的默认操作；确认按钮应使用清晰的动作名称。
- 确保焦点在打开期间不会逃出，并在关闭后回到触发按钮或打开前元素。
- 如果必须禁止 Escape，请提供明确的取消/确认按钮，避免键盘用户被困住。

## 当前限制

- AlertDialog 始终是模态的，没有 `modal={false}` 选项。
- 外部 pointerdown / interact 回调仍会触发，但 AlertDialog 总会阻止其默认关闭；不提供 `onFocusOutside` 自动关闭。
- 初始焦点依赖 `AlertDialogCancel` 注册；没有 Cancel 时不会自动选一个 Action。
- 不提供 Field 集成、标题缺失的开发期警告或自定义 `role`。
