# @actview/components

ActView 内置组件：`Teleport`、`Transition`、`TransitionGroup`、`KeepAlive`、`ErrorBoundary`、`Suspense`、`lazy`。

组件通过 `@actview/runtime-core` 的内置组件协议注册；DOM 相关注入（如 hydrate / patchChildren / Transition 动画桥接）来自 `@actview/runtime-dom`。依赖方向为 `components → runtime-core / runtime-dom / reactivity`。

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
