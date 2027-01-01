---
description: 当前 ActView Reka UI 组件的 ARIA 语义、键盘操作、roving tabindex 与焦点管理。
---

# 可访问性

当前组件族按各自对应的 WAI-ARIA 模式实现核心键盘与焦点行为，但**无样式的视觉控件仍需要消费方提供正确的标签与可见焦点样式**。

## Dialog

### 语义

- 内容元素使用 `role="dialog"`。
- 模态模式设置 `aria-modal="true"`，并通过 `aria-labelledby` 指向 `DialogTitle`、通过 `aria-describedby` 指向 `DialogDescription`。
- 请始终提供可解析的标题与描述；关闭图标按钮应提供 `aria-label`。
- 模态打开时：页面滚动被锁定、页面 `pointer-events` 被禁用、内容分支之外的页面元素被设为 `aria-hidden="true"`。
- 关闭动画期间锁与 `aria-hidden` 保持有效，动画或退出完成后恢复；嵌套模态使用计数逐层释放。

### 键盘与焦点

| 操作 | 行为 |
| --- | --- |
| 打开时 | 自动聚焦内容中第一个可键盘聚焦的元素；没有候选时聚焦对话框容器 |
| `Tab` | 在对话框内移动焦点；在最后一个可聚焦元素处循环到第一个 |
| `Shift + Tab` | 在第一个可聚焦元素处循环到最后一个 |
| `Escape` | 关闭当前最上层 Dialog，并把焦点返回打开前的元素或触发按钮 |
| 点击遮罩 / 外部 pointerdown | 默认关闭并返回焦点；可由 `onPointerDownOutside` / `onInteractOutside` 取消 |
| 编程聚焦到外部 | 模态焦点陷阱会把焦点拉回对话框 |

### 非模态模式

`modal={false}` 时：

- 不设置 `aria-modal`，不启用焦点陷阱，也不锁定滚动或页面指针事件；
- 打开时仍会执行初始自动聚焦；
- 支持 Escape、外部 pointerdown 与关闭回调，但不提供 focusOutside 自动关闭；
- `onOpenAutoFocus` / `onCloseAutoFocus` 仍可阻止默认焦点行为。

## AlertDialog

- 使用 `role="alertdialog"` 与 `aria-modal="true"`，并始终通过 `AlertDialogTitle` / `AlertDialogDescription` 建立 `aria-labelledby` / `aria-describedby`。
- 打开时初始焦点移到 `AlertDialogCancel`；请在确认流程中保留一个名称清晰的取消动作，且不要依靠禁用焦点来强迫用户确认。
- `Tab` / `Shift+Tab` 与程序化焦点都被限制在对话框内；打开时页面滚动、指针事件与其余内容对辅助技术隐藏，退出动画结束后恢复。
- 点击外部或遮罩会调用外部交互回调，但 AlertDialog 总会阻止默认关闭；Escape 仍会关闭，除非 `onEscapeKeyDown` 调用 `preventDefault()`。
- 关闭后焦点返回打开前元素或 Trigger。请为破坏性操作使用清晰的动作名称，并在需要强制选择时同时提供不依赖 Escape 的取消/确认路径。

## Tabs

### 语义

- `TabsList`：`role="tablist"`、`aria-orientation`。
- `TabsTrigger`：`role="tab"`、`aria-selected`、`aria-controls`、`data-state="active|inactive"`。
- `TabsContent`：`role="tabpanel"`、`aria-labelledby`、`tabindex="0"`。
- 选中的触发器 `tabindex="0"`，其余为 `-1`，通过 roving tabindex 让 Tab 键进入当前标签页。
- 没有选中项时，第一个未禁用触发器获得初始 tab stop。

### 键盘

