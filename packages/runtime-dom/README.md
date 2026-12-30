# @actview/runtime-dom

ActView 的 DOM 平台运行时：

- DOM renderer（patch / diff / 事件 / 属性 / 样式 / 受控表单）
- `createApp`、`hydrate`
- `useRootElement`
- Transition 的 DOM 动画桥接（`registerTransitionLeave`）

入口会 re-export `@actview/runtime-core`，使用方式对齐 Vue 的 `@vue/runtime-dom`。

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
