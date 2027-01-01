# @actview/server-renderer

ActView 的服务端渲染器：`renderToString` / `renderToStringAsync`。

这是纯 VNode → HTML 字符串的序列化实现，不依赖 DOM；属性与样式规范化来自 `@actview/shared`（与客户端共享），以保证 SSR 与客户端输出规则一致。
组件 setup/render 复用 `@actview/runtime-core` 的共享执行逻辑，VNode 分派使用共享的 `resolveVNodeKind`；本包只保留序列化与异步预取控制流。

同一 DOM 父级下的相邻文本节点之间会输出 `<!-- -->` 内部注释分隔符，保留浏览器解析 HTML 时的文本节点边界；hydration 会识别并移除这些分隔符。文本节点与元素节点相邻时不插入分隔符，raw text / RCDATA 元素内部也不会插入。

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
