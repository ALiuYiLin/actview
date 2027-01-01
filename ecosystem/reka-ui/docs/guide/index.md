---
description: 安装 @actview/reka-ui，在 ActView 应用中使用 Dialog、Tabs、Checkbox、受控状态、动画与 SSR。
---

# 安装与使用 {#installation}

`@actview/reka-ui` 是 Reka UI 的 ActView 原生移植。当前提供 Dialog、Tabs、Checkbox 三个组件族的 P1 核心切片；组件是无样式的，只提供行为、状态与 ARIA 语义。

## 安装

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

如果项目还没有配置 ActView 的 JSX 编译器，可按 ActView 应用本身的方式加入 `@actview/compiler/vite`：

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

`@actview/reka-ui` 的组件已经预编译，消费方不需要为组件库注册额外插件；上面的编译器配置用于你自己的 `.tsx` 页面组件。

## 导入方式

每个组件族都有独立子路径，推荐按组件族深导入：

```tsx
import { DialogRoot, DialogTrigger } from '@actview/reka-ui/dialog'
import { TabsRoot, TabsList, TabsTrigger } from '@actview/reka-ui/tabs'
import { CheckboxRoot, CheckboxIndicator } from '@actview/reka-ui/checkbox'
```

根入口也导出全部当前组件：

```tsx
import { DialogRoot, TabsRoot, CheckboxRoot } from '@actview/reka-ui'
```

根入口经过树摇后只包含实际使用的组件族；子路径适合希望明确依赖边界的应用。

## 第一个 Dialog

```tsx
import { ref } from 'actview'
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

export function DeleteProjectDialog() {
  const open = ref(false)

  return (
    <DialogRoot
      open={open.value}
      onOpenChange={(next) => {
        open.value = next
      }}
    >
      <DialogTrigger>删除项目</DialogTrigger>
      <DialogPortal>
        <DialogOverlay class="dialog-overlay" />
        <DialogContent class="dialog-content">
          <DialogTitle>确认删除？</DialogTitle>
          <DialogDescription>删除后无法恢复。</DialogDescription>
          <DialogClose>取消</DialogClose>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  )
}
```

示例特意使用受控写法：`open` 由父组件持有，`DialogContent` 的 Escape、遮罩点击与关闭按钮最终都通过 `onOpenChange(false)` 请求关闭。

## 受控与非受控

三个组件族采用同一套受控语义：传入受控值时父组件拥有最终状态；不传时组件内部维护状态，并通过回调报告请求的变化。

### Dialog

```tsx
const open = ref(false)

<DialogRoot
  open={open.value}
  onOpenChange={(next) => (open.value = next)}
>
  {/* ... */}
</DialogRoot>
```

### Tabs

```tsx
const tab = ref<string | number>('profile')

<TabsRoot
  modelValue={tab.value}
  onUpdateModelValue={(next) => (tab.value = next)}
>
  {/* ... */}
</TabsRoot>
```

### Checkbox

```tsx
const accepted = ref(false)

<CheckboxRoot
  modelValue={accepted.value}
  onUpdateModelValue={(next) => {
    accepted.value = next === true
  }}
>
  <CheckboxIndicator>✓</CheckboxIndicator>
</CheckboxRoot>
```

受控组件收到变化请求时先调用回调；如果父组件没有把新值传回来，组件不会私自改变受控状态。下一次相同请求仍会再次回调。

## 样式与状态

库不附带 CSS。组件通过 `data-state`、`data-disabled`、`aria-*` 和自定义 `class` 暴露状态，例如：

```css
.dialog-content[data-state='open'] {
  animation: dialog-in 180ms ease-out;
}

.dialog-content[data-state='closed'] {
  animation: dialog-out 220ms ease-in forwards;
}

.tabs-trigger[data-state='active'] {
  border-bottom-color: currentColor;
}

.checkbox[data-state='checked'],
.checkbox[data-state='indeterminate'] {
  background: var(--accent);
}
```

`DialogContent` 在关闭请求后先把 `data-state` 切换为 `closed`，再等待 CSS transition / animation 结束才卸载；`CheckboxIndicator` 的退出同理。动画期间滚动锁与页面锁保持有效，重新打开会取消待卸载。

在 ActView VitePress 中使用 `@10coding/jsx-scoped` 时，`.scoped.css` 会按文件生成 scope。组件会把 VitePress 注入的 `scopedId="data-v-xxx"` 展开为根 DOM 的 `data-v-xxx` 属性，因此可以直接在文件级样式里写 `.dialog-content`、`.tabs-trigger`、`.checkbox` 等根节点选择器，不需要手动加 `:global()`。

`DialogPortal` 默认把内容 Teleport 到 `body`。自定义容器可直接传选择器：

```tsx
<div id="dialog-root" />

<DialogPortal to="#dialog-root">
  <DialogOverlay />
  <DialogContent>{/* ... */}</DialogContent>
</DialogPortal>
```

## 服务端渲染

三个组件族在初始 SSR 中可输出正确结构：

- `DialogRoot` 默认关闭时不输出内容子树；初始 `open` 为 `true` 时会输出对话框和 Portal 内容。
- `TabsRoot` / `TabsList` / `TabsTrigger` / `TabsContent` 输出对应的 ARIA 角色和关联 ID。
- `CheckboxRoot` 输出 `role="checkbox"`，带 `name` 时同时输出参与表单提交的隐藏输入。

浏览器 API（焦点、滚动锁、外部点击、动画观察）只在客户端生命周期和交互中运行。自定义部件 `id` 的首次服务端关联可能与客户端校准值不同，水合后应以最终 DOM 为准，或在需要严格一致时使用默认生成 ID。

## 下一步

- [与 Reka UI 的差异](/guide/differences)：函数 children、`asChild`、事件命名与当前限制。
- [可访问性](/guide/accessibility)：三个组件族的键盘与焦点行为。
- [Dialog](/components/dialog)、[Tabs](/components/tabs)、[Checkbox](/components/checkbox)：完整 API 与示例。
