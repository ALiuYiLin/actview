---
description: ActView Reka UI 所有当前组件的实时 JSX 示例：对话框、警告对话框、Popover/HoverCard/Tooltip、标签页、分组表单、手风琴、工具栏与基础控件。
---

# 实时示例 {#examples}

本页的示例都由 `@actview/vitepress-plugin-demo` 真实渲染，使用 `@actview/reka-ui` 当前公开 API 和 ActView JSX。可以展开每个示例的源码；单个示例的样式位于同目录的 `*.scoped.css`，跨示例共享的基础展示样式位于 `.vitepress/theme/custom.css`。

## Dialog

### 基础对话框

受控/非受控状态、初始焦点、Escape 与遮罩关闭、焦点恢复都由组件处理；视觉样式仅通过普通 class 提供。

:::demo Dialog 基础示例：打开、聚焦第一个控件、关闭并返回焦点
demo/dialog/basic
:::

### 嵌套对话框

内层 Dialog 可以嵌套在外层 Content 中。Escape 只关闭最上层，焦点返回内层触发按钮后外层仍保持打开；页面锁按层计数释放。

:::demo 嵌套 Dialog：逐层关闭与焦点恢复
demo/dialog/nested
:::

### CSS 退出动画

退出动画写在 `DialogContent[data-state='closed']` 上。关闭请求后组件保持节点与页面锁，直到动画完成；动画中重新打开会取消卸载。

:::demo 退出动画：CSS animation 结束后再卸载
demo/dialog/animation
:::

## AlertDialog

### 警告确认

`AlertDialog` 固定模态，初始聚焦 Cancel，并阻止遮罩点击关闭；示例展示删除项目的确认流程。

:::demo AlertDialog：初始聚焦取消与外部点击阻止
demo/alert-dialog/basic
:::

## Tabs

### 基础标签页

`TabsRoot` 提供状态，`TabsList` / `TabsTrigger` / `TabsContent` 建立 ARIA 关联；方向键在标签间循环，automatic 模式下聚焦即激活。

:::demo Tabs 基础示例：点击与方向键切换
demo/tabs/basic
:::

### 纵向与手动激活

`orientation="vertical"` 使用上下方向键，`activationMode="manual"` 要求 Enter 或 Space 才激活；禁用的第二个标签会被跳过。

:::demo 纵向 Tabs：手动激活与禁用跳过
demo/tabs/vertical
:::

### 标签指示条

`TabsIndicator` 测量当前触发器的宽度、高度与位置，并输出三个 CSS 变量。示例用它们驱动一条会随活动标签移动的指示条。

:::demo TabsIndicator：尺寸测量与活动标签切换
demo/tabs/indicator
:::

## Popper 浮层

### Popover 弹出层

`PopoverContent` 使用 `@floating-ui/dom` 定位到 Trigger 下方，打开时把焦点移到第一个输入框；示例还展示 Arrow 与受控开关。

:::demo Popover：定位、表单焦点与 Arrow
demo/popover/basic
:::

### HoverCard 悬停卡片

`HoverCardRoot` 使用打开/关闭延迟，鼠标可以移入内容阅读资料；卡片不会自动抢焦点。

:::demo HoverCard：悬停延迟、内容可进入与 Arrow
demo/hover-card/basic
:::

### Tooltip 工具提示

`TooltipProvider` 提供共享延迟；焦点进入触发器会立即显示，悬停遵循 Provider 延迟，内容可短暂悬停。

:::demo Tooltip：延迟、焦点打开与悬停内容
demo/tooltip/basic
:::

## Checkbox

### 基础受控复选框

通过 `modelValue` 与 `onUpdateModelValue` 控制状态；`CheckboxIndicator` 只在选中或不确定时渲染。

:::demo Checkbox 基础示例：受控状态与指示器
demo/checkbox/basic
:::

### 不确定状态

`'indeterminate'` 是受控值；点击后切换为布尔值，示例额外提供恢复不确定状态的按钮。

:::demo indeterminate 状态与恢复
demo/checkbox/indeterminate
:::

### 自定义 true/false 值

`trueValue` / `falseValue` 可以替换默认的 `true` / `false`。示例使用 `'yes'` / `'no'` 并显示当前提交值。

:::demo 自定义 true/false 值
demo/checkbox/custom-values
:::

### CheckboxGroup 分组与父级全选

