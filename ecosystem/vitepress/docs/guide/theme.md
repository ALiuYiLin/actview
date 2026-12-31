---
title: 主题
---

# 主题

默认主题使用 ActView 组件和 `*.scoped.css` 样式文件实现。

## 样式隔离

组件级样式由 `@10coding/vite-plugin-jsx-scoped` 处理：

```ts
import '../styles/components/VPButton.scoped.css'
```

ActView 没有属性透传，主题组件需要在自身根元素上显式绑定需要的属性。跨组件选择器使用 `:deep()`。

## 自定义主题

在 `.vitepress/theme/index.ts` 中导出 ActView 主题：

```ts
import Layout from './Layout'

export default {
  Layout
}
```

`Layout.tsx` 使用 `defineComponent` 或 ActView 编译器支持的函数组件写法。
