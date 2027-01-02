---
description: ActView 原生 Dialog：模态焦点陷阱、Escape/外部点击关闭、嵌套层、焦点恢复、页面锁与退出动画。
---

# Dialog 对话框 {#dialog}

Dialog 在当前页面上方展示一个窗口，默认模态时让下层页面不可交互并对辅助技术隐藏。它由若干可组合部件组成，当前范围来自 Reka UI 的 Dialog，但使用 ActView JSX 与回调 props。

:::demo 基础模态对话框：打开后自动聚焦、按 Escape 或点击遮罩关闭，焦点返回触发按钮
demo/dialog/basic
:::

## 特性

- 支持模态与非模态模式。
- 模态打开时自动启用焦点陷阱、滚动锁、页面指针锁与辅助技术隐藏。
- 支持受控与非受控的 `open` 状态。
- 支持嵌套对话框，一次只关闭最上层；Escape、外部 pointerdown 与关闭后焦点恢复均按层处理。
- 支持 CSS transition / animation 退出：动画结束后再卸载，退出过程中重新打开会取消卸载。
- `unmountOnHide={false}` 保留节点并隐藏；`forceMount` 保留节点且由消费方控制可见性。
- 不包含样式，通过 `data-state`、ARIA 与 `class` 自定义外观。

## 安装

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

推荐从组件族子路径导入：

```tsx
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
```

## 结构

```tsx
<DialogRoot>
  <DialogTrigger>打开</DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent>
      <DialogTitle>标题</DialogTitle>
      <DialogDescription>说明文字</DialogDescription>
      <DialogClose>关闭</DialogClose>
    </DialogContent>
  </DialogPortal>
</DialogRoot>
```

`DialogRoot` 的 children 可以是函数，取得 `{ open, close }`：

```tsx
<DialogRoot>
  {({ open, close }) => (
    <>
      <DialogTrigger>{open ? '打开中' : '打开'}</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
          <DialogDescription>说明文字</DialogDescription>
          <button type="button" onClick={close}>完成</button>
        </DialogContent>
      </DialogPortal>
    </>
  )}
</DialogRoot>
```

## API

### DialogRoot

包含对话框的全部上下文与状态，不渲染默认 DOM。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | - | 受控打开状态；`undefined` 表示非受控 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `modal` | `boolean` | `true` | 模态陷阱、页面锁、辅助技术隐藏与遮罩显示 |
| `unmountOnHide` | `boolean` | `true` | 关闭后卸载内容；设为 `false` 时保留并隐藏 |
| `onOpenChange` | `(open: boolean) => void` | - | 请求打开或关闭时调用 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通内容或 `{ open, close }` 函数 children |

### DialogTrigger

打开或关闭对话框的按钮，默认渲染 `<button>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `disabled` | `boolean` | - | 禁止交互 |
| `children` | 节点或函数 | - | 叶子部件的函数 children 接收属性对象与 `ref` |

其余 DOM 属性会传入根元素。`DialogTrigger` 设置 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls` 与 `data-state`。

### DialogPortal

通过 ActView Teleport 把子树移出当前 DOM 层级，默认目标是 `body`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `to` | `string \| Element \| null` | `'body'` | 目标选择器或元素 |
| `disabled` | `boolean` | `false` | 为 `true` 时原地渲染 |
| `children` | 节点 | - | 要传送的内容 |

SSR 中 Teleport 内联输出，水合后移动到目标容器。

### DialogOverlay

默认模态的遮罩层，非模态模式下不渲染。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `forceMount` | `boolean` | `false` | 关闭时仍挂载，由消费方控制可见性 |

设置 `data-state="open|closed"`。在 `unmountOnHide={false}` 且关闭时保留节点并隐藏。

### DialogContent

