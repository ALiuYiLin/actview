# @actview/shadcn 文档

本目录是 shadcn 最小验证包的独立文档站，使用 `@actview/vitepress` 和实时 JSX 示例。组件外观来自 `@actview/shadcn-theme` 的构建产物，示例布局使用 `*.scoped.css`，避免污染其他文档页面。

在仓库根目录执行：

```bash
pnpm shadcn:docs:dev
pnpm shadcn:docs:build
pnpm shadcn:docs:preview
```

首版 37 个组件均包含实时示例与 API 说明。组件源码位于 `../components`，尚未支持的能力记录在 `guide/limitations.md`。
