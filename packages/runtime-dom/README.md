# @actview/runtime-dom

ActView 的 DOM 平台运行时：

- DOM renderer（patch / diff / 事件 / 属性 / 样式 / 受控表单）
- `createApp` 应用实例（`mount` / `unmount` / `use` / `setContext` / `setConfig` / `config` / `onUnmount`）、低层 `hydrate`
- Transition 的 DOM 动画桥接（`registerTransitionLeave`）
- ref 语义：元素 ref → DOM 元素，组件 ref → 组件实例（Vue 语义；ref 不进入 props）

包入口会 re-export `@actview/runtime-core`，使用方式对齐 Vue 的 `@vue/runtime-dom`。
底层 renderer / hydrate / transition 能力由本包根入口导出，供兄弟运行时包使用（不保证稳定，且不由 `actview` 公共聚合入口导出）。
`hydrate` 现在是共享 `mountVNode` 的 hydrate 模式：游标、mismatch、skipControlled 属于 runtime-dom 的宿主策略，组件挂载与 VNode 分派与普通挂载共用。

```ts
const ThemeContext = createContext(defaultTheme)
const app = createApp(App)
app.use(plugin, options)
app.setContext(ThemeContext, theme)
app.setConfig({ inheritAttrs: ['class', 'style', 'data-v-*'] })
app.mount('#app')
app.unmount()

// SSR 水合：同一挂载入口，通过选项切换模式
const ssrApp = createApp(App)
ssrApp.mount('#app', { hydrate: true })
```

## 依赖

- `@actview/runtime-core`
- `@actview/reactivity`
- `@actview/shared`（HTML 属性/样式规范化，与 `@actview/server-renderer` 共享）

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
