---
env: dev
description: ActView Reka UI 的已知限制、上游差距与后续事项（开发文档）。
---

# 已知限制与后续事项

本文档记录 `@actview/reka-ui` 当前实现与 Reka UI 上游的差距、各组件已知限制与后续事项，仅供开发环境查看。用户文档只保留使用中必须了解的行为约束。

## 整体差异与缺口

当前版本只覆盖已实现的部分，不能把它当作 Reka UI 的完整替代：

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

## 组件限制

### Accordion 手风琴

- 不提供 Reka 的自动高度/宽度 CSS 变量、`data-nested` 嵌套标记、Collapsible 查找展开（`beforematch`）或外部 `onOpenChange` 项级事件。
- Item 的 `value` 需为字符串，`type` 推断与受控拒绝更新行为遵循当前内部共享状态实现。
- 不支持 Field 集成或 Reka 的 agent 注册 API。

### AlertDialog 警告对话框

- AlertDialog 始终是模态的，没有 `modal={false}` 选项。
- 外部 pointerdown / interact 回调仍会触发，但 AlertDialog 总会阻止其默认关闭；不提供 `onFocusOutside` 自动关闭。
- 初始焦点依赖 `AlertDialogCancel` 注册；没有 Cancel 时不会自动选一个 Action。
- 不提供 Field 集成、标题缺失的开发期警告或自定义 `role`。

### Autocomplete 自动完成

- 未移植上游 `AutocompleteVirtualizer`；建议列表不做虚拟化。
- 自动补全只基于不区分大小写的包含过滤，不实现词干、排序评分或远程搜索。
- 与 Combobox 一样，`position="popper"` 需要 `AutocompleteAnchor` 提供锚点；`AutocompleteTrigger` 只负责打开/关闭与焦点转移，不登记 Popper 锚点。

### Checkbox 复选框

- 不提供 `CheckboxGroup` 的默认子项渲染封装；需要显式编写 CheckboxRoot，并放置在同一 `CheckboxGroupRoot` 内。
- `CheckboxGroupRoot` 不自动设置 `role="group"`，也不提供 Field / agent 集成。
- 组内单项的 `modelValue` / `trueValue` / `falseValue` 与 `onUpdateModelValue` 不参与组状态；请只通过组值读写。
- `allValues` 需要消费方显式提供；父级复选框不会从子项自动推导全部值。
- `required` 只提供原生表单校验用的隐藏输入；不会为每个子项自动设置 `aria-required`。

### Collapsible 折叠面板

- 不提供自动高度/宽度 CSS 变量、`beforematch` 查找展开或 `until-found` 隐藏模式。
- Trigger 只绑定 click；非按钮的 `asChild` 目标需要自行提供 Enter/Space 行为。
- 不支持 Field 集成或 Reka 的 agent 注册 API。

### Combobox 组合框

- 未移植上游 `ComboboxVirtualizer`；本包不提供虚拟化选项。
- 过滤只做单个搜索串的大小写无关包含匹配，不包含上游多词/特殊字符搜索扩展。
- `position="popper"` 需要 `ComboboxAnchor`（或外部注册的 Popper 锚点）；未提供锚点时内容不会获得有效定位坐标。
- `ComboboxItemIndicator` 复用 Listbox 的项上下文；在 `ComboboxItem` 内使用。

### ContextMenu 上下文菜单

- 与 DropdownMenu 共享 Menu 限制：无子菜单指针 grace area 多边形；无 `onEntryFocus`；未复制 Popper 高级选项。
- 长按打开只提供基础延迟与取消逻辑；不同触屏浏览器的指针事件差异以标准 `pointerdown`/`pointermove`/`pointerup` 为准。

### Dialog 对话框

- 不提供 `onFocusOutside` 与 focusOutside 自动关闭。
- 不输出 Reka 的 `data-nested-dialog-open` 与 `--nested-dialogs` CSS 变量；嵌套行为支持，但样式变量需自行维护。
- 省略 `DialogTitle` 或 `DialogDescription` 时不会发出开发期警告；请保证 ARIA 引用有目标元素。

更多键盘细节与无障碍说明见[可访问性](/guide/accessibility)。API 与 Reka 的通用差异见[与 Reka UI 的差异](/guide/differences)。

### DropdownMenu 下拉菜单

- 子菜单的指针移动安全区（grace area 多边形）未实现；`graceDuration` 可传入但只实现 100ms 悬停计时。
- `DropdownMenuFilter` 未做 IME 组合输入保护；普通输入与键盘可用。
- 未提供 `onEntryFocus` 事件；Tab 在模态菜单中统一受焦点范围约束。
- 定位完全复用内部 Popper（`@floating-ui/dom`）；不复制未实现的高级 Popper 选项。

