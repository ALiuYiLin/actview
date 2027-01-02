# @actview/shadcn 文档

本目录是 `@actview/shadcn` 的用户文档站，使用 `vitepress-actview` 和实时 JSX 示例。组件外观来自 `@actview/shadcn-theme` 的构建产物，示例布局使用 `*.scoped.css`，避免污染其他文档页面。

在仓库根目录执行：

```bash
pnpm shadcn:docs:dev
pnpm shadcn:docs:build
pnpm shadcn:docs:preview
```

37 个组件均包含实时示例与 API 说明。组件源码位于 `../components`。开发专用的能力限制与后续事项位于 `development/limitations.md`，通过 `env: dev` 仅在开发环境展示；`development/index.md` 记录文档站命令与开发约定。生产构建会自动排除 `env: dev` 页面，顶部导航也只在开发环境显示“开发”入口。
