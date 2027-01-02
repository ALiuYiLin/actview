# 能力限制与后续事项

首版 37 个组件已经全部落地：`Button`、`Dialog` 以及其余 35 个首批组件都有 TSX、八套主题样式、CLI 注册、测试和文档示例。本文档记录**当前实现仍然做不到或与 shadcn-vue 不一致的地方**，以及明确不进入首版的组件，后续可以逐项处理。

## 1. 首版范围与后置组件

首版完成范围：

- 基础展示：Alert、AspectRatio、Avatar、Badge、Breadcrumb、Card、Skeleton、Separator、Table、Progress、ScrollArea。
- 表单与输入：Input、Textarea、Label、Checkbox、RadioGroup、Switch、Slider、Toggle、ToggleGroup、PinInput。
- 浮层与菜单：Dialog、AlertDialog、Sheet、Popover、Tooltip、HoverCard、DropdownMenu、ContextMenu、Menubar。
- 选择与命令：Select、Combobox、Command。
- 折叠与切换：Accordion、Collapsible、Tabs。

以下组件**不在首版**，尚未实现，后续再处理：

| 组件 | 主要原因 / 后续方向 |
|---|---|
| Calendar、RangeCalendar | 需要完整的日期网格、键盘与国际化适配，范围较大 |
| Drawer | 需要抽屉手势与拖拽底座，现有 Dialog 只能提供面板式滑入 |
| Form | 需要与表单校验、字段上下文和提交状态整合 |
| NavigationMenu | 需要多层导航和视口切换的完整交互 |
| NumberField | 需要数字格式化、步进和输入约束 |
| Pagination | 需要页码、省略与路由联动约定 |
| Resizable | 需要面板拖拽、持久化尺寸与布局约束 |
| Sidebar | 需要响应式折叠、导航状态与图标模式 |
| Sonner | 需要 Toast 队列、提示栈与全局 Provider |
| Stepper | 需要步骤状态与线性/非线性流程控制 |
| TagsInput | 需要标签输入、删除、校验与粘贴拆分 |
| Carousel | 需要循环、拖拽、自动播放与指示器 |

这些组件不是“空壳”，目前没有导出；使用它们不会得到部分可用的 API。

## 2. `asChild` 与组件组合

`@actview/reka-ui` 的 `asChild` 现已支持**单个原生元素或自定义组件**。基于 Reka 的触发器、Close 等 shadcn 包装组件透传属性，因此可以通过 `asChild` 组合本包的 `Button`：

```tsx
<DialogTrigger asChild>
  <Button>打开</Button>
</DialogTrigger>
```

渲染结果仍只有一个 `<button>`：`Button` 自己的样式与触发器需要的 `aria-*`、`data-*`、class、事件和 ref 会合并到同一个根元素。

仍然存在的限制：

- 本包的 `Button`、`Badge`、`BreadcrumbLink` 等展示组件**自身没有实现 `asChild`**。`<Button asChild><a href="/docs">文档</a></Button>` 目前仍不生效，`Button` 始终渲染 `<button>`，不能直接变成路由链接或其他元素。
- Reka 的 `asChild` 只接受**单个**原生元素或自定义组件子节点；多个子节点、文本节点或 Fragment 仍会抛错。函数 children 可用于显式属性组合。
- 自定义组件作为子节点时，必须把收到的 props（class、style、事件和 data/ARIA 属性等）透传到自己的根元素，否则属性不会作用到 DOM。
- 触发器可以把 `Button` 放在 `asChild` 子节点中，但不能把 `Button` 作为普通 children 嵌套，否则仍会出现非法的 `<button>` 嵌套。

当前建议：

1. 浮层、菜单和 Tooltip 需要复用 `Button` 外观时，优先使用 `asChild` 包裹 `Button`。
2. 需要由外部状态控制浮层时，继续使用受控的 `open` / `onOpenChange`，例如现有 Dialog、AlertDialog、Sheet 示例。
3. 自定义组件作为 `asChild` 子节点时，确保组件将属性透传到根元素；`Button` 等本包展示组件已经按该约定转发属性。
4. `Button` 直接渲染链接的能力仍需后续为展示组件补上自身的 `asChild` 支持。

## 3. Trigger / Close 的外观与语义

