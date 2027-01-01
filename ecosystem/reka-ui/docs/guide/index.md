---
description: 安装 @actview/reka-ui，在 ActView 应用中使用当前组件、受控状态、动画与 SSR。
---

# 安装与使用 {#installation}

`@actview/reka-ui` 是 Reka UI 的 ActView 原生移植。当前 0.5.0 提供 Dialog、AlertDialog、Popover、HoverCard、Tooltip、Tabs（含 Indicator）、Checkbox（含 Group）、RadioGroup、ToggleGroup、Toolbar、Collapsible、Accordion、Switch、Toggle、Label、AspectRatio、Avatar、Progress、Separator、VisuallyHidden，以及 Wave 2 的 Listbox、Select、Combobox、Autocomplete、Field、Form、PinInput、Slider、ScrollArea、Toast、DropdownMenu、ContextMenu、Menubar；组件是无样式的，只提供行为、状态与 ARIA 语义。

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

包的运行时依赖只有 `@floating-ui/dom`（供 Popover、HoverCard、Tooltip、Select、Combobox、菜单与 ToastPositioner 的共享 Popper 定位使用）；它不依赖 Vue、VueUse 或任何 Vue 生态包。`actview` 与 `@actview/jsx` 是 peer 依赖。

## 导入方式

每个组件族都有独立子路径，推荐按组件族深导入：

```tsx
import { DialogRoot, DialogTrigger } from '@actview/reka-ui/dialog'
import { AlertDialogRoot, AlertDialogTrigger } from '@actview/reka-ui/alert-dialog'
import { PopoverRoot, PopoverTrigger } from '@actview/reka-ui/popover'
import { HoverCardRoot, HoverCardTrigger } from '@actview/reka-ui/hover-card'
import { TooltipProvider, TooltipRoot, TooltipTrigger } from '@actview/reka-ui/tooltip'
import { TabsRoot, TabsList, TabsTrigger, TabsIndicator } from '@actview/reka-ui/tabs'
import { CheckboxRoot, CheckboxIndicator, CheckboxGroupRoot } from '@actview/reka-ui/checkbox'
import { RadioGroupRoot, RadioGroupItem } from '@actview/reka-ui/radio-group'
import { ToggleGroupRoot, ToggleGroupItem } from '@actview/reka-ui/toggle-group'
import { ToolbarRoot, ToolbarButton } from '@actview/reka-ui/toolbar'
import { AccordionRoot, AccordionItem } from '@actview/reka-ui/accordion'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from '@actview/reka-ui/collapsible'
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'
import { Toggle } from '@actview/reka-ui/toggle'
import { ProgressRoot, ProgressIndicator } from '@actview/reka-ui/progress'
import { Label } from '@actview/reka-ui/label'
import { Separator } from '@actview/reka-ui/separator'
import { ListboxRoot, ListboxContent, ListboxItem } from '@actview/reka-ui/listbox'
import { SelectRoot, SelectTrigger, SelectContent, SelectItem } from '@actview/reka-ui/select'
import { ComboboxRoot, ComboboxInput, ComboboxContent, ComboboxItem } from '@actview/reka-ui/combobox'
import { AutocompleteRoot, AutocompleteInput, AutocompleteContent, AutocompleteItem } from '@actview/reka-ui/autocomplete'
import { DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@actview/reka-ui/dropdown-menu'
import { ContextMenuRoot, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from '@actview/reka-ui/context-menu'
import { MenubarRoot, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from '@actview/reka-ui/menubar'
import { FieldRoot, FieldLabel, FieldControl, FieldError } from '@actview/reka-ui/field'
import { FormRoot } from '@actview/reka-ui/form'
import { PinInputRoot, PinInputInput } from '@actview/reka-ui/pin-input'
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from '@actview/reka-ui/slider'
import { ScrollAreaRoot, ScrollAreaViewport, ScrollAreaScrollbar, ScrollAreaThumb } from '@actview/reka-ui/scroll-area'
import { ToastProvider, ToastRoot, ToastTitle, ToastViewport } from '@actview/reka-ui/toast'
```

根入口也导出全部当前组件：

```tsx
import { DialogRoot, TabsRoot, CheckboxRoot, SwitchRoot, Toggle, ToggleGroupRoot, ToolbarRoot, AlertDialogRoot, PopoverRoot, SelectRoot, ComboboxRoot, DropdownMenuRoot, FieldRoot, SliderRoot, ToastProvider } from '@actview/reka-ui'
```

根入口经过树摇后只包含实际使用的组件族；Toolbar 会带上其复用的 Separator 与 ToggleGroup 实现，Combobox 会带上 Listbox，Autocomplete 会带上 Combobox 与 Listbox，Field 会带上 Form 与 Label，PinInput/Toast 会带上 VisuallyHidden。子路径适合希望明确依赖边界的应用。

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

有状态组件采用一致的受控原则：传入受控值时父组件拥有最终状态；不传时组件内部维护状态，并通过回调报告请求的变化。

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

### Toggle

```tsx
const bold = ref(false)

<Toggle
  aria-label="加粗"
  modelValue={bold.value}
  onUpdateModelValue={(next) => (bold.value = next)}
/>
```

### Switch

```tsx
const enabled = ref(false)

<SwitchRoot
  aria-label="启用通知"
  modelValue={enabled.value}
  onUpdateModelValue={(next) => {
    enabled.value = next === true
  }}
>
  <SwitchThumb />
</SwitchRoot>
```

### ToggleGroup

