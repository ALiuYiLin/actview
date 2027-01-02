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

## 当前行为差异与缺口

当前 0.5.0 只覆盖已实现的部分，不能把它当作 Reka UI 的完整替代：

RadioGroup、ToggleGroup、Toolbar、CheckboxGroup 与 Menubar 已共享同一个内部 RovingFocus 实现；Tabs 仍使用自身已经覆盖测试的 roving tabindex 实现。Dialog、Popover、Select 与菜单族共享内部 FocusScope / DismissableLayer 焦点和层叠逻辑；Popover、HoverCard、Tooltip、Select、Combobox、菜单与 ToastPositioner 共享基于 `@floating-ui/dom` 的 Popper 定位。DropdownMenu、ContextMenu 与 Menubar 共享内部 Menu 状态机与部件逻辑。Combobox 复用 Listbox，Autocomplete 复用 Combobox/Listbox，Field 复用 Label 与 Form。`@floating-ui/dom` 是唯一新增运行时依赖，仍不依赖任何 Vue 生态包。

- **未提供** 日期/时间/日历、颜色、Carousel、Tree、Drawer、NavigationMenu、NumberField 等专业族；虚拟化选项也未包含。
- Dialog 当前**不提供** `onFocusOutside` 与 focusOutside 自动关闭。非模态 Dialog 支持 Escape、外部 pointerdown 与受控关闭。
- Dialog 当前不输出 Reka 的嵌套对话框 CSS 变量（`--nested-dialogs`）和 `data-nested-dialog-open` 属性；嵌套行为本身支持，但消费方需要自行根据状态样式化。
- 省略 `DialogTitle` / `DialogDescription` 时不会产生 Reka 那样的开发期警告；请始终提供标题，并为其 ARIA 关联提供可解析的元素。
- **共享底座为内部实现**：FocusScope、DismissableLayer 与 Popper 以内部 composable / 组件形式存在，不单独发布子路径；FocusScope 的 Tab/焦点陷阱由 Dialog 与 Popover 共用，DismissableLayer 的 Escape/外部交互/layer stack 由 Dialog、Popover、HoverCard、Tooltip 共用。AlertDialog 通过 Dialog 间接使用同一底座。
- **Popper 是核心子集**：未实现 Reka 的 `sideFlip`、`fallbackAxisSideDirection`、`alignFlip`、`prioritizePosition`、`disableUpdateOnLayoutShift` 与 `memoDependencies`；隐藏箭头仅通过 `hideShiftedArrow` 控制。PopperContent 不再有单独外层 `data-reka-popper-content-wrapper`，定位与 CSS 变量直接落在 Content 根节点上。
- **Popover**：非模态时焦点移出会关闭；模态时 FocusScope 阻止焦点离开并锁定页面。模态锁、`aria-hidden` 与滚动锁按关闭请求立即释放，不等待退出动画结束。点击 Trigger 不触发外部关闭回调；`forceMount` 关闭时仍显示 Content。
- **AlertDialog**：固定模态；外部 pointerdown/interact 回调仍会触发但随后强制阻止关闭；Escape 仍会关闭，除非在 `onEscapeKeyDown` 中取消。初始焦点依赖 `AlertDialogCancel` 注册；没有 Cancel 时不会自动选择其它控件。
- **HoverCard**：没有 `disabled`、`unmountOnHide`、关闭按钮或自动 ARIA 角色/关联；打开时只把内容内可聚焦元素的 `tabindex` 设为 `-1`，不会移动或陷阱焦点，且不恢复原 `tabindex`。焦点移出默认被阻止；指针从触发器移到内容使用 `closeDelay` 作为保持窗口，不是完整几何 grace-area。滚动触发器容器会关闭卡片。
- **Tooltip**：必须包在 Provider 中；`role="tooltip"` 放在可见 Content 上而不是 Reka 的隐藏描述节点，但 Trigger 的 `aria-describedby` 语义一致。离开 Trigger/Content 后的悬停保持为固定约 150ms 窗口；Provider 的跳过延迟是简单状态窗口，不是完整 Tooltip 组管理器。`Provider.content` 只应用 Popper 定位 props，事件、强制挂载与样式请传给单个 Content。
- **浮层动画**：Popover/HoverCard/Tooltip 的 Content 会在退出动画结束后卸载（forceMount 或保留挂载时按 `data-state` 控制）；Popper 的定位坐标在客户端计算，初始 SSR 仅输出内容结构与逻辑方向，不输出最终屏幕位置。
- **Listbox / Select / Combobox / Autocomplete**：未移植上游 `*Virtualizer`，本包不提供虚拟滚动；`ListboxFilter` 只维护输入值与高亮转发，不自动过滤选项。Combobox/Autocomplete 的过滤为单个搜索串的不区分大小写包含匹配，不含上游多词搜索；`position="popper"` 需要 `ComboboxAnchor` / `AutocompleteAnchor` 提供锚点（Trigger 不登记锚点）。Select 的 `position="item-aligned"` 以贴触发器下方、自动翻转的简化 Popper 定位实现，不复制上游按选中项精确对齐与可展开滚动区域算法；滚动按钮按视口滚动位置显示。Select/Combobox/Autocomplete 未接入 `FieldRoot` 控件注册。Select 关闭时把选项渲染到隐藏宿主以保留标签文本，因此关闭状态 DOM 中存在隐藏选项容器但 `role="option"` 仅在打开时输出。
- **菜单三族**：子菜单指针移动安全区（grace area 多边形）未实现，仅提供 100ms 悬停延迟；未提供 `onEntryFocus`；`DropdownMenuFilter` 未做 IME 组合输入保护；Tab 在模态菜单中统一受焦点范围约束。`MenubarRoot` 的 `orientation` 为本包扩展（上游只有水平方向）。
- **Field / Form**：当前固定上游版本的导出只有 FieldRoot/Control/Label/Description/Error/Validity 与 FormRoot，没有 `FieldSet`/`FieldLegend`、`FormField`/`Submit`/`Message`。只实现 ActView 可表达的校验与提交语义，不复制 Vue 表单库集成；异步 `validate` 在 `onSubmit` 模式下不阻止同步提交；SSR 时描述/错误的 `aria-describedby` 在客户端挂载后补齐。
- **PinInput**：未提供 `PinInputSeparator`；隐藏提交输入的值在客户端挂载后拼接，SSR 只输出逐格输入值。
- **Slider**：未实现 `ConfigProvider` 全局方向继承；多 thumb 自动标签使用上游英文默认文案；`contain` 对齐依赖 thumb 实际尺寸，无布局环境偏移为 0。
- **ScrollArea**：不包含虚拟滚动，没有 `disabled` prop；依赖 ResizeObserver/布局测量，无 ResizeObserver 时不会自动重测内容变化；不承诺 root 实例 expose `scrollTop` 等方法；同方向多个 Scrollbar 不做引用计数。
- **Toast**：当前上游版本没有 `severity` prop（使用 `type` 与 `status`），也没有 `useToast` 导出；`limit` 标记并 `inert` 旧 Toast 而非删除；嵌套层检测用 DOM 选择器近似本地层栈；announce 文本块以空格拼接。
- `Collapsible` 与 `Accordion` 不输出 Reka 的内容高度/宽度 CSS 变量，也不提供 `beforematch` 查找展开、`until-found` 隐藏、`data-nested` 嵌套标记或 Field 集成；`forceMount` 关闭时保持可见，需消费方按 `data-state` 控制隐藏或动画。
- `CheckboxGroupRoot` 不自动添加 `role="group"`，也没有默认子项渲染封装；子项需要显式 `CheckboxRoot`。父级汇总依赖显式 `allValues`，且组内单项的本地值/回调不参与组状态。隐藏字段使用 `name[index]` / `name[index][key]` 的 text 输入。`max` 阻止新增但不阻止取消；达到上限的未选中项保持可聚焦，只设置 `aria-disabled`。
- `RadioGroupRoot` 的表单输入使用隐藏 text 输入而不是多项原生 radio；不导出独立 `Radio`。`RadioGroupIndicator` 不负责点击或可访问名称。
- `Toggle` 仍是独立双态按钮；组级单选/多选请使用 `ToggleGroupRoot`。`SwitchRoot` 当前使用 `Object.is` 判断自定义 true/false 值。
- `ToggleGroup` 的 `rovingFocus={false}` 会让所有项保持普通 Tab 顺序并失去方向键导航；在 Toolbar 中必须使用 `ToolbarToggleGroup` + `ToolbarToggleItem` 才能共享 roving。
- `Toolbar` 是跨族组合入口，导入它会带入被允许的 `Separator` 与 `ToggleGroup` 实现；它始终启用 roving，没有 Reka 的溢出菜单或折叠项。
- `TabsIndicator` 只在客户端测量布局并输出 CSS 变量，不提供内置位置/动画；在 SSR 与首次客户端渲染不输出。Tabs 仍使用自身的 roving tabindex 实现，未迁移到共享 RovingFocus。
- `VisuallyHiddenInput` 仍是标量表单辅助件；Group 组件的数组/对象序列化由各自内部实现，不复用该公开部件。
- `Dialog`、`Tabs`、`Checkbox` 从 P1 起已有完整测试；批次 1、2、3 与 Wave 2 已增加单元、SSR 与浏览器回归。浏览器测试覆盖 Dialog、AlertDialog、Popover、HoverCard、Tooltip、Tabs、Checkbox、Toggle、Switch、Avatar、Collapsible、Accordion、RadioGroup、ToggleGroup、Toolbar、CheckboxGroup、TabsIndicator，以及 Wave 2 的 Select、Combobox、Slider、ScrollArea、Toast、DropdownMenu、ContextMenu、Menubar、PinInput、Field/Form 的键盘/测量/定位/拖动行为；其余布局与基础件以单元与 SSR 为主。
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