- Dialog 的 `DialogTrigger`、`DialogClose` 已包装为带 `data-slot` 和主题样式的部件；Sheet 也有独立的 Trigger/Close。
- Popover、Tooltip、HoverCard、DropdownMenu 的触发器默认渲染为 `<button>`，主题会给它们基础按钮样式；需要复用 `Button` 的 variant/size 时使用 `asChild` 组合。
- 如果把本包的 `Button` 作为触发器的普通 children 嵌套，会得到非法的 `<button>` 嵌套（触发器和 Button 各是一个按钮）。请改用 `asChild`，或使用受控状态。
- `SheetClose`、`PopoverClose`、`DialogClose` 是可直接点击的按钮式部件；需要自定义图标按钮时可用 `class` 覆盖基础尺寸和颜色。
- 所有触发器默认都是单个原生 `button`；它们支持通过 `asChild` 合并到单个原生元素或自定义组件，自定义组件需要把属性转发到根元素。

## 4. Command

`Command` 复用 Reka 的 Listbox，没有做 shadcn 的 DOM 文本提取：

- 过滤依据是 `CommandItem` 的 `value` 和 `keywords`，不读取 item 的 `textContent`。
- 因此只写中文标签、不写 `value` 时不会按标签文本匹配；请把可搜索文本放进 `value` 或 `keywords`。
- `CommandList`、`CommandGroup`、`CommandItem` 等使用 Reka Listbox 的语义；键盘导航和选中回传由底座处理。
- 空分组（没有任何可见 item 的分组）目前通过 CSS 隐藏：

  ```css
  .sd-command-group:not(:has(.sd-command-item)) {
    display: none;
  }
  ```

  这是 CSS `:has()` 依赖。旧的浏览器内核不支持时会保留空分组标题；后续应在 JS 层维护每个 group 的可见 item 计数。
- `CommandInput` 内置了一个搜索图标，但还没有像完整 shadcn-vue 那样提供可替换的前置/后置插槽。
- `CommandDialog` 使用 Dialog + 内置 Command，标题和描述默认是“命令面板 / 搜索并执行命令”，可通过 `title`、`description` 覆盖。
- Command 不读取输入框的 `autoFocus` 之外的额外过滤开关；过滤逻辑是本地实现，不是完整 shadcn-vue 的 `useFilter` 适配。

## 5. 动画与布局

- Dialog、AlertDialog、Sheet、CommandDialog 使用 `data-state` 的淡入/缩放或滑入过渡，退出动画依赖 Reka Presence 的等待。
- Accordion、Collapsible 没有高度展开动画。Reka 版 Accordion/Collapsible 没有暴露内容高度变量，当前只用 `data-state` 控制显示/隐藏与内边距；展开/收起是即时变化。后续需要在 Reka 底座补内容高度测量，或改用 CSS grid 包裹层。
- Popover、DropdownMenu、ContextMenu、Menubar、Select、Combobox、HoverCard、Tooltip 的内容定位使用 Reka Popper 的内联 transform；当前没有叠加缩放/位移动画，避免覆盖定位 transform。只保留必要的状态切换。
- Sheet 没有移动端手势拖拽/滑动关闭；只支持 `side` 方位和点击外部、Escape 关闭。
- 打开状态下内容区域的滚动锁、焦点圈定和退出后焦点恢复由 Reka UI 提供；如果自定义内容结构与焦点顺序，需要自行验证。

## 6. 受控与命名约定

为了对齐 Reka ActView 适配层和 shadcn-vue 的使用习惯，部分组件与 React shadcn 的写法不同：

- `Checkbox`、`Switch`、`RadioGroup`、`Slider`、`Progress`、`Tabs`、`Accordion`、`Collapsible`、`PinInput` 等沿用 Reka 的 `modelValue` / `defaultValue` / `onUpdateModelValue` 或 `onOpenChange` 约定。
- `Progress` 使用 `modelValue`，不是 React 版的 `value`。
- `Slider` 的 `modelValue` / `defaultValue` 是数字数组。
- `Tabs` 使用 `defaultValue` / `modelValue`，而不是 `value` 作为 React 受控值。
- `Checkbox` 的勾选状态来自 `modelValue` 或 `defaultValue`，没有 React 版的 `checked` / `onCheckedChange` 别名。
- `Accordion` 的 `type`、`collapsible`、`value` / `defaultValue` 遵循 Reka 约定。
- 如果需要 React shadcn 风格 API，后续应在包装层做别名，而不是直接修改 Reka 底座。

## 7. 各组件的小缺口

