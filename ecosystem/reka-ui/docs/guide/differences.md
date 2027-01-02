---
description: ActView 版本与 Reka UI 在插槽、事件、asChild、ref、受控状态和当前组件范围上的差异。
---

# 与 Reka UI 的差异

`@actview/reka-ui` 移植的是 Reka UI 的组件行为与交互语义，不是 Vue 模板 API 的逐字复制。ActView 使用 JSX、函数 children 和回调 props，没有 Vue 的具名插槽、emit、attrs fallthrough 与组件 `expose`。

## API 映射

| Reka UI / Vue 写法 | ActView 写法 |
| --- | --- |
| 默认插槽、scoped slot | `children` 或函数 children |
| 具名插槽 | 显式 render props（当前组件需要时由 API 提供） |
| `v-model` / `update:xxx` | 受控值 + `onUpdateXxx` / `onOpenChange` 回调 |
| `@escape-key-down` 等 emits | `onEscapeKeyDown` 等回调 props |
| `asChild` 合并到自定义组件 | 支持单个原生元素或自定义组件；自定义组件需将合并后的 props 透传到根元素 |
| expose / 模板 ref 方法 | 不承诺实例方法；函数 children 接收属性对象与可用的 `ref` |
| `provide` / `inject` | 内部使用 ActView `createContext` / `useContext` |
| VueUse composable | 库内部用浏览器原生 API 实现所需部分 |
| Vue attrs fallthrough | ActView 默认只自动镜像 `class`、`style`、`data-v-*`，其余属性显式转发 |

## 回调命名

| Reka UI | `@actview/reka-ui` |
| --- | --- |
| `update:open` | `onOpenChange` |
| `update:modelValue` | `onUpdateModelValue` |
| `openAutoFocus` | `onOpenAutoFocus` |
| `closeAutoFocus` | `onCloseAutoFocus` |
| `escapeKeyDown` | `onEscapeKeyDown` |
| `pointerDownOutside` | `onPointerDownOutside` |
| `interactOutside` | `onInteractOutside` |
| `loadingStatusChange` | `onLoadingStatusChange` |
| `update:max` | `onUpdateMax` |

Escape 与指针回调直接收到原生 `KeyboardEvent` / `PointerEvent`，不是 Vue 包装的事件对象。自动焦点回调收到可取消的 `Event`。任一回调调用 `event.preventDefault()` 后，对应的默认行为不会继续。

## 函数 children

### 根组件：作用域状态

根组件的函数 children 用来替代 Vue 的 scoped slot：

```tsx
<DialogRoot>
  {({ open, close }) => (
    <>
      <DialogTrigger>{open ? '关闭' : '打开'}</DialogTrigger>
      {/* Portal / Content ... */}
      <button type="button" onClick={close}>
        编程关闭
      </button>
    </>
  )}
</DialogRoot>
```

当前可用的作用域：

| 组件 | 函数 children 参数 |
| --- | --- |
| `DialogRoot` | `{ open: boolean; close: () => void }` |
| `AlertDialogRoot` | `{ open: boolean; close: () => void }` |
| `PopoverRoot` | `{ open: boolean; close: () => void }` |
| `HoverCardRoot` | `{ open: boolean }` |
| `TooltipRoot` | `{ open: boolean }` |
| `TabsRoot` | `{ modelValue: string \| number \| undefined }` |
| `CheckboxRoot` | `{ modelValue: TrueValue \| FalseValue \| 'indeterminate' \| null \| undefined; state: boolean \| 'indeterminate' }` |
| `CheckboxGroupRoot` | `{ modelValue: any[] }` |
| `RadioGroupRoot` | `{ modelValue: any }` |
| `RadioGroupItem` | `{ checked: boolean; disabled: boolean; required: boolean }` |
| `ToggleGroupRoot` | `{ modelValue: any }` |
| `ToggleGroupItem` | `{ modelValue: boolean; pressed: boolean; state: 'on' \| 'off'; disabled: boolean }` |
| `ToolbarToggleItem` | 与 `ToggleGroupItem` 相同 |
| `CollapsibleRoot` | `{ open: boolean }` |
| `AccordionRoot` | `{ modelValue: string \| string[] \| undefined }` |
| `AccordionItem` | `{ open: boolean }` |
| `Toggle` | `{ modelValue: boolean; state: 'on' \| 'off'; pressed: boolean; disabled: boolean }` |
| `SwitchRoot` | `{ modelValue: TrueValue \| FalseValue \| null \| undefined; checked: boolean }` |
| `ProgressRoot` | `{ modelValue: number \| null \| undefined }` |
| `AspectRatio` | `{ aspect: number }` |

