---
env: dev
description: ActView Lucide 开发文档：文档站命令、目录结构、图标快照生成与开发约定。
---

# ActView Lucide 开发文档

本目录面向 `@actview/lucide` 与文档站维护者。所有页面在 frontmatter 中标记 `env: dev`，只在开发环境可见；生产构建会自动排除这些页面，顶部导航也只在开发环境显示“开发”入口。

## 文档导航

- [已知限制与后续事项](./limitations)：SVG 标签等实现限制
- [可访问性](/guide/accessibility)：面向用户的 `aria-hidden`、标签与 children 用法
- [服务端渲染](/guide/ssr)：面向用户的 Provider 与请求隔离说明

## 文档站开发

在仓库根目录执行：

```bash
pnpm install
pnpm lucide:docs:dev
```

构建、预览和类型检查：

```bash
pnpm lucide:docs:build
pnpm lucide:docs:preview
pnpm --filter @actview/lucide docs:typecheck
```

这些脚本会先构建 `vitepress-actview` 的 Node 层，再进入 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

## 目录结构

```text
docs/
├─ .vitepress/          导航、侧边栏、示例组件注册与 demo 插件
├─ data/                图标名称、标签与分类数据（生成文件）
├─ guide/               安装、Provider、可访问性、SSR
├─ development/         仅供开发环境查看的限制与开发说明
├─ api/                 API 参考
├─ icons/               图标浏览器页面
├─ examples/            图标实验室页面与 :::demo 引用的 TSX
└─ index.md             首页
```

## 生成图标快照

`src/icons` 与 `src/aliases` 中的图标模块是 Lucide 生成结果的快照，并作为源码提交到本仓库；日常构建只编译这些文件，不重新生成图标。

- 图标快照约 2,030 个模块，包含 Lucide 图标定义与别名表。
- 不要手工编辑 `src/icons/*`、`src/aliases/aliases.ts`、`prefixed.ts`、`suffixed.ts`。
- 更新图标集时，应从 Lucide 上游重新生成并整体替换快照；相关基线记录在该包的 README 中。
- 文档站的图标名称、标签与分类数据由 `scripts/generate-docs-metadata.mjs` 从同一 Lucide 基线生成。

## 文档内容约定

- 文档中的图标优先从 `@actview/lucide` 根入口命名导入；深导入作为显式按模块加载的补充。
- 示例组件使用当前 ActView 编译器接受的函数组件写法，可交互示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件。
- 事件 props 使用 camelCase（如 `onChange`、`onClick`）。
- 组件样式使用同目录的 `*.scoped.css` 与 `@10coding/jsx-scoped`，不要在 JSX 或 Markdown 中写内联样式。
- 文档站依赖 `@actview/lucide` 的公开导出，根依赖由仓库主 `package.json` 提供。
- 新增开发文档时，在 frontmatter 写入 `env: dev`，并在 `.vitepress/config.ts` 的开发侧边栏中登记。
