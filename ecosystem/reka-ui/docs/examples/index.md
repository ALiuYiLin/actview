---
description: Dialog、Tabs、Checkbox 的 ActView JSX 实时示例：嵌套对话框、退出动画、纵向标签页、不确定复选框与自定义值。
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

## 相关文档

- [Dialog API 与用法](/components/dialog)
- [Tabs API 与用法](/components/tabs)
- [Checkbox API 与用法](/components/checkbox)
- [安装与使用](/guide/)