| 操作 | automatic（默认） | manual |
| --- | --- | --- |
| `ArrowRight` / `ArrowLeft`（水平） | 聚焦并激活下一个/上一个标签页 | 只移动焦点 |
| `ArrowDown` / `ArrowUp`（纵向） | 聚焦并激活下一个/上一个标签页 | 只移动焦点 |
| `Home` / `End` | 聚焦并激活第一个/最后一个可用标签页 | 只移动焦点 |
| `Enter` / `Space` | 激活当前聚焦的标签页 | 激活当前聚焦的标签页 |
| `Tab` | 离开标签列表并进入面板或后续控件 | 同左 |

`dir="rtl"` 时左右方向键交换语义；`loop` 默认开启，到达边界后循环；禁用标签不参与方向键移动。

`TabsIndicator` 是纯视觉指示条：它没有角色、没有 Tab 顺序，也不替代 `aria-selected` 或 panel 的 ARIA 关联。组件在客户端测量活动标签后只用 CSS 变量表达尺寸与位置，消费方仍应保证触发器自身有清晰的焦点与选中样式；没有选中标签时不要依赖指示器表达任何状态。

## Popover

- `PopoverTrigger` 设置 `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`（打开时）；`PopoverContent` 使用 `role="dialog"`、`aria-labelledby`（指向 Trigger）与可选 `aria-modal`。
- 打开时焦点进入 Content 中第一个可聚焦元素；没有候选时落在 Content 自身（`tabindex="-1"`）。关闭后（Escape、Close 按钮、Trigger 点击）默认把焦点还给 Trigger。
- 非模态：Tab 在 Content 内的首尾循环；程序化焦点可以离开，焦点移到外部时默认关闭，且不会抢回 Trigger。模态：`aria-modal="true"`、焦点陷阱、页面滚动/指针锁与页面其余部分的无障碍隐藏。
- `Escape`、外部 `pointerdown` 与外部焦点交互会触发对应回调，调用 `event.preventDefault()` 可以取消默认关闭。模态时焦点离开被阻止，不关闭。
- 若 Trigger 只有图标，请为它提供 `aria-label`；Content 的 `aria-labelledby` 指向 Trigger，因此可访问名称会来自 Trigger 的文本或 `aria-label`。

## HoverCard

- HoverCard 不自动设置 `role`、`aria-controls` 或 `aria-describedby`，也不把焦点移入内容；它只是悬停预览。
- Trigger 应能通过键盘聚焦（默认 `<a>` 使用 `href`，或 `asChild` 为 `<button>`）。悬停与聚焦都按延迟打开；失焦、离开、Escape 或外部 pointerdown 关闭。
- 打开时内容内的 `a[href]`、按钮、表单控件与带 `tabindex` 元素会被设为 `tabindex="-1"`，因此这些交互元素不在 Tab 顺序中。需要交互或重要内容时请改用 Popover。
- 焦点移出内容被明确阻止关闭；文本选区在内容内保持打开。触摸用户可通过 `enableTouch` 切换打开，但关键信息仍应提供不依赖悬停的访问路径。

## Tooltip

- Tooltip 必须放在 `TooltipProvider` 内；Trigger 在打开时通过 `aria-describedby` 指向 Content，Content 使用 `role="tooltip"`。`ariaLabel` 可覆盖描述文本。
- 键盘聚焦 Trigger 会立即打开，Escape 关闭；悬停遵循 Provider 的 `delayDuration`，触发器的 `ignoreNonKeyboardFocus` 可避免非键盘焦点误触发。
- 关闭后移除 `aria-describedby`；Tooltip 不移动焦点、不进入 Tab 顺序，也不能承载需要用户操作的按钮、链接或表单。
- 不要让 Tooltip 成为唯一的信息来源；触摸用户无法可靠悬停，应把同样的说明放在页面可见内容、帮助面板或交互式 Popover 中。
- 不要依赖 Tooltip 解释禁用按钮：真正 `disabled` 的控件不会接收焦点和指针事件；应在页面中直接给出说明或提供可聚焦的替代方式。

## Checkbox

### 语义与焦点

