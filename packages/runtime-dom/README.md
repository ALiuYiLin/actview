# @actview/runtime-dom

ActView 的 DOM 平台运行时：

- DOM renderer（patch / diff / 事件 / 属性 / 样式 / 受控表单）
- `createApp`、`hydrate`
- Transition 的 DOM 动画桥接（`registerTransitionLeave`）
- ref 语义：元素 ref → DOM 元素，组件 ref → 组件实例（Vue 语义；ref 不进入 props）

公共入口会 re-export `@actview/runtime-core`，使用方式对齐 Vue 的 `@vue/runtime-dom`。
底层 renderer / hydrate / transition 能力通过 `@actview/runtime-dom/internal` 提供（不保证稳定）。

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
