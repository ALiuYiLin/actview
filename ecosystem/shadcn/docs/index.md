---
layout: home

hero:
  name: ActView shadcn
  text: 最小验证，已经跑通
  tagline: 以 ActView 原生 JSX、@actview/reka-ui 和 scoped CSS 实现 shadcn 风格组件，不引入 Vue 与 Tailwind。
  actions:
    - theme: brand
      text: 查看验证范围
      link: /guide/
    - theme: alt
      text: 打开 Dialog 示例
      link: /components/dialog

features:
  - icon: 🧩
    title: 原生 JSX 组件
    details: Button 与 Dialog 使用 defineComponent 和函数组件编写，直接运行在 ActView 运行时上。
  - icon: 🪟
    title: 复用 Reka 无头底座
    details: Dialog 的焦点陷阱、Escape 关闭、遮罩、滚动锁和焦点恢复全部来自 @actview/reka-ui。
  - icon: 🎨
    title: scoped CSS
    details: 组件样式与示例样式均为真实的 *.scoped.css，主题只保留 CSS 变量，不依赖 Tailwind、cn 或 cva。
  - icon: 📦
    title: 可构建可测试
    details: 包构建同时产出 ESM、类型声明和汇总样式，并有 Vitest 交互回归。
---