`CheckboxGroupRoot` 管理值数组；`parent` 复选框通过 `allValues` 汇总混合/全选状态，并把值提交为索引字段。

:::demo CheckboxGroup：混合父级、全选与受控数组
demo/checkbox/group
:::

## RadioGroup 与 ToggleGroup

### RadioGroup

`RadioGroupRoot` 使用 roving tabindex；方向键聚焦并自动选中，禁用的付款方式会被跳过。

:::demo RadioGroup：方向键选择与禁用跳过
demo/radio-group/basic
:::

### ToggleGroup

`ToggleGroupRoot` 支持单选与多选，按下状态使用 `aria-pressed`；方向键只移动焦点，Enter/Space 才切换。

:::demo ToggleGroup：单选与再次点击清空
demo/toggle-group/basic
:::

## Toolbar 与折叠

### Toolbar 工具栏

`ToolbarRoot` 在按钮、链接与切换项之间共享一个 roving tab stop；`ToolbarToggleGroup` 与 `ToolbarToggleItem` 复用 ToggleGroup 的状态。

:::demo Toolbar：按钮、对齐切换、分隔线与链接
demo/toolbar/basic
:::

### Accordion 手风琴

`AccordionRoot` 支持单开/多开、`collapsible`、方向键、RTL 与禁用跳过；每个 Content 通过 `aria-labelledby` 关联标题。

:::demo Accordion：单开、默认展开与禁用项
demo/accordion/basic
:::

### Collapsible 折叠面板

`CollapsibleRoot` 用按钮控制单个面板的展开与收起，适合渐进披露或设置区域。

:::demo Collapsible：受控开关与状态样式
demo/collapsible/basic
:::

## Switch 与 Toggle

### Switch 开关

`SwitchRoot` 使用 `role="switch"` 与 `aria-checked`；`SwitchThumb` 通过 Context 获得 checked 状态，示例按 `data-state` 移动滑块。

:::demo Switch 基础示例：受控开关与 Thumb 状态
demo/switch/basic
:::

### Toggle 切换按钮

`Toggle` 使用 `aria-pressed` 与 `data-state="on|off"`，适合工具栏或编辑器中的双态按钮。

:::demo Toggle 基础示例：受控按压状态
demo/toggle/basic
:::

## 布局与反馈

### AspectRatio

用 `padding-bottom` 保持宽高比，内部内容绝对定位铺满。函数 children 可以获得计算后的百分比 `aspect`。

:::demo AspectRatio：16 : 9 容器
demo/aspect-ratio/basic
:::

### Avatar

图片加载完成前与失败时显示 Fallback；加载完成后移除内部 `display: none` 并隐藏 Fallback。

:::demo Avatar：成功加载与失败回退
demo/avatar/basic
:::

### Label

原生 `<label>` 与 `for` 关联输入框，点击标签会聚焦目标控件。

:::demo Label：点击聚焦输入框
demo/label/basic
:::

### Progress

Root 提供 progressbar 语义与数值 ARIA，Indicator 作为视觉条；受控值在增减时实时更新状态。

:::demo Progress：受控进度与 Indicator
demo/progress/basic
:::

### Separator

支持水平/垂直方向；`decorative` 会移除分隔线的语义，只保留视觉作用。

:::demo Separator：水平与垂直分隔线
demo/separator/basic
:::

### VisuallyHidden

把可读文本视觉隐藏但保留给辅助技术，常用于只有图标的按钮；`fully-hidden` 可同时移出无障碍树与 Tab 顺序。

:::demo VisuallyHidden：图标按钮的可读文本
demo/visually-hidden/basic
:::

## 相关文档

- [Dialog API 与用法](/components/dialog)
- [AlertDialog](/components/alert-dialog)、[Popover](/components/popover)、[HoverCard](/components/hover-card)、[Tooltip](/components/tooltip)
- [Tabs API 与用法](/components/tabs)
- [Checkbox API 与用法](/components/checkbox)
- [RadioGroup](/components/radio-group)、[ToggleGroup](/components/toggle-group)、[Toolbar](/components/toolbar)
- [Accordion](/components/accordion)、[Collapsible](/components/collapsible)
- [Switch](/components/switch)、[Toggle](/components/toggle)、[Progress](/components/progress)
- [AspectRatio](/components/aspect-ratio)、[Avatar](/components/avatar)、[Label](/components/label)、[Separator](/components/separator)、[VisuallyHidden](/components/visually-hidden)
- [安装与使用](/guide/)