- 可见控件是 `role="checkbox"` 的按钮（默认 `<button>`，可以用 `asChild` 换成其他原生控件）。
- `aria-checked` 为 `"true"` / `"false"`，不确定状态为 `"mixed"`。
- 必须提供可读名称：可见文本标签、`aria-label` 或其它关联标签任选其一。
- 独立使用时，`name` 存在时根组件额外渲染视觉隐藏的原生 checkbox input，供表单提交使用；它设置 `aria-hidden="true"`、`tabindex="-1"`，不重复进入无障碍树。分组时由 `CheckboxGroupRoot` 统一输出隐藏 text 输入。
- `disabled` 在原生按钮上使用原生 `disabled`；在 `asChild` 或普通非表单标签上使用 `aria-disabled="true"`。
- `CheckboxIndicator` 设置 `pointer-events: none`，避免吞掉根控件的点击；其 `forceMount` 可用于外部动画库。

### 键盘

| 操作 | 行为 |
| --- | --- |
| `Space` | 切换选中状态（原生按钮由浏览器触发点击） |
| `Enter` | 不会切换，组件会阻止原生按钮的默认 Enter 提交行为 |

`asChild` 的非按钮目标没有原生 Space 点击，因此组件会在 `keydown` 中补上切换逻辑，并仍阻止 Enter 激活。

### CheckboxGroup

- `CheckboxGroupRoot` 本身不添加 `role="group"`；需要分组语义时使用 `fieldset` + `legend`、`aria-labelledby` 容器或清晰的标题结构。
- 子项的 `CheckboxRoot` 仍使用 `role="checkbox"` 与 `aria-checked="true|false|mixed"`；每个子项都必须有可读名称。
- 默认 rovingFocus 下，组的唯一 tab stop 是**第一个可用子项**（如果 `parent` 在第一位，它也可以成为 tab stop），不随选中项改变。方向键、Home/End/PageUp/PageDown 在可用项间移动，禁用项被跳过。
- `rovingFocus={false}` 时所有子项保持普通 Tab 顺序，不再提供组内方向键导航。
- `parent` 子项使用 `aria-checked="mixed"` 表达部分选中，并用 `aria-controls` 指向受其控制、且出现在 `allValues` 中的子项。父级只汇总显式的 `allValues`；禁用子项的值保留。
- 达到 `max` 的未选中子项保持原生可聚焦，不设置 `data-disabled` 或原生 `disabled`，只用 `aria-disabled="true"` 暴露不可新增；这样键盘和读屏用户仍能发现剩余选项，但点击与 Space 不会超过上限。
- 组的隐藏 text 输入设置 `aria-hidden="true"` 与 `tabindex="-1"`，不会重复进入无障碍树；组禁用时输入也禁用。

## Switch 与 Toggle

### Switch

- 可见控件使用 `role="switch"` 与 `aria-checked="true|false"`；`name` 存在时并行渲染的视觉隐藏原生 checkbox 设置 `aria-hidden="true"`、`tabindex="-1"`。
- 必须为可见开关提供可读名称：`aria-label`、可见文本或通过 `id` 关联的标签。
- 原生按钮：鼠标点击与 Space 由浏览器生成 click；Enter 由组件的 keydown 切换并阻止默认行为。`asChild` 非按钮目标会补充 Enter/Space 处理。
- `disabled` 在非表单 `asChild` 目标上通过 `aria-disabled="true"` 暴露。
- `SwitchThumb` 通过 Context 读取状态，设置 `data-state` 与 `data-disabled`，不承担独立的可访问名称。

### Toggle

- 可见控件使用 `aria-pressed="true|false"` 与 `data-state="on|off"`。它不冒充 `role="switch"`，适合工具栏中的双态按钮。
- 默认原生按钮由浏览器处理鼠标、Enter 与 Space；`asChild` 非按钮目标由内部 keydown 补足。
- 原生按钮上的 disabled 使用原生属性；非表单 `asChild` 目标转换为 `aria-disabled="true"`。
- `name` 存在时渲染视觉隐藏原生 checkbox，仅在按下状态参与提交；输入被移出无障碍树和 Tab 顺序。

## RadioGroup

