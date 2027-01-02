---
description: ActView 原生 Tabs：受控/非受控、方向键与 RTL、自动/手动激活、ARIA 关联和 TabsIndicator 尺寸测量。
---

# Tabs 标签页 {#tabs}

Tabs 把多个内容区域组织成一组，每次只显示一个面板。当前实现包含 Root、List、Trigger、Content 与可选的 TabsIndicator，使用 ActView JSX 和回调 props。

:::demo 基础标签页：点击切换，方向键在标签间移动并自动激活
demo/tabs/basic
:::

## 特性

- 受控与非受控状态。
- 水平与纵向方向键导航，支持默认循环。
- `automatic` 聚焦即激活，`manual` 等待 Enter/Space 或点击。
- RTL 下交换左右方向键；Home/End 跳到首尾。
- 自动跳过禁用标签；没有选中项时第一个可用标签获得 tab stop。
- 触发器与面板自动建立 `aria-controls` / `aria-labelledby` 关联，自定义 `id` 会同步。
- 隐藏面板默认保留面板元素但卸载 children；`unmountOnHide={false}` 保留 children 并隐藏。
- `TabsIndicator` 在客户端测量当前触发器，并输出 `--reka-tabs-indicator-size / thickness / position` 供指示条样式定位。

## 安装与导入

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

```tsx
import {
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'
```

## 结构

```tsx
<TabsRoot defaultValue="profile">
  <TabsList aria-label="账户设置">
    <TabsTrigger value="profile">个人资料</TabsTrigger>
    <TabsTrigger value="security">安全</TabsTrigger>
    <TabsIndicator />
  </TabsList>
  <TabsContent value="profile">个人资料内容</TabsContent>
  <TabsContent value="security">安全设置内容</TabsContent>
</TabsRoot>
```

## API

### TabsRoot

持有选中值、方向、激活模式与所有部件的上下文，默认渲染 `<div>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | - | 受控的当前标签值 |
| `defaultValue` | `string \| number` | - | 非受控初始值 |
| `onUpdateModelValue` | `(value: string \| number) => void` | - | 请求切换标签时调用 |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 方向键轴 |
| `activationMode` | `'automatic' \| 'manual'` | `'automatic'` | 聚焦是否自动激活 |
| `dir` | `'ltr' \| 'rtl'` | `'ltr'` | 水平方向键的阅读方向 |
| `unmountOnHide` | `boolean` | `true` | 隐藏面板是否卸载 children |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 普通节点或 `{ modelValue }` 函数 children |

根元素设置 `data-orientation`，函数 children 中的 `modelValue` 为当前值或 `undefined`。

### TabsList

触发器容器，默认渲染 `<div role="tablist">`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loop` | `boolean` | `true` | 方向键到边界后循环到另一端 |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

设置 `aria-orientation` 与 `data-orientation`，并处理方向键、Home/End/PageUp/PageDown 的焦点移动。

### TabsTrigger

激活对应面板的触发器，默认渲染 `<button>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | **必填** | 与 `TabsContent.value` 对应 |
| `disabled` | `boolean` | `false` | 禁用并跳过该触发器 |
| `as` | `string` | `'button'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

设置 `role="tab"`、`aria-selected`、`aria-controls`、`data-state="active|inactive"`、`data-orientation`、`data-disabled` 与 roving `tabindex`。没有对应 `TabsContent` 时不输出 `aria-controls`。

交互：

- 点击：activationMode 为任意值时均激活当前标签；消费方 `onClick` 调用 `preventDefault()` 可阻止激活。
- automatic 模式键盘聚焦：未禁用且未选中时激活。
- manual 模式键盘聚焦：只移动焦点；Enter/Space 激活。
- 原生按钮的点击、脚本点击与非按钮 `asChild` 的 Enter/Space 都会进入切换逻辑；Enter 的默认提交行为会被阻止。

### TabsContent

与触发器对应的面板，默认渲染 `<div>`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | **必填** | 关联的触发器值 |
| `forceMount` | `boolean` | `false` | 即使未选中也保持可见（同时保留 children） |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

面板设置 `role="tabpanel"`、`aria-labelledby`、`data-state="active|inactive"`、`data-orientation`、`tabindex="0"`，并在未选中时设置 `hidden` 与 `display: none`。默认 `unmountOnHide` 为 `true` 时，未选中面板只保留外壳，不渲染 children。

### TabsIndicator

