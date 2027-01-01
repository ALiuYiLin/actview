---
description: 在 ActView 的 renderToString 与 renderToStringAsync 中使用 @actview/lucide 图标与 LucideProvider。
---

# 服务端渲染 {#ssr}

`@actview/lucide` 的图标是纯函数组件，不访问浏览器 API，可以在服务端直接渲染。`LucideProvider` 通过 ActView Context 传递配置，也支持在 SSR 的组件树中工作。

## 基本示例

```tsx
import { renderToStringAsync } from 'actview'
import { Camera, LucideProvider, Search } from '@actview/lucide'

const html = await renderToStringAsync(
  <LucideProvider size={32} color="#2563eb">
    <Camera />
    <Search aria-label="搜索" />
  </LucideProvider>,
)
```

输出中会包含 `<svg>`、`width="32"`、`height="32"`、`stroke="#2563eb"` 以及图标节点对应的 `path` / `circle` 等 SVG 元素。

`renderToString` 同样适用；如果页面中使用了 `onServerPrefetch` 等异步数据预取，则使用 `renderToStringAsync`。

## 客户端水合

图标在客户端水合时不需要特殊处理：

```tsx
import { createApp } from 'actview'
import { Camera } from '@actview/lucide'

function App() {
  return <Camera />
}

createApp(App).mount('#app', { hydrate: true })
```

Provider、图标 props 和服务器端保持一致即可。图标 props 是响应式的，水合后更新仍由 ActView 的渲染系统处理。

## 导入方式

服务端组件也可以像客户端一样从根入口命名导入，构建工具会 tree-shake 未使用的图标：

```tsx
import { Camera, Search } from '@actview/lucide'

function PageHeader() {
  return (
    <header>
      <Camera size={20} />
      <Search size={20} />
    </header>
  )
}
```

如果希望显式按单图标模块加载，也可以使用 `import Camera from '@actview/lucide/icons/camera'` 深导入。

## Provider 与请求隔离

`LucideProvider` 只保存当前组件树的图标默认配置，不包含请求级可变状态。每个请求创建自己的 VNode 树和 Provider 即可，不存在跨请求共享的模块级配置。

## 注意事项

- 图标本身没有浏览器专属 API，DOM 挂载只发生在客户端的普通渲染 / 水合阶段。
- 当前 SVG 标签白名单不包含 `<title>`；SSR 中同样建议使用 `aria-label` / `aria-labelledby` 或 `<desc>`。
- 生成图标快照约 2,030 个模块；根入口命名导入由构建工具 tree-shake，也可以使用深导入显式加载单图标模块。
- 与服务端渲染器相关的通用限制，请以 ActView 文档为准。

## 下一步

- [安装与使用](/guide/)：导入方式、props 与自定义图标
- [Provider 与上下文](/guide/provider)：Context 的响应式语义
- [可访问性](/guide/accessibility)：SSR 中同样生效的无障碍属性