| 组件 | 当前限制 |
|---|---|
| AspectRatio | 为保持 `data-slot` 和主题可覆盖，首版使用纯 HTML 实现，支持 `ratio` 与原生 children；不支持 Reka 版的函数 children、`asChild` 或 `as` 多态 |
| Button | 自身不支持 `asChild`；可以作为触发器 `asChild` 的自定义组件子节点；没有 `loading` 等业务态属性 |
| Badge / Breadcrumb / Card | 纯展示封装，不支持 `asChild` |
| Dialog | `DialogTrigger` / `DialogClose` 支持通过 `asChild` 组合 `Button` 或单个原生元素；也支持受控 `open` + `onOpenChange` |
| Sheet | 只有滑入面板，没有拖拽手势；`SheetTrigger` / `SheetClose` 支持通过 `asChild` 组合 |
| AlertDialog | 遮罩不可关闭；如需可取消的确认流程，使用普通 Dialog 或自行提供取消按钮 |
| Combobox | 基于 Reka 组合框，使用 `textValue` / `value` 维护项目文本；没有 React 版的高级 `Command` 过滤接口 |
| Select | `SelectItemText` 需要显式放入文本；图标和指示器由使用方组合；没有完整的 React shadcn API 别名 |
| DropdownMenu / ContextMenu / Menubar | 子菜单的箭头由 CSS 伪元素补充（视觉层），不是独立的可访问图标节点；触发器多为按钮样式 |
| Menubar | 根和菜单由本包包装以挂载样式；行为仍是 Reka Menubar，自定义菜单项可通过 `asChild` 组合 |
| Toggle / ToggleGroup | `variant`、`size` 是包装层扩展，通过 `data-variant` / `data-size` 选择；不是 Tailwind cva |
| Table | 只提供语义与样式，不包含排序、分页、列选择等数据表格功能（完整 shadcn 也不内置） |
| ScrollArea | 仍需外部给根元素设定宽高，滚动条才会出现；没有 React 版的复杂滚动控制 |
| Tooltip | 需要外层 `TooltipProvider`；触发器自带基础按钮样式，也可通过 `asChild` 组合 `Button` |
| PinInput | `PinInputGroup` / `PinInputSeparator` 是本包提供的展示包装；底层输入和 `index` 约定来自 Reka |
| Progress | 仅数值进度条，没有 React 版的完整自定义文本标签插槽 |
| Skeleton | 主题提供默认的 `width: 100%; height: 1rem` 和 shimmer 动画；头像、标题、文字行等具体尺寸通过 `class` 或 `style` 覆盖 |

## 8. 暂不包含的 shadcn-vue 能力

以下不是首版组件缺口，但也不应误以为已经实现：

- 没有完整的 shadcn-vue 全量组件 API 别名和 React 版默认参数对齐。
- 没有 Tailwind、`cn`、`class-variance-authority` 依赖；样式使用组件 CSS 和 `data-*`。
- 没有 Toast/Sonner、虚拟化表格、图表、数据表格等扩展能力。
- 没有把所有纯展示组件的 `asChild`、slot 和 attrs fallthrough 组合能力补齐。
- 没有为所有示例和服务端渲染逐一做视觉截图回归；目前验证以构建、类型检查、行为测试和文档示例运行结果为准。

## 9. 后续处理清单

后续迭代建议按这个顺序推进：

1. 为 `Button`、`Badge`、`BreadcrumbLink` 等纯展示组件补自身的多态/`asChild` 能力。
2. 给 `CommandGroup` 增加 JS 层可见 item 计数，替换 `:has()` 兜底。
3. 为 Accordion / Collapsible 增加内容高度测量和展开/收起动画。
4. 补齐 Dialog/Sheet 的触发器组合示例与更完整的焦点/键盘回归测试。
5. 逐个实现首版之外的后置组件，优先处理 Calendar/RangeCalendar、NavigationMenu、Form、Sonner。
6. 为每个组件补 Props 表和与 shadcn-vue 的差异对照。

## 10. 文档站样式隔离

文档示例位于 VitePress 的 `.vp-doc` 容器内。主题组件 CSS 使用 `@layer sd.*`，而 VitePress 的 `.vp-doc` 基础样式是未分层的，因此 `.vp-doc ol`、`.vp-doc a` 等规则会在示例中覆盖主题的 Breadcrumb 列表和链接样式。文档站已在 `.demo-block__showcase` 作用域下重置这些列表/链接默认样式，避免影响主题；接入其他站点或自定义文档主题时，也需要检查同类的未分层基础样式覆盖。

另外，文档站的 `*.scoped.css` 会通过 `scopedId` 向组件传入作用域属性。纯 HTML 组件（Button、Alert、Badge、Breadcrumb、Card、Input、Textarea、Skeleton、Table、AspectRatio）已把 `scopedId` 转成真正的 `data-v-*` 属性；其余基于 Reka 的组件由 Reka Primitive 处理。如果后续新增纯 HTML 封装，需要沿用同样的转发逻辑，否则作用域样式不会命中组件根节点。
