# @actview/components

ActView 内置组件：`Teleport`、`Transition`、`TransitionGroup`、`KeepAlive`、`ErrorBoundary`、`Suspense`、`lazy`。

组件通过 `@actview/render` 的内置组件协议注册，依赖方向只有 `components → render / reactivity`。

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
