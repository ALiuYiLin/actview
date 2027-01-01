---
layout: home

hero:
  name: ActView Lucide
  text: Lucide 图标，JSX 即用
  tagline: 为 ActView 优化的 Lucide 图标包：图标搜索与分类、根入口命名导入、响应式 Provider 与预编译组件。
  image:
    src: /actview-logo.svg
    alt: ActView
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/
    - theme: alt
      text: 浏览图标
      link: /icons/
    - theme: alt
      text: 图标实验室
      link: /examples/

features:
  - icon: 🧩
    title: 完整 Lucide 图标集
    details: "包含 1,768 个图标与常用别名，根入口、icons 命名空间和 icons/* 深导入三种方式可用。"
  - icon: 🎛️
    title: LucideProvider
    details: "通过 Context 统一设置 size、color、strokeWidth、absoluteStrokeWidth 与 class，支持响应式更新和嵌套覆盖。"
  - icon: 🚀
    title: 预编译组件
    details: "每个图标都是 defineComponent 产物，消费方无需额外编译器配置即可直接使用图标。"
  - icon: 🌊
    title: 响应式 props
    details: "尺寸、颜色、描边等 props 由 ActView 响应式系统追踪，状态变化自动更新 SVG。"
  - icon: 🖥️
    title: SSR 友好
    details: "LucideProvider 使用 ActView Context，可在 renderToString 与 renderToStringAsync 中渲染默认配置。"
  - icon: 📦
    title: 图标浏览器
    details: "站内图标浏览器支持按名称或标签搜索，并按 42 个分类筛选；同时保留根入口命名导入与 icons/* 深导入。"
---

## 安装

```bash
pnpm add @actview/lucide actview @actview/jsx
```

```tsx
import { createApp } from 'actview'
import { Camera, LucideProvider, Search } from '@actview/lucide'

function App() {
  return (
    <LucideProvider size={32} color="#2563eb">
      <Camera />
      <Search />
    </LucideProvider>
  )
}

createApp(App).mount('#app')
```

到[图标浏览器](/icons/)按名称、标签或分类查找图标；继续阅读[安装与使用](/guide/)了解导入方式、props、自定义图标和 Provider。