```tsx
const align = ref<string | undefined>('left')

<ToggleGroupRoot
  type="single"
  modelValue={align.value}
  onUpdateModelValue={(next) => {
    align.value = typeof next === 'string' ? next : undefined
  }}
>
  <ToggleGroupItem value="left">左</ToggleGroupItem>
  <ToggleGroupItem value="center">中</ToggleGroupItem>
</ToggleGroupRoot>
```

### Collapsible 与 Accordion

```tsx
const open = ref(false)

<CollapsibleRoot
  open={open.value}
  onOpenChange={(next) => {
    open.value = next
  }}
>
  <CollapsibleTrigger>高级设置</CollapsibleTrigger>
  <CollapsibleContent>设置内容</CollapsibleContent>
</CollapsibleRoot>
```

```tsx
const section = ref<string | undefined>('shipping')

<AccordionRoot
  type="single"
  collapsible
  modelValue={section.value}
  onUpdateModelValue={(next) => {
    section.value = typeof next === 'string' ? next : undefined
  }}
>
  {/* AccordionItem ... */}
</AccordionRoot>
```

### AlertDialog 与 Popover

```tsx
const confirmOpen = ref(false)

<AlertDialogRoot
  open={confirmOpen.value}
  onOpenChange={(next) => {
    confirmOpen.value = next
  }}
>
  <AlertDialogTrigger>删除项目</AlertDialogTrigger>
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogContent>
      <AlertDialogTitle>确认删除？</AlertDialogTitle>
      <AlertDialogCancel>取消</AlertDialogCancel>
      <AlertDialogAction>确认删除</AlertDialogAction>
    </AlertDialogContent>
  </AlertDialogPortal>
</AlertDialogRoot>
```

```tsx
const popoverOpen = ref(false)

<PopoverRoot
  open={popoverOpen.value}
  onOpenChange={(next) => {
    popoverOpen.value = next
  }}
>
  <PopoverTrigger>打开设置</PopoverTrigger>
  <PopoverPortal>
    <PopoverContent side="bottom" align="center">
      {/* 可聚焦内容 */}
    </PopoverContent>
  </PopoverPortal>
</PopoverRoot>
```

### Progress

Progress 的 `modelValue` 既可以是数值，也可以是 `null` / `undefined`（不确定进度）；非法值规范化为 `null` 并通过 `onUpdateModelValue` 通知：

```tsx
const progress = ref<number | null>(40)

<ProgressRoot
  modelValue={progress.value}
  onUpdateModelValue={(value) => {
    progress.value = value ?? null
  }}
>
  <ProgressIndicator />
</ProgressRoot>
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

当前组件族在初始 SSR 中可输出正确结构：

- `DialogRoot` 默认关闭时不输出内容子树；初始 `open` 为 `true` 时会输出对话框和 Portal 内容。
- `TabsRoot` / `TabsList` / `TabsTrigger` / `TabsContent` 输出对应的 ARIA 角色和关联 ID。
- `CheckboxRoot` 输出 `role="checkbox"`，带 `name` 时同时输出参与表单提交的隐藏输入。
- `CheckboxGroupRoot`、`RadioGroupRoot`、`ToggleGroupRoot` 与 `ToolbarRoot` 输出正确的角色/状态和初始 tab stop；组件的表单隐藏输入在服务端完成序列化。
- `CollapsibleRoot` 与 `AccordionRoot` 默认输出 ARIA 关联且不渲染关闭的内容；`TabsIndicator` 因为需要浏览器布局，在服务端与首次客户端渲染不输出。
- `AlertDialogRoot` / `AlertDialogContent` 输出 `alertdialog` 语义和标题/描述关联；`PopoverContent`、`HoverCardContent` 与 `TooltipContent` 在初始打开时输出对话框/提示角色与文本，定位坐标只在客户端计算。
- `Toggle`、`SwitchRoot` 输出对应 ARIA 状态，带 `name` 时输出隐藏原生输入；`ProgressRoot` 输出 progressbar 语义。
- `Avatar` 初始输出 Fallback 与暂时隐藏的图片节点；`VisuallyHidden` 的隐藏样式以合法 CSS 字符串输出。

浏览器 API（焦点、滚动锁、外部点击、动画观察）只在客户端生命周期和交互中运行。自定义部件 `id` 的首次服务端关联可能与客户端校准值不同，水合后应以最终 DOM 为准，或在需要严格一致时使用默认生成 ID。

## 下一步

- [与 Reka UI 的差异](/guide/differences)：函数 children、`asChild`、事件命名与当前限制。
- [可访问性](/guide/accessibility)：当前组件的键盘与焦点行为。
- [Dialog](/components/dialog)、[Tabs](/components/tabs)、[Checkbox](/components/checkbox)：完整 API 与示例。
- [AlertDialog](/components/alert-dialog)、[Popover](/components/popover)、[HoverCard](/components/hover-card)、[Tooltip](/components/tooltip)：批次 3 浮层。
- [RadioGroup](/components/radio-group)、[ToggleGroup](/components/toggle-group)、[Toolbar](/components/toolbar)。
- [Accordion](/components/accordion)、[Collapsible](/components/collapsible)。
- [Switch](/components/switch)、[Toggle](/components/toggle)、[Progress](/components/progress)：表单与反馈控件。
- [AspectRatio](/components/aspect-ratio)、[Avatar](/components/avatar)、[Label](/components/label)、[Separator](/components/separator)、[VisuallyHidden](/components/visually-hidden)：布局与辅助控件。
