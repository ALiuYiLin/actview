---
layout: home

hero:
  name: ActView Reka UI
  text: 无障碍组件，ActView 原生
  tagline: 源自 Reka UI 的原生 JSX 移植：无 Vue 运行时、无样式捆绑，提供可验证的焦点、键盘、ARIA 与浮层行为。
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
  - icon: 🗂️
    title: Tabs
    details: "自动与手动激活、水平/纵向键盘导航、RTL、Home/End、禁用跳过，以及完整的 tab/tabpanel ARIA 关联。"
  - icon: ☑️
    title: Checkbox
    details: "受控与非受控、自定义 true/false 值、indeterminate、Space 切换、禁用状态和原生表单值提交。"
  - icon: 🎯
    title: 函数 children 与 asChild
    details: "把 Vue 的作用域插槽映射为函数 children，将 asChild 限定在单个原生元素，自定义组件通过显式属性组合。"
  - icon: 📦
    title: 小体积与可验证
    details: "发布内容只有 ESM 与类型声明；Dialog/Tabs/Checkbox 消费端 gzip 增量分别约 5.34/3.63/3.13 KB。"
---

## 当前范围

当前文档对应 `@actview/reka-ui@0.1.0` 的 P1 核心切片：

- **Dialog**：Root、Trigger、Portal、Overlay、Content、Title、Description、Close。
- **Tabs**：Root、List、Trigger、Content。
- **Checkbox**：Root、Indicator。

`TabsIndicator`、`CheckboxGroup`、AlertDialog 以及日期、颜色、虚拟化等组件不在当前范围内。完整路线见仓库的 `docs/plans/reka-ui-port.md`。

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

继续阅读[安装与使用](/guide/)，或直接查看 [Dialog](/components/dialog)、[Tabs](/components/tabs)、[Checkbox](/components/checkbox) 与[实时示例](/examples/)。
