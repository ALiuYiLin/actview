---
env: dev
description: ActView shadcn 开发文档：文档站命令、目录结构与开发约定。
---

# ActView shadcn 开发文档

本目录面向 `@actview/shadcn` 与文档站维护者，记录尚未实现的能力、实现限制与后续事项。这里的页面只在文档站开发环境可见：frontmatter 带有 `env: dev` 的页面会被自动排除在生产构建之外，顶部导航也只在开发环境显示“开发”入口。

## 文档导航

- [能力限制与后续事项](./limitations)：组件能力缺口、与 shadcn-vue 的差异及后续方向
- [使用组件](/guide/usage)：面向用户的组件引入、组合与定制方式
- [主题与样式](/guide/themes)：面向用户的 style、token 与 preset 配置

## 文档站开发

在仓库根目录执行：

```bash
pnpm install
pnpm shadcn:docs:dev
```

构建、预览和类型检查：

```bash
pnpm shadcn:docs:build
pnpm shadcn:docs:preview
pnpm --filter @actview/shadcn-docs docs:typecheck
```

文档站脚本会先构建 `@actview/shadcn-theme` 与 `vitepress-actview`，再构建或启动当前站点。

## 目录结构

```text
docs/
├─ .vitepress/          导航、侧边栏、预设面板与 demo 插件
├─ guide/               快速开始、使用组件、主题与样式
├─ components/          37 个组件的实时示例与 API
├─ development/         仅供开发环境查看的限制与开发说明
└─ index.md             首页
```

组件源码位于 `../../components`，主题源码位于 `../../theme`，CLI 位于 `../../cli`。文档中的示例布局使用 `*.scoped.css`，组件外观来自 `@actview/shadcn-theme` 的构建产物。

## 开发约定

- 新增开发文档时，在 frontmatter 写入 `env: dev`，并在 `.vitepress/config.ts` 的开发侧边栏中登记。
- 面向用户的内容只保留使用方式、示例与 API；实现限制、后续计划与架构说明放入 `development/`。
- 文档中的 CLI 命令统一使用 `npx @actview/shadcn-cli`，不要用 bin 名 `shadcn-actview` 直接调用。
- 修改文档后运行 `pnpm shadcn:docs:build`，确认生产产物不包含开发页面和“开发”入口。