### 语义

- `RadioGroupRoot` 使用 `role="radiogroup"`、`aria-required`，并在指定方向时设置 `aria-orientation`；禁用时设置 `aria-disabled` 与 `data-disabled`。
- `RadioGroupItem` 使用 `role="radio"`、`aria-checked` 与 `aria-required`；必须为组和每个选项提供可读名称（`aria-label`、`aria-labelledby` 或关联 `<label>`）。
- 选中项是唯一的 `tabindex="0"`；没有选中项时第一个可用项获得 tab stop。禁用项不参与 Tab 与方向键顺序。
- `RadioGroupIndicator` 只表达视觉选中状态，不设置角色、不负责点击或名称。
- `name` 存在时，Root 的隐藏 text 输入使用 `aria-hidden` 与 `tabindex="-1"`；组与选项的 `required` 会对应到隐藏表单输入。

### 键盘

| 操作 | 行为 |
| --- | --- |
| 方向键 | 聚焦并选中相邻可用选项；循环默认开启 |
| `Home` / `End` / `PageUp` / `PageDown` | 聚焦并选中首/尾可用选项 |
| `Space` | 选中当前项；原生按钮由浏览器点击触发 |
| `Enter` | 不选中并阻止默认提交/激活 |
| `Tab` | 进入当前 tab stop；离开后进入后续页面控件 |

水平方向在 RTL 下交换左右键；禁用项被跳过。受控父组件拒绝更新时保持原选中项。

## ToggleGroup

- `ToggleGroupRoot` 使用 `role="group"`；每个 Item 是带 `aria-pressed` 的按钮，不冒充 `role="switch"`。
- 默认 `rovingFocus` 让第一个按下项（没有时第一个可用项）成为唯一 tab stop；方向键只移动焦点，不改变按下状态，`Enter` / `Space` 才切换。
- single 模式可清空；multiple 模式按值数组增删。禁用项从 roving 中移除。
- `rovingFocus={false}` 时所有按钮保持普通 Tab 顺序，不再处理组内方向键；此时不要把方向键导航当作可用功能。
- 组自身的可读名称和每个按钮的名称都由消费方提供。`Toolbar` 中的组使用 `ToolbarToggleGroup` 与 `ToolbarToggleItem` 共享外层工具栏的 roving，不会产生第二个 tab stop。
- `name` 存在时输出隐藏 text 输入，带 `aria-hidden` 与 `tabindex="-1"`；组禁用时不参与提交。

## Toolbar

- `ToolbarRoot` 使用 `role="toolbar"`、`aria-orientation`；请通过 `aria-label` / `aria-labelledby` 提供名称。
- 始终只有一个可 Tab 到达的项：第一个可用项。按下状态不改变初始 tab stop；禁用项从顺序和方向键中移除。
- 方向键、Home/End/PageUp/PageDown 移动焦点；不改变按钮或切换项的状态。`loop` 默认关闭，需要在首尾循环时显式开启。
- `ToolbarButton`、`ToolbarLink` 与 `ToolbarToggleItem` 共享一个 roving 组。ToolbarLink 在 Space 上触发 click；Enter 保持链接原生行为。
- `ToolbarToggleGroup` 输出 `role="group"`，其 `ToolbarToggleItem` 使用 `aria-pressed` 与 `data-state`。`ToolbarSeparator` 默认是 `role="separator"`；装饰性分隔线可传 `decorative`。

## Collapsible 与 Accordion

### Collapsible

- Trigger 使用 `aria-expanded` 与 `aria-controls`，默认原生按钮；如果 `asChild` 换成非按钮元素，消费方必须自行保证 Enter/Space 会产生 click。
- 关闭时 Content 默认从 DOM 卸载；`unmountOnHide={false}` 时使用原生 `hidden`。退出动画期间保留节点与 `data-state="closed"`。
- 需要时可给 Content 添加 `role="region"` 与可读名称；组件本身不自动创建 landmark。
- `forceMount` 关闭时仍保持可见，需消费方按 `data-state` 控制隐藏或动画；不要把不可见但仍在 Tab 顺序中的内容交给 `aria-hidden`。