对话框内容容器，默认渲染 `<div role="dialog">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `forceMount` | `boolean` | `false` | 关闭时仍挂载，由消费方控制可见性 |
| `trapFocus` | `boolean` | 模态时为 `true` | 是否启用 Tab / 编程焦点陷阱 |
| `disableOutsidePointerEvents` | `boolean` | 模态时为 `true` | 打开期间禁用页面 pointer-events |
| `onOpenAutoFocus` | `(event: Event) => void` | - | 打开后自动聚焦前调用，可 `preventDefault()` |
| `onCloseAutoFocus` | `(event: Event) => void` | - | 退出完成后恢复焦点前调用，可 `preventDefault()` |
| `onEscapeKeyDown` | `(event: KeyboardEvent) => void` | - | Escape 关闭前调用，可 `preventDefault()` |
| `onPointerDownOutside` | `(event: PointerEvent) => void` | - | 内容外 pointerdown 时调用，可 `preventDefault()` |
| `onInteractOutside` | `(event: PointerEvent) => void` | - | 同一次外部交互也调用，可 `preventDefault()` |

自动设置 `role="dialog"`、`aria-modal`、`aria-labelledby`、`aria-describedby`、`data-state` 和 `tabindex="-1"`；`id` 可自定义，触发器的 `aria-controls` 会同步。

开启焦点陷阱时：打开后聚焦内容内第一个可键盘聚焦元素，`Tab` / `Shift+Tab` 在首尾循环，编程聚焦到外部会被拉回。关闭后焦点优先回到打开前聚焦的元素，否则回到 `DialogTrigger`。

### DialogClose

默认渲染 `<button>`，点击请求关闭。支持 `as`、`asChild` 及 DOM 属性。

### DialogTitle

默认渲染 `<h2>`，设置对话框的标题 ID 并作为 `aria-labelledby` 目标。支持 `as`、`asChild` 和自定义 `id`。

### DialogDescription

默认渲染 `<p>`，设置描述 ID 并作为 `aria-describedby` 目标。支持 `as`、`asChild` 和自定义 `id`。

## 动画与挂载策略

关闭请求发生后，内容/遮罩先把 `data-state` 切成 `closed`，`Presence` 通过 Web Animations API 观察元素上的 CSS transition / animation，全部结束后再卸载。没有可用动画时在提交后的微任务中卸载。

```css
.dialog-content[data-state='open'] {
  animation: dialog-in 180ms ease-out;
}

.dialog-content[data-state='closed'] {
  animation: dialog-out 220ms ease-in forwards;
}

@keyframes dialog-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes dialog-out {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(8px); }
}
```

`forceMount` 只负责保留节点，不负责隐藏；关闭状态仍保留在 DOM 中，消费方可以自行决定 CSS。`unmountOnHide={false}` 则由库在关闭且无退出动画后把节点隐藏。

:::demo 嵌套对话框：一次只关闭最上层，Escape、焦点与页面锁逐层恢复
demo/dialog/nested
:::

:::demo CSS 退出动画：data-state 变为 closed 后等待动画结束再卸载，退出期间重新打开会取消卸载
demo/dialog/animation
:::

## 其他用法

### 异步提交后关闭

通过受控 `open` 与 `onOpenChange`，在异步操作完成后主动关闭：

```tsx
import { ref } from 'actview'

const open = ref(false)
const saving = ref(false)

async function save() {
  await new Promise((resolve) => setTimeout(resolve, 600))
}

<DialogRoot
  open={open.value}
  onOpenChange={(next) => {
    if (!saving.value) open.value = next
  }}
>
  <DialogTrigger>编辑</DialogTrigger>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent>
      <DialogTitle>保存修改</DialogTitle>
      <DialogDescription>提交完成前不能关闭。</DialogDescription>
      <form
        onSubmit={async (event) => {
          event.preventDefault()
          saving.value = true
          await save()
          saving.value = false
          open.value = false
        }}
      >
        <button type="submit" disabled={saving.value}>
          {saving.value ? '保存中…' : '保存'}
        </button>
      </form>
    </DialogContent>
  </DialogPortal>
</DialogRoot>
```

### 自定义 Portal 容器

```tsx
<div id="dialog-root" />

<DialogRoot>
  <DialogTrigger>打开</DialogTrigger>
  <DialogPortal to="#dialog-root">
    <DialogOverlay />
    <DialogContent>
      <DialogTitle>标题</DialogTitle>
      <DialogDescription>说明。</DialogDescription>
    </DialogContent>
  </DialogPortal>
</DialogRoot>
```

## 当前限制

- 不提供 `onFocusOutside` 与 focusOutside 自动关闭。
- 不输出 Reka 的 `data-nested-dialog-open` 与 `--nested-dialogs` CSS 变量；嵌套行为支持，但样式变量需自行维护。
- 省略 `DialogTitle` 或 `DialogDescription` 时不会发出开发期警告；请保证 ARIA 引用有目标元素。

更多键盘细节与无障碍说明见[可访问性](/guide/accessibility)。API 与 Reka 的通用差异见[与 Reka UI 的差异](/guide/differences)。