### Field 字段

- 当前固定上游版本的 `index.ts` 只导出 Root/Control/Label/Description/Error/Validity；没有 `FieldSet` / `FieldLegend`。
- `FormRoot` 只提供 ActView 可表达的提交、重置与校验语义，不复制 Vue 的 `useForm` / 表单库集成。
- SSR 时描述/错误的 `aria-describedby` 关联在客户端挂载后补齐（与上游行为一致）。
- 不承诺组件实例的 Reka expose 形状；`FieldRoot` 实例上提供 `validate()` 便于测试/程序化触发。

### Form 表单

- 只覆盖 ActView 可表达的校验与提交语义，不复制 Vue 专属集成。
- `errors` 仅匹配 `FieldRoot` 的 `name`；无名控件不会进入 `onFormSubmit` 收集结果。
- 异步 `validate` 在 `onSubmit` 模式下不会阻止同步原生提交（与上游一致）。

### HoverCard 悬停卡片

- 没有 `disabled`、`unmountOnHide`、独立关闭按钮或 onClose 事件；关闭由计时器、外部交互、Escape、滚动与失焦驱动。
- 不提供 FocusScope/FocusTrap；内容不会自动获得焦点，Tab 也不会进入内容。
- `onFocusOutside` 回调会被调用，但默认关闭始终被阻止。
- 内容焦点元素的 `tabindex="-1"` 由打开时设置，未在关闭时恢复；需要长期保留在页面中的内容建议使用 `forceMount` 时谨慎管理 Tab 顺序。

### Listbox 列表框

- 未移植上游 `ListboxVirtualizer`；本包不包含虚拟滚动。大数据列表请等待后续专门方案。
- `ListboxFilter` 只维护输入值与高亮转发，不自动过滤 `ListboxItem`；请由消费方根据输入值渲染过滤后的项。
- `onHighlight` 的 payload 为 `{ ref, value }` 或 `undefined`；组件不承诺实例方法，需要程序化高亮时请使用 Item 的选中状态与键盘/指针交互。

### Menubar 菜单栏

- `MenubarRoot` 的 `orientation` 是本包扩展；上游只有水平方向。
- 与 DropdownMenu/ContextMenu 共享的限制：无子菜单指针 grace area 多边形、无 `onEntryFocus`、未实现 Popper 高级定位选项。
- 未实现 `ConfigProvider` 全局方向继承。

### PinInput 验证码输入

- 当前固定上游导出版本只包含 `PinInputRoot` 与 `PinInputInput`，没有 `PinInputSeparator`。
- 隐藏提交输入的值在客户端挂载后同步；SSR 输出逐格输入值但不保证隐藏输入已拼接。
- 未实现 `ConfigProvider` 全局 `dir` 继承。

### Popover 弹出层

- Popper 只实现了核心定位 props；未实现 Reka 的 `sideFlip`、`fallbackAxisSideDirection`、`alignFlip`、`prioritizePosition`、`disableUpdateOnLayoutShift` 与 `memoDependencies`。当前 flip 覆盖主轴与交叉轴的基本碰撞翻转，但不支持垂直于首选轴的 fallback side 顺序。
- 模态 Popover 的页面锁、`aria-hidden` 与他页隐藏按关闭请求立即释放，不会像 Dialog 一样保持到退出动画结束；如果需要在退出动画期间保持锁，请使用受控状态或外部遮罩。
- 没有指向 Trigger 的 `onPointerDownOutside` 回调；Trigger 点击由 Trigger 自己处理。
- 不提供 Field 集成或 Reka 的 agent 注册 API。

### RadioGroup 单选组

- 不导出独立的 `Radio` 部件；请使用 `RadioGroupItem` 与 `RadioGroupRoot`。
- Indicator 使用 `usePresence` 等待退出动画；`forceMount` 只控制渲染，不自动切换视觉样式。
- 不提供 Field 集成、Reka 的 agent 注册 API 或 `value` 缺失时的开发期校验；请提供唯一值。

### ScrollArea 滚动区域

