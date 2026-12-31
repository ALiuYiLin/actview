# @actview/server-renderer

ActView 的服务端渲染器：`renderToString` / `renderToStringAsync`。

这是纯 VNode → HTML 字符串的序列化实现，不依赖 DOM；属性与样式规范化来自 `@actview/shared`（与客户端共享），以保证 SSR 与客户端输出规则一致。
组件 setup/render 复用 `@actview/runtime-core` 的共享执行逻辑，VNode 分派使用共享的 `resolveVNodeKind`；本包只保留序列化与异步预取控制流。

## 依赖

- `@actview/runtime-core`
- `@actview/shared`

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