### Accordion

- Header 默认 `h3`；请按页面层级使用 `as` 调整。Trigger 是按钮并设置 `aria-expanded` / `aria-controls`；Content 使用 `role="region"` 与 `aria-labelledby` 关联 Trigger。
- 方向键在可用 Trigger 间移动（水平/垂直与 RTL 语义对应），Home/End 到首尾，禁用项跳过。每个 Trigger 默认也是正常的 Tab stop。
- single 模式不设置 `collapsible` 时不能关闭当前项；multiple 模式独立开关。Root 的 `disabled` 或 Item 的 `disabled` 会阻止交互。
- 关闭时 Content 卸载或 `hidden`；退出动画期间保留 `data-state="closed"`。Content 没有自动高度 CSS 变量，动画由消费方的 CSS/外部动画库负责。
- 自定义 Trigger/Content `id` 在首次 SSR 输出后需要水合校准 `aria-controls` / `aria-labelledby`。

## 基础控件

### Separator

- 默认 `role="separator"`；垂直方向额外输出 `aria-orientation="vertical"`，水平方向依赖 ARIA 默认值。
- `decorative` 时只输出 `role="none"` 与 `data-orientation`，不再占一块语义分隔。

### Label

- 默认原生 `<label>`，通过 `for` 或包裹控件建立关联；双击只阻止文本选择，不改变原生点击与键盘语义。
- 自定义控件需要自己实现可读名称；不要假设 Label 会替自定义 `role` 元素生成 `aria-labelledby`。

### VisuallyHidden

- 默认 `focusable` 只做视觉隐藏，内容仍在无障碍树与 Tab 顺序中，适合“仅屏幕阅读器可见”的文本。
- `fully-hidden` 会额外设置 `aria-hidden="true"`、`data-hidden=""` 与 `tabindex="-1"`；用于表单隐藏输入，避免重复控件。
- 只有确实要同时移出无障碍树和键盘顺序时才使用 `fully-hidden`；不要用它包裹当前聚焦的控件。

### Progress

- Root 是 `role="progressbar"`，输出 `aria-valuemin`、`aria-valuemax`、数值时的 `aria-valuenow`、可选 `aria-valuetext` 与可读名称。
- 不确定状态省略 `aria-valuenow`；`data-state` 为 `indeterminate | loading | complete`。
- 默认名称是四舍五入的百分比；需要业务语言时使用 `getValueLabel`，或提供 `aria-label` 覆盖。
- `ProgressIndicator` 只是视觉条，不单独设置 progressbar 角色。

### Avatar

- `AvatarImage` 是 `role="img"`，提供有意义的 `alt`。装饰性头像可使用空 alt，但应保证整体上下文清楚。
- 图片加载完成前使用 `display: none` 保留节点，Fallback 文字是实际可见与可读的内容；失败时 Fallback 继续保留。
- 加载状态通过 Root Context 传播，不需要把加载状态重复写入消费者的 `aria-live` 区域。

## Listbox、Select、Combobox 与 Autocomplete

- `ListboxContent` 是 `role="listbox"`，项是 `role="option"`，并输出 `aria-selected`、`aria-multiselectable`、`aria-orientation`；整体需要可读名称（`aria-label` / `aria-labelledby`）。
- Listbox 使用 roving tabindex：只有一个项进入 Tab 顺序。方向键（按 orientation 与 RTL）、Home/End、PageUp/PageDown、Enter、Space 与 typeahead 改变高亮或选择；`ListboxFilter` 挂载后焦点留在输入框，通过 `aria-activedescendant` 指向高亮项。
- `SelectTrigger` 是 `role="combobox"`，打开后焦点在选中项/首个可用项；方向键移动、Enter/Space 选择、Escape 关闭并把焦点还给 Trigger；Tab 在打开列表内被阻止，请使用 Enter 或 Escape 离开。
- Combobox/Autocomplete 的输入框是 `role="combobox"`，使用 `aria-expanded`、`aria-controls`、`aria-activedescendant` 与 `aria-autocomplete="list"`；高亮不移动焦点。`ComboboxEmpty` 是禁用选项，会在读屏中作为提示出现。
- 过滤只能隐藏不匹配项；请为输入框提供标签（`aria-label` 或外部 `<label>`），并确保 `ComboboxItem` 的 `textValue` 与可见文本一致。
- 当列表关闭且仍有隐藏选项宿主时，不要把它当成可交互区域；`SelectItemText` 用于可读标签，复杂内容请配合 `textValue`。
- 选择被 `onSelect` 阻止时，项仍是按钮语义的一部分；不要依赖阻止选择来替代禁用或受控校验。