- **不包含虚拟滚动**（上游 `ScrollAreaVirtualizer` 未移植）。大数据请使用分页或等待后续方案。
- 没有 `disabled` prop（上游也没有）；请通过样式或阻止交互处理。
- 依赖 ResizeObserver/布局测量；在无 ResizeObserver 或尺寸为 0 的环境中不会自动重测内容变化，滚动同步与挂载仍安全。
- 未提供 `ConfigProvider` 全局 `dir` 继承；root 实例不承诺 expose `scrollTop` 等方法，请通过 Viewport 元素读取。
- 同方向多个 Scrollbar 启用标志为布尔语义，不做引用计数。

### Select 选择器

- `position="item-aligned"` 以贴触发器下方、左对齐并自动翻转的简化 Popper 定位实现，不复制上游按选中项精确对齐与可展开滚动区域的几何算法；需要完全可预测的 Popper 行为时请使用 `position="popper"`。
- 滚动按钮基于视口滚动位置显示，按住/移动时每 50ms 按选中项高度滚动视口。
- 未接入 `FieldRoot` 的控件注册；请使用 Field 部件或自行关联 `aria-describedby` / `aria-invalid`。
- `SelectArrow` 仅在 `position="popper"` 时渲染。

### Slider 滑块

- 未实现 `ConfigProvider` 全局方向继承。
- 多 thumb 自动标签使用上游英文默认文案（Minimum/Maximum、Value i of n）；请按需传 `aria-label` / `getValueText`。
- `contain` 对齐依赖 thumb 的实际尺寸（ResizeObserver/客户端尺寸）；无布局环境偏移为 0，不影响值换算。

### Tabs 标签页

- `TabsIndicator` 的测量依赖浏览器布局与 `offsetWidth` / `offsetHeight` / `offsetLeft` / `offsetTop`；SSR 与首次客户端渲染不输出元素。没有 `ResizeObserver` 的环境不会响应单纯的尺寸变化，但仍会随标签值、方向等状态刷新。
- 不存在内置的指示条位置、边框、过渡动画或垂直样式；消费方需要根据 CSS 变量自行定位。当前选中标签被移除或清空时，组件不渲染指示器。
- 当前 Tabs 光标与键盘逻辑保持自己的 roving tabindex 实现，不复用 RadioGroup、ToggleGroup、Toolbar 的共享 RovingFocus。

完整键盘表见[可访问性](/guide/accessibility)，API 通用差异见[与 Reka UI 的差异](/guide/differences)。

### Toast 通知

- 当前上游版本没有 `severity` prop；只有 `type: 'foreground' | 'background'` 与 Toast 对象的 `status` / `data-status`。
- 上游没有 `useToast` 导出；请使用 `createToastManager` / `useToastManager`。
- `limit` 只标记并 `inert` 旧 Toast，不删除；需要隐藏请按 `data-limited` 样式处理。
- 嵌套层检测用 DOM 选择器近似本地层栈；announce 文本块以空格拼接而非多个文本节点。
- 未实现 `ConfigProvider` 全局继承；工具栏/视口定位依赖消费方布局。

### ToggleGroup 切换按钮组

- 不提供独立的 `ToggleGroupIndicator`；按下状态由 `aria-pressed` 与 `data-state` 暴露。
- `ToggleGroupRoot` 的隐藏表单输入始终是 text 输入；它不是一组原生 radio/checkbox 控件。
- 不提供 Field 集成或 Reka 的 agent 注册 API。

### Toolbar 工具栏

- 工具栏始终启用 roving；没有 Reka 的溢出菜单、折叠项或独立 `rovingFocus` 开关。
- ToolbarToggleItem 依赖外层 Toolbar 与 ToolbarToggleGroup 上下文，不能脱离 Toolbar 单独使用。
- Toolbar 的 Tab stop 永远选择第一个可用项，不按按下状态或最近焦点预选。

### Tooltip 工具提示

- TooltipProvider 是必需的，且不提供跨 iframe / 自定义窗口的事件总线。
- `TooltipContent` 直接把 `role="tooltip"` 放在可见内容元素上；Reka 的隐藏描述节点方案未逐字移植，但 `aria-describedby` 的语义保持一致。
- 指针离开 Trigger / Content 到最终关闭之间使用固定的约 150ms 保持窗口，没有单独配置项；它不是几何 grace-area 计算。
- `Provider.content` 只应用 Popper 定位 props，事件回调、`forceMount` 与样式请放在单个 Content 上。
- 不提供 Field 集成或 Reka 的 agent 注册 API。

## 后续方向

- 继续补齐尚未移植的组件族与虚拟化能力，优先完善已有组件族的交互一致性。
- 每项新能力同步补充单元测试、SSR 回归与浏览器回归，并更新开发文档。
- 组件级限制在实现修复后从本文档移除，不再长期保留已解决的缺口。