`CheckboxRoot` 的 `state` 是布尔值或 `'indeterminate'`；字符串形式 `'checked'` / `'unchecked'` / `'indeterminate'` 用于 DOM 的 `data-state`。

在 `CheckboxGroupRoot` 内，`CheckboxRoot` 的 `modelValue` 作用域跟随组状态（布尔值或 `'indeterminate'`），单项的独立 `modelValue` / `trueValue` / `falseValue` 不再决定选中。`SwitchRoot`、`ProgressRoot`、`AspectRatio` 的作用域见各自的组件页面。

### 叶子部件：显式属性组合

`DialogTrigger`、`TabsTrigger` 等基于 Primitive 的叶子部件也可以接收函数 children。回调收到应绑定到目标元素的属性对象，包含组件内部提供的 `ref`（若该部件需要登记元素）：

```tsx
<DialogTrigger>
  {({ ref, ...attrs }) => (
    <button {...attrs} ref={ref} class="my-trigger">
      自定义按钮
    </button>
  )}
</DialogTrigger>
```

回调返回的元素不会再被库克隆或追加属性，因此必须把 `attrs` 与 `ref` 显式绑定到目标元素。这样可以直接组合自定义组件，而不依赖 ActView 不会自动提供的 attrs fallthrough。

### `asChild`

`asChild` 支持单个原生元素或自定义组件：

```tsx
<DialogTrigger asChild>
  <a href="#edit" class="my-link">编辑</a>
</DialogTrigger>
```

```tsx
<DialogTrigger asChild>
  <Button variant="secondary">打开</Button>
</DialogTrigger>
```

库会合并 class、style、事件处理器、必要的 ARIA 属性与 ref。自定义组件会把合并后的属性作为 props 收到，因此组件需要把这些 props 透传到自己的根元素，属性与事件才会作用到 DOM。组件内部提供的 `ref` 会解析到自定义组件渲染出的第一个 DOM 元素；子组件自己的 `ref` 仍按 ActView 语义收到组件实例。自定义组件不会在合并前改写 `disabled`，由组件自身处理。传入多个子节点、文本节点、Fragment 等不支持的节点时仍会抛出错误；函数 children 仍可用于显式属性组合。原生非表单元素上的 disabled 会转成 `aria-disabled`，而不是生成无效的 `disabled` 属性。

## 事件处理优先级

当组件内部处理和消费方回调同时存在时，二者都会运行，但顺序与取消语义并不完全相同：

- `TabsTrigger`、`CheckboxRoot`、`Toggle`、`SwitchRoot`、`CollapsibleTrigger`、`AccordionTrigger`、`RadioGroupItem`、`ToggleGroupItem`、`PopoverTrigger`、`ToolbarLink` 与 `ToolbarToggleItem` 的 `onClick` / `onKeyDown` 先执行消费方回调，再读取 `event.defaultPrevented` 决定是否切换或移动。
- `DialogTrigger`、`DialogClose` 以及包装它们的 `AlertDialogTrigger`、`AlertDialogAction`、`AlertDialogCancel`、`PopoverClose` 会先执行内部打开/关闭，再调用消费方 `onClick`；不能靠这些部件的点击回调取消行为。请使用对应 Root 的受控值。
- `PopoverContent`、`HoverCardContent`、`TooltipContent` 的 `onEscapeKeyDown` / `onPointerDownOutside` 默认关闭可以被 `event.preventDefault()` 取消；`PopoverContent` 的 `onOpenAutoFocus` / `onCloseAutoFocus` 也可以取消自动焦点。`AlertDialogContent` 仍会调用外部交互回调，但随后强制阻止外部关闭。
- `HoverCardTrigger` 与 `TooltipTrigger` 会合并消费方指针/焦点处理器，但内部打开与关闭逻辑不读取 `event.defaultPrevented`；要拒绝打开或关闭，请使用 Root 的受控值或 `disabled`。

`asChild` 子节点自己的事件监听器会继续按合并顺序执行。

## 受控状态

ActView 没有 `v-model`，受控写法是普通布尔/值 props 加回调：

```tsx
const checked = ref(false)

<CheckboxRoot
  modelValue={checked.value}
  onUpdateModelValue={(next) => {
    checked.value = next === true
  }}
/>
```

父组件拒绝更新时，受控组件不会在本地偷偷改变值。非受控模式则写入内部状态并仍然调用回调。完整建议见[安装与使用](/guide/)与各组件 API 页面。