可选的视觉指示条，通常放在 `TabsList` 内。它没有交互语义，不设置 `role` 或 `aria-selected`；选中状态仍由 Trigger 与 Content 的 ARIA 表达。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `as` | `string` | `'div'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |

组件在挂载后等待一个 tick，然后测量当前 `TabsList` 中 `[role="tab"][data-state="active"]` 的尺寸与偏移，并在根元素的行内样式中写入：

| CSS 变量 | 水平方向 | 垂直方向 |
| --- | --- | --- |
| `--reka-tabs-indicator-size` | 当前标签宽度 | 当前标签高度 |
| `--reka-tabs-indicator-thickness` | 当前标签高度 | 当前标签宽度 |
| `--reka-tabs-indicator-position` | `offsetLeft` | `offsetTop` |

它只提供变量，不决定指示条放在哪条边或使用什么过渡；消费方用 CSS 的 `width` / `height`、`transform` / `top` / `left` 和必要动画来使用这些变量。组件会在 `modelValue`、`orientation`、`dir`、`tabsList` 变化时刷新，并在浏览器支持 `ResizeObserver` 时监听列表和标签的尺寸变化。服务端渲染与首次客户端渲染返回 `null`，因为没有可用的布局尺寸；没有选中标签时也不渲染真正的指示器元素。

## 状态与样式

```css
.tabs-trigger[data-state='active'] {
  border-bottom: 2px solid var(--accent);
}

.tabs-trigger[data-disabled] {
  opacity: 0.5;
}
```

## 示例

### 纵向与手动激活

下面的示例使用 `orientation="vertical"` 与 `activationMode="manual"`：上下方向键只移动焦点，按 Enter 或 Space 才切换；被禁用的第二个标签会被方向键跳过。

:::demo 纵向标签页：roving focus、手动激活与禁用跳过
demo/tabs/vertical
:::

### 标签指示条

`TabsIndicator` 必须放在 `TabsRoot` 内，通常放在 `TabsList` 的末尾。示例给列表设置 `position: relative`，再用三个 CSS 变量把指示条放到当前标签下方；切换标签后位置与宽度会更新。`size/thickness/position` 的语义在垂直方向上会互换，指示器本身没有内置方向样式。

:::demo TabsIndicator：根据当前标签尺寸更新指示条
demo/tabs/indicator
:::

### 受控切换

```tsx
import { ref } from 'actview'

const tab = ref<string | number>('profile')

<TabsRoot
  modelValue={tab.value}
  onUpdateModelValue={(next) => {
    tab.value = next
  }}
>
  <TabsList>
    <TabsTrigger value="profile">个人资料</TabsTrigger>
    <TabsTrigger value="security">安全</TabsTrigger>
  </TabsList>
  <TabsContent value="profile">个人资料内容</TabsContent>
  <TabsContent value="security">安全内容</TabsContent>
</TabsRoot>
```

父组件拒绝更新时，选中状态保持为传入的 `modelValue`，下一次用户请求仍会触发回调。

### RTL 与函数 children

```tsx
<TabsRoot defaultValue="one" dir="rtl">
  {({ modelValue }) => (
    <>
      <span>当前：{String(modelValue)}</span>
      <TabsList>
        <TabsTrigger value="one">一</TabsTrigger>
        <TabsTrigger value="two">二</TabsTrigger>
      </TabsList>
      <TabsContent value="one">内容一</TabsContent>
      <TabsContent value="two">内容二</TabsContent>
    </>
  )}
</TabsRoot>
```

RTL 下 `ArrowLeft` 对应下一个标签、`ArrowRight` 对应上一个；Up/Down 仍按纵向轴处理。

## 当前限制

- `TabsIndicator` 的测量依赖浏览器布局与 `offsetWidth` / `offsetHeight` / `offsetLeft` / `offsetTop`；SSR 与首次客户端渲染不输出元素。没有 `ResizeObserver` 的环境不会响应单纯的尺寸变化，但仍会随标签值、方向等状态刷新。
- 不存在内置的指示条位置、边框、过渡动画或垂直样式；消费方需要根据 CSS 变量自行定位。当前选中标签被移除或清空时，组件不渲染指示器。
- 当前 Tabs 光标与键盘逻辑保持自己的 roving tabindex 实现，不复用 RadioGroup、ToggleGroup、Toolbar 的共享 RovingFocus。

完整键盘表见[可访问性](/guide/accessibility)，API 通用差异见[与 Reka UI 的差异](/guide/differences)。
