---
layout: home

hero:
  name: ActView Reka UI
  text: 无障碍组件，ActView 原生
  tagline: 源自 Reka UI 的原生 JSX 移植：无 Vue 运行时、无样式捆绑，覆盖浮层、导航、表单切换与基础布局反馈控件。
  image:
    src: /actview-logo.svg
    alt: ActView
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/
    - theme: alt
      text: 浏览组件
      link: /components/dialog

features:
  - icon: 🧩
    title: ActView 原生组件
    details: "组件以 TSX 和 defineComponent 实现，不携带 Vue、VueUse 或 SFC 编译器，直接从公开的组件族子路径导入。"
  - icon: 🪟
    title: Dialog
    details: "模态焦点陷阱、Escape 与外部点击关闭、嵌套层、焦点恢复、滚动/指针锁、退出动画完成后再卸载。"
  - icon: 🚨
    title: AlertDialog 与浮层
    details: "AlertDialog 固定模态并初始聚焦取消；Popover、HoverCard、Tooltip 共享 Portal、Arrow、退出动画与外部关闭/焦点行为。"
  - icon: 🧭
    title: 共享 Popper 与 @floating-ui/dom
    details: "三者共享基于 @floating-ui/dom 的 computePosition / autoUpdate 定位：翻转、偏移、碰撞边界、shift、Arrow 与 CSS 变量。"
  - icon: 🗂️
    title: Tabs 与指示条
    details: "自动与手动激活、水平/纵向键盘导航、RTL、禁用跳过、完整 ARIA 关联，以及由 TabsIndicator 测量的 CSS 指示条变量。"
  - icon: ☑️
    title: 分组表单
    details: "CheckboxGroup 父级汇总与 max、RadioGroup 方向键选中、ToggleGroup 单选/多选，以及结构化表单字段提交。"
  - icon: 🎛️
    title: 共享 RovingFocus
    details: "RadioGroup、ToggleGroup、Toolbar 与 CheckboxGroup 共享单一 tab stop；支持方向键、Home/End、RTL、循环与禁用跳过。"
  - icon: 🪗
    title: 工具栏与折叠
    details: "Toolbar 组合按钮、链接、切换组与分隔线；Collapsible 与 Accordion 提供受控展开、ARIA 关联和退出动画等待。"
  - icon: 🎚️
    title: Toggle 与 Switch
    details: "aria-pressed 双态按钮与 role=switch 开关，支持键盘、asChild、函数 children 作用域与隐藏原生表单输入。"
  - icon: 🧱
    title: 基础布局与反馈
    details: "AspectRatio、Avatar、Label、Progress、Separator、VisuallyHidden 与表单隐藏输入，全部保持无样式、ActView 原生。"
  - icon: 🎯
    title: 函数 children 与 asChild
    details: "把 Vue 的作用域插槽映射为函数 children，将 asChild 限定在单个原生元素，自定义组件通过显式属性组合。"
  - icon: 📦
    title: 小体积与可验证
    details: "发布内容只有 ESM 与类型声明；当前 20 个组件族的消费端 gzip 增量约 1.6–14.7 KB，并有树摇隔离与体积守卫。"
---

## 当前范围

当前文档对应 `@actview/reka-ui@0.4.0`，包含 P1 核心切片与 Wave 1 批次 1、2、3：

- **Dialog**：Root、Trigger、Portal、Overlay、Content、Title、Description、Close。
- **AlertDialog**：Root、Trigger、Portal、Overlay、Content、Title、Description、Action、Cancel。
- **Popover**：Root、Trigger、Anchor、Portal、Content、Arrow、Close。
- **HoverCard**：Root、Trigger、Portal、Content、Arrow。
- **Tooltip**：Provider、Root、Trigger、Portal、Content、Arrow。
- **Tabs**：Root、List、Trigger、Content、Indicator。
- **Checkbox**：Root、Indicator、CheckboxGroupRoot（含 `parent` / `allValues` / `max`）。
- **RadioGroup、ToggleGroup、Toolbar**：共享 RovingFocus、受控状态、表单序列化与 Toolbar 的组合部件。
- **Switch**：Root、Thumb。
- **Toggle**：独立双态按钮。
- **Collapsible、Accordion**：单面板折叠与手风琴、方向键、动画退出等待。
- **布局与反馈**：AspectRatio、Avatar（Root/Image/Fallback）、Label、Progress（Root/Indicator）、Separator、VisuallyHidden、VisuallyHiddenInput。

Menu、Select、Combobox、日期、颜色、虚拟化等后续 Wave 组件不在当前范围内。完整路线见仓库的 `docs/plans/reka-ui-port.md`。

## 安装

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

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

function App() {
  return (
    <DialogRoot>
      <DialogTrigger>打开</DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
          <DialogDescription>说明文字。</DialogDescription>
          <DialogClose>关闭</DialogClose>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  )
}
```

继续阅读[安装与使用](/guide/)，或直接查看 [AlertDialog](/components/alert-dialog)、[Popover](/components/popover)、[HoverCard](/components/hover-card)、[Tooltip](/components/tooltip)、[CheckboxGroup](/components/checkbox)、[Toolbar](/components/toolbar) 与[实时示例](/examples/)。
