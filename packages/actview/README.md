# actview

**ActView 框架统一入口** —— 从 `actview` 一个包拿到全部公开 API。

`actview` 是面向使用者的门面包：re-export `@actview/reactivity`、`@actview/render`、`@actview/components` 的公开 API 与类型，`import { createApp, reactive } from 'actview'` 即可开始开发。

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
| `@actview/reactivity` | `reactive` / `ref` / `computed` / `watch` / `effectScope` / `nextTick` 等 |
| `@actview/render` | `createApp` / `defineComponent` / 生命周期 / `provide` / `createContext` / `renderToString` / `hydrate` 等 |
| `@actview/components` | `Teleport` / `Transition` / `TransitionGroup` / `KeepAlive` / `ErrorBoundary` / `Suspense` / `lazy` |

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
