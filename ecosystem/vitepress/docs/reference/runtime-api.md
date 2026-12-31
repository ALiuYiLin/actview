---
description: ActView VitePress 提供的客户端运行时 API，包括 useData、useRoute、withBase、Content、ClientOnly 和 Teleport。
---

# 运行时 API {#runtime-api}

运行时 API 统一从 `@actview/vitepress` 导入，可用于自定义主题组件，也可以在 Markdown
页面的 `<script>` 中使用。

## `useData` {#usedata}

返回当前页面和站点的响应式数据。返回对象中的字段是 ActView 的 `Ref`，在 JSX 中使用时读取
`.value`：

```ts
interface VitePressData<T = any> {
  site: Ref<SiteData<T>>
  theme: Ref<T>
  page: Ref<PageData>
  frontmatter: Ref<PageData['frontmatter']>
  params: Ref<PageData['params']>
  title: Ref<string>
  description: Ref<string>
  lang: Ref<string>
  dir: Ref<string>
  localeIndex: Ref<string>
  isDark: Ref<boolean>
  setAppearance: (value: 'dark' | 'light' | 'auto') => void
  hash: Ref<string>
}
```

主题组件中的用法：

```tsx
import { useData } from '@actview/vitepress'

export function SomeWidget() {
  const { theme } = useData()
  return <span>{theme.value.footer?.copyright}</span>
}
```

Markdown 页面中的用法：

```md
<script setup>
import { useData } from '@actview/vitepress'

const { page, params, frontmatter } = useData()
</script>

当前标题：<>{page.value.title}</>
```

## `useRoute` {#useroute}

返回当前路由对象。路由对象是响应式的，读取其属性时使用普通属性访问：

```ts
interface Route {
  path: string
  hash: string
  query: string
  data: PageData
  component: Component | null
}
```

## `useRouter` {#userouter}

返回路由实例，用于编程式导航：

```ts
interface Router {
  route: Route
  go: (to: string) => Promise<void>
  onBeforeRouteChange?: (to: string) => Awaitable<void | boolean>
  onBeforePageLoad?: (to: string) => Awaitable<void | boolean>
  onAfterPageLoad?: (to: string) => Awaitable<void>
  onAfterRouteChange?: (to: string) => Awaitable<void>
}
```

## `withBase` {#withbase}

把站点 `base` 追加到以 `/` 开头的路径上：

```ts
withBase('/logo.svg')
```

外链和相对路径原样返回。另见[资源处理](../guide/asset-handling#base-url)。

## `inBrowser` {#inbrowser}

一个布尔值，表示当前代码是否运行在浏览器中，常用于 SSR 安全判断：

```ts
if (inBrowser) {
  // 只在浏览器执行
}
```

## `<Content />` {#content}

渲染当前页面的 Markdown 内容，适合在自定义主题布局中使用：

```tsx
import { Content } from '@actview/vitepress'

export default function Layout() {
  return (
    <div class="custom-layout">
      <h1>Custom Layout</h1>
      <Content />
    </div>
  )
}
```

## `<ClientOnly />` {#clientonly}

只在客户端挂载后渲染其 `children`，用于依赖浏览器 API 的组件：

```tsx
import { ClientOnly } from '@actview/vitepress'

export function Demo() {
  return (
    <ClientOnly>
      <BrowserOnlyWidget />
    </ClientOnly>
  )
}
```

在 Markdown 中使用时，需要把 `ClientOnly` 作为组件导入页面脚本：

```md
<script setup>
import { ClientOnly } from '@actview/vitepress'
</script>

<ClientOnly>
  <BrowserOnlyWidget />
</ClientOnly>
```

## `defineClientComponent` {#defineclientcomponent}

异步加载并包装客户端组件。当前参数只支持 `loader` 和加载完成后的回调，不支持透传
`args`：

```ts
import { defineClientComponent } from '@actview/vitepress'

const ClientComp = defineClientComponent(() => import('./ClientComp.tsx'))
```

## `onContentUpdated` {#oncontentupdated}

注册内容更新后的回调，适合主题中的客户端逻辑：

```ts
import { onContentUpdated } from '@actview/vitepress'

onContentUpdated(() => {
  // 页面内容更新后执行
})
```

## `<Teleport>` {#teleport}

`@actview/vitepress` 重新导出 ActView 的 `Teleport`，用于把内容渲染到指定 DOM 位置：

```tsx
import { Teleport } from '@actview/vitepress'

<Teleport to="#modal">
  <div class="modal">...</div>
</Teleport>
```

SSR 注意事项见 [SSR 兼容性](../guide/ssr-compat)。
