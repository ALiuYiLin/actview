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
| `asChild` 合并到任意子组件 | 仅支持单个原生元素；自定义组件用函数 children 显式接收属性 |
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
| `TabsRoot` | `{ modelValue: string \| number \| undefined }` |
| `CheckboxRoot` | `{ modelValue: TrueValue \| FalseValue \| 'indeterminate' \| null \| undefined; state: boolean \| 'indeterminate' }` |

`CheckboxRoot` 的 `state` 是布尔值或 `'indeterminate'`；字符串形式 `'checked'` / `'unchecked'` / `'indeterminate'` 用于 DOM 的 `data-state`。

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

`asChild` 保留给单个原生元素：

```tsx
<DialogTrigger asChild>
  <a href="#edit" class="my-link">编辑</a>
</DialogTrigger>
```

库会合并 class、style、事件处理器、必要的 ARIA 属性与 ref。传入多个子节点、文本节点或自定义组件 VNode 时会抛出错误；请改用上面的函数 children。非表单元素上的 disabled 会转成 `aria-disabled`，而不是生成无效的 `disabled` 属性。

## 事件处理优先级

当组件内部处理和消费方回调同时存在时，二者都会运行，但顺序并非所有部件都相同：`TabsTrigger`、`CheckboxRoot` 的 `onClick` / `onKeyDown` 先执行消费方回调，再读取 `event.defaultPrevented` 决定是否切换；`DialogTrigger`、`DialogClose` 的内部打开/关闭处理先执行，之后再调用消费方传入的 `onClick`，因此不能靠这两个部件的点击回调阻止打开或关闭。需要取消行为时，请使用 `DialogContent` 的 `onEscapeKeyDown` / `onPointerDownOutside` / `onInteractOutside`、`DialogRoot` 的受控状态，或 `TabsRoot` / `CheckboxRoot` 的受控值。`asChild` 子节点自己的事件监听器会继续按合并顺序执行。

## 当前行为差异与缺口

当前 P1 只覆盖已实现的部分，不能把它当作 Reka UI 的完整替代：

- **未提供** `TabsIndicator`、`CheckboxGroupRoot`、AlertDialog 以及日期、颜色、虚拟化等组件族。
- Dialog 当前**不提供** `onFocusOutside` 与 focusOutside 自动关闭。非模态 Dialog 支持 Escape、外部 pointerdown 与受控关闭。
- Dialog 当前不输出 Reka 的嵌套对话框 CSS 变量（`--nested-dialogs`）和 `data-nested-dialog-open` 属性；嵌套行为本身支持，但消费方需要自行根据状态样式化。
- 省略 `DialogTitle` / `DialogDescription` 时不会产生 Reka 那样的开发期警告；请始终提供标题，并为其 ARIA 关联提供可解析的元素。
- Checkbox 当前不实现 `parent`、`allValues`、`max`、RovingFocus 等 Group 语义。
- 仅提供 ESM 与 `.d.ts`，不提供 CJS、Nuxt 模块、resolver、namespaced/Vapor 入口。
- 不提供与 Reka 相同的组件 ref 实例形状；事件回调也不是 Vue 的合成事件包装。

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
