---
description: 在 ActView VitePress 中创建和使用自定义主题。
---

# 自定义主题 {#using-a-custom-theme}

## 解析主题 {#theme-resolving}

创建一个 `.vitepress/theme/index.ts`（即“主题入口文件”）即可启用自定义主题：

```
.
├─ docs
│  ├─ .vitepress
│  │  ├─ theme
│  │  │  └─ index.ts
│  │  └─ config.ts
│  └─ index.md
└─ package.json
```

检测到主题入口文件时，ActView VitePress 会使用自定义主题而不是默认主题。也可以
[扩展默认主题](./extending-default-theme)，在默认主题基础上做定制。

::: tip 主题是 ActView TSX
主题入口和组件都是普通的 `.tsx` 文件，构建由 Vite 和 ActView 编译器完成，不使用
`.vue` 文件或 Vue 应用实例。
:::

## 主题接口 {#theme-interface}

主题是一个对象，默认导出：

```ts
import type { Theme } from '@actview/vitepress'
import Layout from './Layout'

const theme: Theme = {
  // 页面根布局组件
  Layout,
  // 可选的客户端增强逻辑，也可以异步
  enhanceApp({ app, router, siteData }) {
    // ...
  }
}

export default theme
```

`Theme` 的主要字段：

```ts
interface Theme {
  /** 每个页面的根布局组件 */
  Layout?: Component
  /** 增强应用，SSR 阶段也会执行，注意浏览器 API 守卫 */
  enhanceApp?: (ctx: EnhanceAppContext) => Awaitable<void>
  /** 继承另一个主题的配置 */
  extends?: Theme
  /** 挂载到 body 下 .floating-comps 的常驻浮层组件 */
  floatingChildrens?: Component[]
}
```

`EnhanceAppContext` 包含 `app`、`router` 和 `siteData`。当前没有 Vue 的
`app.use` 插件系统，也没有 `defineTheme()`；直接使用 `Theme` 类型约束对象即可。

主题同样需要保证 [SSR 兼容](./ssr-compat)。

## 构建布局 {#building-a-layout}

布局组件需要渲染 `<Content />` 来输出当前 Markdown 内容：

```tsx [.vitepress/theme/Layout.tsx]
import { Content } from '@actview/vitepress'

export default function Layout() {
  return (
    <div class="vp-layout">
      <h1>Custom Layout!</h1>
      <Content />
    </div>
  )
}
```

`useData()` 返回 `page`、`frontmatter` 等 ref，可以在布局里根据页面数据分支。ActView
组件函数要求只有一个末尾 JSX `return`，需要提前返回或多个分支时，用 `defineComponent`
返回 render 函数：

```tsx [.vitepress/theme/Layout.tsx]
import { defineComponent } from 'actview'
import { Content, useData } from '@actview/vitepress'

export default defineComponent(function Layout() {
  const { page, frontmatter } = useData()

  return () => (
    page.value.isNotFound ? (
      <div class="vp-layout">
        <h1>Custom Layout!</h1>
        <p>Custom 404 page!</p>
      </div>
    ) : frontmatter.value.layout === 'home' ? (
      <div class="vp-layout">
        <h1>Custom Layout!</h1>
        <p>Custom home page!</p>
      </div>
    ) : (
      <div class="vp-layout">
        <h1>Custom Layout!</h1>
        <Content />
      </div>
    )
  )
})
```

`page`、`frontmatter` 是 ref，在 JSX 中读取时使用 `.value`。页面可以通过 frontmatter
控制布局：

```md
---
layout: home
---
```

也可以把布局拆成多个组件：

```tsx [.vitepress/theme/Layout.tsx]
import { defineComponent } from 'actview'
import { useData } from '@actview/vitepress'
import NotFound from './NotFound.tsx'
import Home from './Home.tsx'
import Page from './Page.tsx'

export default defineComponent(function Layout() {
  const { page, frontmatter } = useData()
  return () => (
    <div class="vp-layout">
      <h1>Custom Layout!</h1>
      {page.value.isNotFound ? (
        <NotFound />
      ) : frontmatter.value.layout === 'home' ? (
        <Home />
      ) : (
        <Page />
      )}
    </div>
  )
})
```

## 基于默认主题布局组合 {#composing-with-the-default-layout}

默认主题的 `Layout` 是自包含组件，可以通过默认导出的 `Layout` 属性复用整套布局：

```tsx [.vitepress/theme/Layout.tsx]
import { defineComponent } from 'actview'
import { Content, useData } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'

export default defineComponent(function CustomLayout() {
  const { frontmatter } = useData()
  const BaseLayout = DefaultTheme.Layout!

  return () => (
    frontmatter.value.layout === 'custom' ? (
      <div class="vp-layout">
        <h1>Custom Layout!</h1>
        <Content />
      </div>
    ) : (
      <BaseLayout />
    )
  )
})
```

在主题入口中通过 `extends` 继承默认主题，再覆盖 `Layout`：

```ts [.vitepress/theme/index.ts]
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import CustomLayout from './Layout'

const theme: Theme = {
  extends: DefaultTheme,
  Layout: CustomLayout
}

export default theme
```

默认主题的 `Layout` 还支持一组具名 props，可以在不改变整体骨架的情况下插入内容，详见
[扩展默认主题](./extending-default-theme#layout-slots)。

## 分发自定义主题 {#distributing-a-custom-theme}

分发自定义主题最简单的方式是把它作为模板仓库或 npm 包，包入口默认导出主题对象：

```ts
// my-theme/index.ts
export { default } from './theme'
```

如果主题需要扩展站点配置，可以在包的子路径导出配置对象，例如 `my-theme/config`。

## 使用自定义主题 {#consuming-a-custom-theme}

在使用该主题的项目里重新导出：

```ts [.vitepress/theme/index.ts]
import Theme from 'awesome-actview-theme'

export default Theme
```

如果需要在主题基础上追加配置：

```ts [.vitepress/theme/index.ts]
import Theme from 'awesome-actview-theme'

export default {
  ...Theme,
  enhanceApp(ctx) {
    // ...
  }
}
```

还要注意，主题字段的覆盖方式与 Vue 的组件继承不同；需要保留默认主题时，优先使用 `extends`。
