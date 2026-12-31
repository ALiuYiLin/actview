---
outline: deep
description: 确保 ActView VitePress 主题组件和自定义代码兼容服务端渲染 (SSR)。
---

# SSR 兼容性 {#ssr-compatibility}

ActView VitePress 在生产构建期间于 Node.js 中使用 `renderToString` 预渲染整个应用。
主题组件、页面 `<script>` 中的组件和任何自定义代码都要考虑 **SSR 兼容性**：
服务端没有 `window`、`document`、`navigator` 等浏览器 API。

原则很简单：

- 组件渲染体内只做纯计算和读取响应式数据。
- 浏览器 API 放到 `onMounted`、`onUpdated` 等只会在客户端执行的生命周期中。
- 无法在服务端安全导入的模块，延迟到客户端再动态 `import()`。
- 在 Markdown 页面中使用 `useData()` 等运行时 API 时，读取结果同样需要考虑 SSR。

::: tip 顶层副作用要谨慎
模块顶层或组件 render 中的 `window` / `document` / `navigator` 访问会在服务端抛错并导致
构建失败。浏览器专属逻辑请放进 `onMounted` 或 `ClientOnly`。
:::

## 浏览器生命周期 {#browser-lifecycle}

从 `actview` 导入 `onMounted`：

```tsx
import { onMounted, ref } from 'actview'
import { inBrowser } from '@actview/vitepress'

export function MyWidget() {
  const width = ref(0)

  onMounted(() => {
    if (inBrowser) {
      width.value = window.innerWidth
    }
  })

  return <span>{width.value}</span>
}
```

`inBrowser` 也可以在模块顶层用于条件逻辑，但不要用它在模块顶层直接访问 DOM。

## `<ClientOnly>` {#clientonly}

如果组件或第三方库只能在浏览器运行，可以用 `ClientOnly` 把子树延迟到客户端挂载后渲染：

```md
<script setup>
import { ClientOnly } from '@actview/vitepress'
import BrowserOnlyWidget from './components/BrowserOnlyWidget.tsx'
</script>

<ClientOnly>
  <BrowserOnlyWidget />
</ClientOnly>
```

`ClientOnly` 也可以通过 `defineComponent` 在主题组件中包裹子树：

```tsx
import { defineComponent } from 'actview'
import { ClientOnly } from '@actview/vitepress'

export const Demo = defineComponent(function Demo() {
  return () => (
    <ClientOnly>
      <BrowserOnlyWidget />
    </ClientOnly>
  )
})
```

`ClientOnly` 只控制渲染时机，不会让导入的模块本身跳过服务端执行。若第三方库在**模块导入时**
就访问浏览器 API，请看下一节。

## 在导入时访问浏览器 API 的库 {#libraries-that-access-browser-api-on-import}

### 在 `onMounted` 中动态导入 {#importing-in-effect}

```md
<script setup>
import { onMounted, ref } from 'actview'

export function WindowLibDemo() {
  const ready = ref(false)

  onMounted(async () => {
    const module = await import('./lib-that-access-window-on-import')
    ready.value = true
    // 在这里使用 module
  })

  return <p>{ready.value ? '已加载' : '加载中'}</p>
}
</script>

<WindowLibDemo />
```

### 条件导入 {#conditional-import}

也可以使用 `import.meta.env.SSR`（Vite 环境变量）在客户端才导入依赖：

```js
if (!import.meta.env.SSR) {
  import('./lib-that-access-window-on-import').then((module) => {
    // 仅浏览器执行
  })
}
```

`Theme.enhanceApp` 可以是异步的，因此也可以在主题入口里做客户端的按需导入：

```ts [.vitepress/theme/index.ts]
import type { Theme } from '@actview/vitepress'

const theme: Theme = {
  async enhanceApp({ router }) {
    if (!import.meta.env.SSR) {
      const module = await import('lib-that-access-window-on-import')
      // 启动浏览器端逻辑
    }
  }
}

export default theme
```

当前没有 Vue 的插件（plugin / `app.use`）概念；对应注册行为通过 `enhanceApp` 或主题组件的
生命周期完成。

### 懒加载客户端组件 {#lazy-client-components}

可以使用 `defineClientComponent` 包装异步组件：

```md
<script setup>
import { defineClientComponent } from '@actview/vitepress'
import { ClientOnly } from '@actview/vitepress'

const ClientComp = defineClientComponent(() => import('./ClientComp.tsx'))
</script>

<ClientOnly>
  <ClientComp />
</ClientOnly>
```

当前 `defineClientComponent` 的 `args` 参数不会透传给组件；需要传 props 时直接使用 ActView
组件并通过 JSX 传参。

更多浏览器独有 API 与组件相关内容见[运行时 API](../reference/runtime-api)。