## 菜单三族

- DropdownMenu / ContextMenu / Menubar 的 Content 是 `role="menu"`，项是 `role="menuitem"`（复选/单选项为 `menuitemcheckbox` / `menuitemradio`），并输出 `aria-checked`、`aria-disabled`、`aria-haspopup` 与 `aria-expanded`。
- 指针打开聚焦菜单内容；键盘打开聚焦首个可用项。方向键、Home/End、Enter/Space、Escape 与 typeahead 按 WAI-ARIA 菜单模式工作。
- Menubar 触发器使用 roving focus：左右方向键切换菜单，Home/End 定位边界，跳过禁用项；打开菜单后左右方向键切换相邻菜单。
- ContextMenu 触发器必须能通过键盘触发（`ContextMenu` 键 / Shift+F10）；请为触发区域提供可读文本或 `aria-label`。禁用时保留浏览器原生菜单。
- 子菜单与 Esc 关闭整棵菜单；焦点返回触发链。复选/单选状态由 `aria-checked` 与 `data-state` 表达，不要只用视觉勾选图标。

## Field、Form、PinInput、Slider、ScrollArea 与 Toast

- `FieldLabel` 通过 `for` 关联控制；`FieldDescription` 与 `FieldError` 会追加到 `aria-describedby`。错误容器与字段状态通过 `data-invalid` 或 `aria-invalid` 暴露。
- `FormRoot` 提交失败时聚焦第一个无效控件；请保留清晰可见的错误文本，并在表单顶部或字段附近提供错误摘要（如需要）。原生 `<form>` 的 `novalidate` 由组件设置。
- `PinInputInput` 是文本输入框；`type="number"` 时仍使用字符串/数字模型值。`otp` 会设置 `autocomplete="one-time-code"`，`mask` 使用密码类型；请为整组输入提供可读标签与足够的点击/焦点区域。
- Slider thumb 是 `role="slider"`，带 `aria-valuemin/max/now/valuetext`、`aria-orientation` 与 `aria-disabled`；多 thumb 请提供各自的 `aria-label` 或 `getValueText`，不要依赖自动英文标签。
- ScrollArea Viewport 保留原生滚动语义并可聚焦；自定义滚动条是 `aria-hidden` 的视觉控件，不提供键盘操作，请依赖原生滚动或额外按钮。
- Toast Viewport 是 `role="region"` 并带 F8 热键与焦点循环；ToastRoot 是 `role="status"` / `role="alert"`（按 `type` 与 live 设置）并通过 `ToastAnnounce` 播报。请用 `altText` 为滑动/动作提供替代文本，并保证关闭按钮有可读名称。

## 通用建议

- 库不提供默认样式，请为 `:focus-visible`、`[aria-invalid]`、禁用状态与选中状态提供清晰可见的样式。
- 不要用 `aria-hidden` 包住当前聚焦的控件；Dialog 自己负责模态时的页面隐藏。
- 动画只改变视觉表现，不要把 `display: none` 直接加在正在退出的内容上，否则 Web Animations 检测可能观察不到退出动画。
- 关键业务流程建议在真实浏览器中验收键盘顺序、焦点恢复和嵌套浮层，而不是只依赖 DOM 快照。
