# @actview/vitepress（Node 层移植阶段）

本目录正在把 VitePress 的 Node 层迁移到 ActView 生态。当前完成的是
配置、Markdown 页面管线、Vite 插件、构建/SSR 输出和 Node 相关测试。

**不包含 `markdownToActView` 页面编译器。** Node 通过 `PageCompiler` 接口调用页面
编译器；未提供适配器时，Markdown 页面 transform 会明确失败。客户端运行时和完整
默认主题的 ActView 移植也不在本阶段。

## 已迁移

- `src/node/markdown`：Markdown → HTML、容器、GitHub alerts、Shiki 代码高亮。
- `src/node/markdown/page.ts`：框架无关的页面管线，产出 HTML、页面数据、死链、
  includes 和原始 markdown env。
- `src/node/config.ts`、`siteConfig.ts`：通用 VitePress 配置；Vue 插件配置替换为
  ActView 编译器配置，旧的 `vue` 字段会明确报错。
- `src/node/plugin.ts`：移除 `@vitejs/plugin-vue`，改为注入页面编译器，并使用
  ActView 的 Vite 编译器处理 TS/TSX。
- `src/node/build`、`bundle.ts`、`render.ts`：ActView 应用构建编排、SSR HTML 输出；
  移除 Vue runtime link、Vue 静态 VNode 优化和 `.lean.js` 页面假设。
- `src/node/init`：生成 ActView TSX 自定义主题，不再生成 Vue SFC 或要求安装 Vue。
- `src/node/plugins`、`contentLoader`、`serve`、`cli`：移除 VueUse alias 和旧页面
  缓存引用。

## 页面编译器边界

`src/node/pageCompiler.ts` 定义 Node 与页面编译器的接口：

```text
MarkdownPageResult（HTML、pageData、deadLinks、includes、env）
  → PageCompiler(page, { id, siteConfig, ssr })
  → { code, map? }
```

Node 测试使用注入的页面编译器和最小 SSR 应用入口验证构建链路。它们不是正式的
`markdownToActView`，只用于测试 Node 编排逻辑。

## 验证

```bash
pnpm --filter @actview/vitepress test:node
pnpm --filter @actview/vitepress typecheck:node
pnpm --filter @actview/vitepress build:node
```

测试覆盖：

- 上游 Markdown 插件、PostCSS、moduleGraph、config 回归用例。
- 页面 HTML、pageData、includes、动态参数、transformPageData、缓存。
- Vite 插件页面编译器注入、includes watch、死链、页面数据 HMR 事件。
- SSR HTML、head/transform hooks、404 空容器、teleport 内容。
- 测试夹具下的完整 `build()`：客户端/SSR bundle、HTML、hash map、404。
- ActView 初始化模板及其 JS/TS 变体。
- 构建产物不包含 Vue 静态节点标记或 `.lean.js` 页面。

## 下一条依赖

完整站点构建和原始 E2E 站点测试还需要：

1. `markdownToActView` 页面编译器接入 `PageCompiler`。
2. ActView 客户端运行时和默认主题。
3. 依赖上述两项的完整浏览器 E2E 测试。

ActView 框架包代码未在本阶段修改。
