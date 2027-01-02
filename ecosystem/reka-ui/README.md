# @actview/reka-ui

ActView 原生无障碍 UI 基础组件，移植自 [Reka UI](https://github.com/unovue/reka-ui)。

当前版本包含 Dialog、AlertDialog、Popover、HoverCard、Tooltip、Tabs（含 TabsIndicator）、Checkbox（含 CheckboxGroupRoot）、RadioGroup、ToggleGroup、Toolbar、Collapsible、Accordion、Switch、Toggle、Label、AspectRatio、Avatar、Progress、Separator、VisuallyHidden（含 VisuallyHiddenInput），以及 Listbox、Select、Combobox、Autocomplete、Field、Form、PinInput、Slider、ScrollArea、Toast、DropdownMenu、ContextMenu、Menubar。组件不包含样式。完整移植范围与阶段见仓库中的 [`docs/development/plans/reka-ui-port.md`](../../docs/development/plans/reka-ui-port.md)，已知限制见 [`docs/development/limitations.md`](docs/development/limitations.md)。

## 安装

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

`actview` 与 `@actview/jsx` 是 peer 依赖。`@floating-ui/dom` 是唯一的运行时依赖，供共享 Popper 使用；包只提供 ESM 和 TypeScript 声明，不包含 Vue 运行时或 SFC 编译器。

## Dialog

```tsx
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

export function DeleteDialog() {
  return (
    <DialogRoot>
      <DialogTrigger>Delete project</DialogTrigger>
      <DialogPortal>
        <DialogOverlay class="dialog-overlay" />
        <DialogContent class="dialog-content">
          <DialogTitle>Delete project?</DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
          <DialogClose>Delete</DialogClose>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  )
}
```

已实现：

- `DialogRoot`：`open` / `defaultOpen` / `modal` / `unmountOnHide` / `onOpenChange`。
- `DialogTrigger`、`DialogClose`、`DialogTitle`、`DialogDescription`、`DialogOverlay`、`DialogPortal`、`DialogContent`。
- 模态焦点陷阱、Tab 循环、Escape 与外部指针关闭、嵌套对话框只关闭最上层、关闭后焦点恢复。
- 模态期间的滚动锁、页面 pointer-events 锁、其他页面的 `aria-hidden`，以及离开动画结束后的统一释放。
- CSS transition / animation 退出检测；`data-state="closed"` 时开始离开动画，动画结束后再卸载。没有 Web Animations API 时立即卸载。
- `unmountOnHide={false}` 保留节点并隐藏；`forceMount` 保留节点且由消费方控制可见性。
- `onOpenAutoFocus`、`onCloseAutoFocus`、`onEscapeKeyDown`、`onPointerDownOutside`、`onInteractOutside`，均接收可取消的事件对象；Escape 与指针回调收到原生事件。

`DialogRoot` 的 children 可以是函数，获得 `{ open, close }` 作用域：

```tsx
<DialogRoot>
  {({ open, close }) => (
    <>
      <DialogTrigger>Open</DialogTrigger>
      {/* Portal / Content ... */}
    </>
  )}
</DialogRoot>
```

非模态 Dialog 仍支持 Escape、外部 pointerdown 和受控关闭，但本版本不提供 focusOutside 自动关闭。

## Tabs

```tsx
import {
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

export function SettingsTabs() {
  return (
    <TabsRoot defaultValue="profile">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsContent value="profile">Profile settings</TabsContent>
      <TabsContent value="security">Security settings</TabsContent>
    </TabsRoot>
  )
}
```

已实现 `TabsRoot`、`TabsList`、`TabsTrigger`、`TabsContent`、`TabsIndicator`：

- `modelValue` / `defaultValue` / `onUpdateModelValue`，以及 `orientation`、`activationMode`、`dir`、`unmountOnHide`。
- 水平/垂直方向键、Home/End、默认循环、跳过禁用项、RTL 方向切换。
- automatic 模式下方向键聚焦即激活；manual 模式下 Enter/Space 或点击激活。
- 触发器与面板的 ARIA 关联、自定义 `id` 同步、`asChild` 原生元素。
- 隐藏面板默认只卸载其 children，面板元素本身保留；`unmountOnHide={false}` 时保留 children 但隐藏。
- `TabsIndicator` 在客户端测量活动触发器，输出 `--reka-tabs-indicator-size` / `thickness` / `position`；SSR 与首次客户端渲染不输出，定位和动画由消费方 CSS 完成。

## AlertDialog

```tsx
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@actview/reka-ui/alert-dialog'
```

- 固定模态并复用 Dialog 底座：`role="alertdialog"`、`aria-modal`、焦点陷阱、页面锁与自动图层栈。
- 初始焦点注册到 `AlertDialogCancel`；Action/Cancel 通过 DialogClose 关闭。
- 点击遮罩/外部时仍调用 `onPointerDownOutside` / `onInteractOutside`，但默认关闭被强制阻止；Escape 默认关闭，可被 `onEscapeKeyDown` 取消。
- 标题/描述自动关联；没有 `modal={false}`、focusOutside 自动关闭或缺失标题警告。

## Popover、HoverCard 与 Tooltip

```tsx
import {
  PopoverAnchor,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from '@actview/reka-ui/popover'
import {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from '@actview/reka-ui/hover-card'
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@actview/reka-ui/tooltip'
```

- 三者共享基于 `@floating-ui/dom` 的内部 Popper：`side` / `align` / 偏移 / 碰撞翻转与 shift / `sticky` / Arrow / CSS 变量；不引入 Vue 版本。
- **Popover**：Trigger、Anchor、Portal、Content、Arrow、Close；自动聚焦第一个可聚焦内容，非模态焦点移出关闭，`modal` 时焦点陷阱与页面锁；`role="dialog"` 与 Trigger 的 `aria-labelledby` 关联；支持 `forceMount` / `unmountOnHide`。
- **HoverCard**：Root、Trigger、Portal、Content、Arrow；`openDelay` / `closeDelay`、可悬停内容、文本选择保持、`enableTouch`、Escape/外部关闭；不移动焦点，打开时把内容内可聚焦元素设为 `tabindex="-1"`。
- **Tooltip**：Provider 必需；`delayDuration` / `skipDelayDuration`；焦点立即打开、悬停延迟打开、可悬停内容、`aria-describedby` 与 `role="tooltip"`；`disableClosingTrigger`、`disabled`、`ignoreNonKeyboardFocus`；内容强制挂载通过 `forceMount`。
- 共享底座为内部实现：FocusScope / DismissableLayer 由 Dialog、Popover、HoverCard、Tooltip 使用；Popper 不公开子路径。Popper 只覆盖核心定位 props，未实现 Reka 的 `sideFlip`、`fallbackAxisSideDirection`、`alignFlip`、`prioritizePosition`、`disableUpdateOnLayoutShift` 与 `memoDependencies`。
- Popover/HoverCard/Tooltip 的 Content 根节点直接承担定位，不再输出外层 `data-reka-popper-content-wrapper`。模态 Popover 的页面锁在关闭请求时释放，不等待退出动画。

## Checkbox

```tsx
import { CheckboxIndicator, CheckboxRoot } from '@actview/reka-ui/checkbox'

export function AcceptTerms() {
  return (
    <CheckboxRoot name="accept" value="yes">
      <CheckboxIndicator>✓</CheckboxIndicator>
    </CheckboxRoot>
  )
}
```

已实现 `CheckboxRoot`、`CheckboxIndicator`：

- `modelValue` / `defaultValue` / `trueValue` / `falseValue`，`indeterminate` 状态。
- `onUpdateModelValue` 只在请求变化时触发；受控父组件拒绝更新时，本地不会偷偷改变状态。
- Space 切换；Enter 不会误触发。原生按钮由浏览器生成 Space 点击，`asChild` 的非按钮元素由组件补键盘处理。
- `disabled`、`required`、`aria-checked="mixed"`、`data-state`、`asChild` 原生元素；非表单目标的 disabled 会转换为 `aria-disabled`。
- `name` / `value` 生成视觉隐藏的原生 checkbox 输入，参与表单提交。
- 结构比较自定义 true/false 值与组值。

`CheckboxGroupRoot` 管理值数组、父级 `parent` 汇总、`max`、roving focus 与表单序列化：

```tsx
import {
  CheckboxGroupRoot,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'

<form>
  <CheckboxGroupRoot
    name="tags"
    defaultValue={['a']}
    allValues={['a', 'b']}
  >
    <CheckboxRoot parent aria-label="All" />
    <CheckboxRoot value="a" aria-label="A" />
    <CheckboxRoot value="b" aria-label="B" />
  </CheckboxGroupRoot>
</form>
```

- 父级 `aria-checked` 由 `allValues` 与当前数组计算，可呈现 `mixed`；点击勾选/清除可用值并保留禁用值。
- `max` 阻止新增但不阻止取消；达到上限的未选中项保持可聚焦，通过 `aria-disabled` 暴露。
- 组根输出隐藏 text 输入：标量数组使用 `name[index]`，对象数组使用 `name[index][key]`；`required` 且空组时额外输出 required 输入。组内子项不重复生成隐藏输入。
- 默认 roving focus 的第一个可用项是 tab stop，不随选中状态改变；`rovingFocus={false}` 恢复逐项 Tab。

## RadioGroup、ToggleGroup 与 Toolbar

```tsx
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from '@actview/reka-ui/radio-group'
import { ToggleGroupItem, ToggleGroupRoot } from '@actview/reka-ui/toggle-group'
import {
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'
```

- `RadioGroupRoot` / `RadioGroupItem` / `RadioGroupIndicator`：`role="radiogroup"` 与 `role="radio"`、方向键聚焦即选中、Home/End、RTL、默认循环、禁用跳过、`aria-required`、受控状态、退出动画等待的 Indicator 与隐藏表单输入。
- `ToggleGroupRoot` / `ToggleGroupItem`：single/multiple、再次点击清空 single、`aria-pressed`、`rovingFocus`、`loop`、禁用与隐藏 text 表单输入；`rovingFocus={false}` 时各项保持普通 Tab 顺序。
- `ToolbarRoot` 始终只暴露一个 tab stop，支持按钮、链接、切换组与分隔线；`loop` 默认关闭。`ToolbarToggleGroup` 关闭自己的 roving，`ToolbarToggleItem` 共享外层 Toolbar 的焦点并复用 ToggleGroup 状态。
- RadioGroup、ToggleGroup、Toolbar 与 CheckboxGroup 共享内部 RovingFocus。方向键处理、RTL、Home/End/PageUp/PageDown、禁用跳过与初始 tab stop 的基础逻辑一致；各组件再决定方向键是否同时选中（RadioGroup 是，ToggleGroup/Toolbar 否）。
- Toolbar 是跨族组合入口，会带入被允许的 Separator 与 ToggleGroup 运行时实现；不会引入 Vue 或其它无关组件族。

## Collapsible 与 Accordion

```tsx
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from '@actview/reka-ui/collapsible'
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from '@actview/reka-ui/accordion'
```

- `CollapsibleRoot` / `CollapsibleTrigger` / `CollapsibleContent`：受控/非受控 open、`aria-expanded` / `aria-controls`、禁用、`unmountOnHide`、`forceMount` 与退出动画等待。
- `AccordionRoot` / `AccordionItem` / `AccordionHeader` / `AccordionTrigger` / `AccordionContent`：single/multiple、`collapsible`、默认 `h3` 标题、Content `role="region"` 与 `aria-labelledby`、方向键与 Home/End、RTL、禁用跳过、函数 children、退出动画等待。
- 两者都不输出自动内容高度 CSS 变量，也不提供 `beforematch` / `until-found` 或 `data-nested`；`forceMount` 关闭时保持可见，需消费方按 `data-state` 控制隐藏或动画。

## Toggle 与 Switch

```tsx
import { SwitchRoot, SwitchThumb } from '@actview/reka-ui/switch'
import { Toggle } from '@actview/reka-ui/toggle'
```

- `Toggle`：`modelValue` / `defaultValue` / `onUpdateModelValue`、`aria-pressed`、`data-state="on|off"`、`asChild`、函数 children 作用域 `{ modelValue, pressed, state, disabled }`。传入 `name` 时渲染仅按下状态提交的原生 checkbox。
- `SwitchRoot` / `SwitchThumb`：`role="switch"`、`aria-checked`、`data-state="checked|unchecked"`、`trueValue` / `falseValue`、`disabled`、`required`、`onUpdateModelValue`。原生按钮 Enter/Space 与 `asChild` 非按钮键盘路径均已覆盖；`name` / `value` 生成隐藏表单输入。

## 布局与反馈控件

```tsx
import { AspectRatio } from '@actview/reka-ui/aspect-ratio'
import { AvatarFallback, AvatarImage, AvatarRoot } from '@actview/reka-ui/avatar'
import { Label } from '@actview/reka-ui/label'
import { ProgressIndicator, ProgressRoot } from '@actview/reka-ui/progress'
import { Separator } from '@actview/reka-ui/separator'
import { VisuallyHidden, VisuallyHiddenInput } from '@actview/reka-ui/visually-hidden'
```

- `AspectRatio`：`ratio` 默认 1，通过 padding-bottom 百分比保持比例；函数 children 可获得 `{ aspect }`。
- `AvatarRoot` / `AvatarImage` / `AvatarFallback`：图片加载状态 `idle | loading | loaded | error`，加载前与失败时显示 Fallback；`delayMs` 延迟 Fallback，`onLoadingStatusChange` 报告状态。
- `Label`：原生 `<label>`，支持 `for`、`as` / `asChild`；双击只阻止文本选择。
- `ProgressRoot` / `ProgressIndicator`：`role="progressbar"`、`aria-valuenow` / `aria-valuetext`、`max` 与 `modelValue` 校验、indeterminate/loading/complete 状态。
- `Separator`：水平/垂直语义分隔线；`decorative` 时仅保留视觉与 `role="none"`。
- `VisuallyHidden`：`focusable` 仅视觉隐藏，`fully-hidden` 同时移出无障碍树与 Tab 顺序；`VisuallyHiddenInput` 为标量表单值提供隐藏原生输入。

## Wave 2：菜单、选择与输入

```tsx
import { ListboxRoot, ListboxContent, ListboxItem } from '@actview/reka-ui/listbox'
import { SelectRoot, SelectTrigger, SelectContent, SelectItem } from '@actview/reka-ui/select'
import { ComboboxRoot, ComboboxAnchor, ComboboxInput, ComboboxContent, ComboboxItem } from '@actview/reka-ui/combobox'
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

- **Listbox**：单选/多选、`max`、`selectionBehavior`、方向键/Home-End/typeahead/loop、`by` 比较、Group/Label、Filter、Indicator 与隐藏表单输入。未包含虚拟滚动。
- **Select**：受控值/打开状态、键盘选择与 typeahead、Portal、`position="item-aligned" | "popper"`、分组/分隔/滚动按钮、隐藏原生 `<select>`（`name` 时）与 `nullableValue`。
- **Combobox / Autocomplete**：输入过滤、`aria-activedescendant` 虚拟高亮、`ComboboxEmpty`、清除、`displayValue`、多选、`openOnFocus/openOnClick`；Autocomplete 以输入文本为字符串模型。复用 Listbox 与 Popper。
- **DropdownMenu / ContextMenu / Menubar**：三族共享内部 Menu 状态机，支持键盘导航、typeahead、复选/单选项、子菜单、Portal、右键/长按与 Menubar roving focus。
- **Field / Form**：标签/描述/错误与 `aria-describedby`、原生+自定义同步/异步校验、`validationMode`、服务器错误、Form 提交/重置/首错聚焦与字段值收集。
- **PinInput**：逐格输入、粘贴、键盘导航、OTP/密码模式、数字模型与隐藏提交值。
- **Slider**：单/多 thumb、键盘步进、指针拖动、RTL/垂直/倒序、`minStepsBetweenThumbs` 与隐藏数字输入。
- **ScrollArea**：自定义滚动条、Viewport、Thumb 拖动、Corner、RTL 与多种显示类型；不含虚拟滚动。
- **Toast**：Provider 队列、时长与暂停恢复、Viewport 快捷键、滑动关闭、Portal/Positioner/Arrow 与 `createToastManager` / `useToastManager`。

## 与 Reka UI 的 API 差异

ActView 没有 Vue 的具名插槽、emit、attrs fallthrough 和组件 expose，因此：

- 默认插槽使用 `children`；Reka 的 scoped slot 使用函数 children。
- 具名插槽使用显式 render props（后续组件族按需提供）；事件使用回调 props。
- `asChild` 支持**单个原生元素或自定义组件**。自定义组件会收到合并后的 props，需要由组件透传到根元素；组件内部提供的 `ref` 会解析到其渲染出的第一个 DOM 元素，子组件自己的 `ref` 仍收到组件实例。函数 children 仍可用于显式接收属性。
- `DialogRoot` 的函数 children 接收 `{ open, close }`，`AlertDialogRoot` 与 `PopoverRoot` 同样提供 `{ open, close }`；`HoverCardRoot` 与 `TooltipRoot` 接收 `{ open }`。`TabsRoot` 接收 `{ modelValue }`，`CheckboxRoot` 接收 `{ modelValue, state }`；`CheckboxGroupRoot`、`RadioGroupRoot`、`ToggleGroupRoot`、`AccordionRoot` 接收各自的根作用域，`RadioGroupItem`、`ToggleGroupItem`、`AccordionItem`、`CollapsibleRoot` 与 `ToolbarToggleItem` 也提供对应作用域。`Toggle`、`SwitchRoot`、`ProgressRoot`、`AspectRatio` 沿用已有作用域。叶子部件（如 `DialogTrigger`）的函数 children 接收应绑定到目标元素的属性对象，包含内部提供的 `ref`。
- 不承诺 Reka 的组件 ref 形状。需要 DOM 时由函数 children 返回；内部焦点、定位与登记通过 Context 与显式 ref 完成。
- `onPointerDownOutside` / `onInteractOutside` 接收原生 `PointerEvent` / `FocusEvent`，不是 Vue 的事件包装对象；共享的 `onEscapeKeyDown` / `onOpenAutoFocus` / `onCloseAutoFocus` 也接收原生事件或可取消 `Event`。

## 构建与验证

```bash
pnpm --filter @actview/reka-ui build
pnpm --filter @actview/reka-ui check
pnpm exec vitest run ecosystem/reka-ui/test
pnpm test:reka:browser
pnpm --filter @actview/reka-ui docs:dev
pnpm --filter @actview/reka-ui docs:build
```

`check` 会验证依赖禁用项、发布文件白名单、依赖/源码/产物 import、每个组件族的 gzip 预算，以及根入口树摇后不能带入其他组件族。发布包只包含 `dist`、`README.md`、`LICENSE` 和包元数据。

## Scoped CSS 集成

在 ActView VitePress 中使用 `@10coding/jsx-scoped` 时，demo 或页面组件可以通过同目录 `*.scoped.css` 声明文件级样式。库会把 VitePress 注入的 `scopedId="data-v-xxx"` 经内部 `Primitive` 展开为根 DOM 上的 `data-v-xxx` 属性，因此可以直接对 `DialogContent`、`TabsTrigger`、`CheckboxRoot` 等组件根节点写 scoped 选择器。`scopedId` 是样式集成约定，不需要作为业务 props 使用。

浏览器测试默认使用本机 Chrome；没有 Chrome 时可通过 `PW_CHANNEL=chromium` 指定 Playwright 渠道。

## 限制

- 仅支持 ActView JSX，不提供 Vue 兼容层。
- 当前版本只覆盖上述组件族中列出的部件和回调，不是 Reka UI 全部 API 的完整实现；日期/时间/日历、颜色、Carousel、Tree、Drawer、NavigationMenu、NumberField 等专业族与虚拟化选项尚未实现。
- 无样式、无图标；消费方负责视觉样式。独立文档站位于 `ecosystem/reka-ui/docs`。
- 初始 SSR 标记与 ARIA 关联已覆盖；带自定义部件 `id` 的首次服务端输出可能与客户端校准值不同，涉及自定义 ID 的场景应在水合后确认关联属性。
- `TabsIndicator` 依赖客户端布局，SSR 与首次客户端渲染不输出；Collapsible / Accordion 不提供自动内容高度 CSS 变量或 `beforematch` / `until-found` 模式；`CheckboxGroupRoot` 不自动创建 `role="group"`。
- `@floating-ui/dom` 是唯一运行时依赖。共享 Popper 只实现核心定位 props，不包含 `sideFlip`、`fallbackAxisSideDirection`、`alignFlip`、`prioritizePosition`、`disableUpdateOnLayoutShift` 与 `memoDependencies`；定位直接写在 Content 根节点上。
- Popover / HoverCard / Tooltip 共享内部 FocusScope、DismissableLayer 与 Popper，但这些底座不单独发布子路径。HoverCard 没有 `disabled` / `unmountOnHide`；Tooltip 需要 Provider，离开后的悬停保持使用固定约 150ms 窗口。
- **Wave 2 限制**：未移植 `ListboxVirtualizer` / `ComboboxVirtualizer` / `AutocompleteVirtualizer` 与 ScrollArea 虚拟滚动；Combobox/Autocomplete 过滤为简单不区分大小写包含匹配；`position="popper"` 需要 Combobox/Autocomplete Anchor；Select 的 `item-aligned` 为贴触发器下方的简化定位；菜单子菜单无指针 grace area、无 `onEntryFocus`，Filter 无 IME 保护；Field/Form 不复制 Vue 表单集成且 SSR `aria-describedby` 在客户端补齐；Slider 不继承全局方向且自动标签为英文；Toast 使用 `type`/`status`（无 `severity`），`limit` 采用 `data-limited` + `inert`。详细说明见包内文档。

## License

MIT。部分组件与行为移植自 Reka UI（Copyright © 2023 UnoVue），完整版权与许可文本见 `LICENSE`。
