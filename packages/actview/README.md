# actview

**ActView 框架统一入口** —— 从 `actview` 一个包拿到全部公开 API。

`actview` 是面向使用者的门面包：re-export `@actview/reactivity`、`@actview/runtime-core`、`@actview/runtime-dom`、`@actview/server-renderer`、`@actview/components` 的公开 API 与类型，`import { createApp, reactive } from 'actview'` 即可开始开发。

## 安装

```bash
pnpm add actview @actview/jsx
pnpm add -D @actview/compiler
```

## 快速开始

```tsx
import { createApp, reactive } from 'actview'

function App() {
  const state = reactive({ count: 0 })
  return (
    <div>
      <span>count: {state.count}</span>
      <button onClick={() => state.count++}>+1</button>
    </div>
  )
}

createApp(App).mount('#app')
```

`createApp` 返回应用实例，支持 `use`、`setContext`、`setConfig`、`config`、`mount`、`unmount`、`onUnmount`。Context 使用 `createContext` / `useContext`，SSR 水合通过挂载选项切换：

```ts
createApp(App).mount('#app', { hydrate: true })
```

根节点属性透传默认开启，白名单为 `class`、`style` 和 `data-v-*`；这些属性仍保留在组件 props 中。可用 `setConfig` 修改全局白名单：

```ts
createApp(App)
  .setConfig({ inheritAttrs: ['class', 'style', 'data-v-*'] })
  .mount('#app')
```

配置 `vite.config.ts`：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({ plugins: [actviewPlugin()] })
```

`tsconfig.json` 设置 `"jsx": "react-jsx"`、`"jsxImportSource": "@actview/jsx"`。

## API 来源

| 来源 | 内容 |
|---|---|
| `@actview/reactivity` | Vue 3.5 响应式内核（`reactive` / `ref` / `computed` / `watch` / `effect` / `proxyRefs` / `customRef` 等）+ ActView 调度（`nextTick` / `watchEffect`） |
| `@actview/runtime-core` | `defineComponent` / 生命周期 / `createContext` / `useContext` / `useProps` 等 |
| `@actview/runtime-dom` | `createApp` / `hydrate` |
| `@actview/server-renderer` | `renderToString` / `renderToStringAsync` |
| `@actview/components` | `Teleport` / `Transition` / `TransitionGroup` / `KeepAlive` / `ErrorBoundary` / `Suspense` / `lazy` |

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT。部分源码移植自 Vue.js（MIT），版权与许可证全文见根目录 `THIRD_PARTY_NOTICES.md`。
