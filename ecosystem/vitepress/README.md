# @actview/vitepress（Node 层移植阶段）

本目录正在把 VitePress 的 Node 层迁移到 ActView 生态。当前完成的是
配置、Markdown 页面管线、`markdownToActview`、Vite 插件、构建/SSR 输出和 Node
相关测试。

包含 `markdownToActview` 页面编译器：把 Markdown 页面核心产出的 HTML
与页面数据转换成一个只渲染静态内容的 ActView `Page` 组件。客户端运行时和默认
主题也已使用 ActView 组件实现。

## 已迁移

- `src/node/markdown`：Markdown → HTML、容器、GitHub alerts、Shiki 代码高亮。
- `src/node/markdown/page.ts`：框架无关的页面管线，产出 HTML、页面数据、死链、
  includes 和原始 markdown env。
- `src/node/markdownToActview.ts`：把 HTML 转成 ActView JSX 页面，导出
  `__pageData` 与默认 `Page` 组件。
- `src/node/markdown/serializeHtmlToJsx.ts`：编译期 HTML → ActView JSX。
- `src/node/config.ts`、`siteConfig.ts`：通用 VitePress 配置；Vue 插件配置替换为
  ActView 编译器配置，旧的 `vue` 字段会明确报错。
- `src/node/plugin.ts`：移除 `@vitejs/plugin-vue`，改为使用页面编译器，并使用
  ActView 的 Vite 编译器处理 TS/TSX。
- `src/node/build`、`bundle.ts`、`render.ts`：ActView 应用构建编排、SSR HTML 输出；
  移除 Vue runtime link、Vue 静态 VNode 优化和 `.lean.js` 页面假设。
- `src/node/init`：生成 ActView TSX 自定义主题，不再生成 Vue SFC 或要求安装 Vue。
- `src/node/plugins`、`contentLoader`、`serve`、`cli`：移除 VueUse alias 和旧页面
  缓存引用。
- `src/client/app`、`src/client/theme-default`：ActView 客户端与默认主题；主题
  样式使用 `*.scoped.css` 和 `@10coding/vite-plugin-jsx-scoped`。ActView 无属性
  透传，主题组件接收父组件注入的 `scopedId`，并通过显式 spread 把它绑定到
  自身根元素的 `data-v-*` 属性上；跨组件深入选择器使用 `:deep()`。

## 页面编译链路

`src/node/pageCompiler.ts` 定义 Node 与页面编译器的接口：

```text
MarkdownPageResult（HTML、pageData、deadLinks、includes、env）
  → PageCompiler(page, { id, siteConfig, ssr })
  → { code, map? }
```

默认编译器是 Node→HTML→ActView 组件：

```text
Markdown → HTML + pageData/env → ActView Page TSX
  → 虚拟 .tsx 模块 → @actview/compiler/vite
  → 客户端/SSR bundle → ActView renderToString
```

`.md` 模块作为入口 Facade，生成的页面源码由以 `.tsx` 结尾的虚拟模块承载，并由
ActView Vite 编译器处理。Markdown 内暂不支持动态组件、`<script setup>`、Vue SFC；
Markdown 渲染器也不再安装 `@mdit-vue/plugin-sfc` 和 `plugin-component`。

## 验证

```bash
pnpm --filter @actview/vitepress test:node
pnpm --filter @actview/vitepress typecheck:node
pnpm --filter @actview/vitepress build:node
```

测试覆盖：

- 上游 Markdown 插件、PostCSS、moduleGraph、config 回归用例。
- 页面 HTML、pageData、includes、动态参数、transformPageData、缓存。
- Vite 插件虚拟模块、includes watch、死链、页面数据 HMR 事件。
- `markdownToActview` 的静态 Page 组件生成与 HTML→JSX 序列化。
- 默认页面编译器经虚拟 `.tsx`、ActView 编译器与 SSR `renderToString` 生成页面。
- 真实 ActView 默认主题构建：客户端/SSR bundle、主题 HTML 与 `[data-v-*]` CSS。
- ActView 初始化模板及其 JS/TS 变体。
- 构建产物不包含 Vue 静态节点标记或 `.lean.js` 页面。

## 下一条依赖

完整站点构建和原始 E2E 站点测试还需要：

1. Markdown 内动态组件/script 能力（当前明确不处理）。
2. 完整站点浏览器 E2E 与交互回归测试。

ActView 框架包代码未在本阶段修改。
