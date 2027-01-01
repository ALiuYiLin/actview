---
layout: home

hero:
  name: ActView
  text: 响应式驱动的 JSX 前端框架
  tagline: 用 Vue 风格的响应式 API 管理状态，用 JSX 描述界面。
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/quick-start
    - theme: alt
      text: 什么是 ActView？
      link: /guide/introduction

features:
  - icon: ⚡
    title: Vue 风格响应式
    details: ref、reactive、computed、watch 与 EffectScope 管理依赖，数据变化自动驱动组件更新。
  - icon: 🧩
    title: 纯 JSX 组件
    details: 条件、列表和事件都是原生 JavaScript 表达式，不需要模板指令，完整支持 TypeScript。
  - icon: 🛠️
    title: setup + render 编译
    details: 编译器把符合规则的函数组件拆分 setup 与 render，让组件实例状态和渲染更新各司其职。
  - icon: 🧱
    title: 内置组件
    details: Teleport、Transition、KeepAlive、ErrorBoundary、Suspense 与 lazy 开箱即用。
  - icon: 🌐
    title: SSR 与真实水合
    details: 纯 VNode 序列化输出 HTML，createApp 通过 hydrate 选项复用服务端 DOM。
  - icon: 📦
    title: Context 与属性透传
    details: React 风格 Context 按树传递状态；默认把 class、style 与 data-v-* 合并到唯一根节点。
  - icon: 🧭
    title: 官方路由与 Store
    details: "`@actview/router` 提供 vue-router 风格的导航、守卫、嵌套视图与导航失败；`@actview/store` 提供 Pinia 风格的状态、插件与订阅。"
  - icon: 🎨
    title: Lucide 图标库
    details: "`@actview/lucide` 提供完整 Lucide 图标、LucideProvider、深导入与 SSR 支持；独立文档位于 ecosystem/lucide/docs。"
---
