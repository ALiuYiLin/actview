# @actview/vitepress（Node 层移植阶段）

本目录正在把 VitePress 的 Node 层迁移到 ActView 生态。当前完成的是
配置、Markdown 页面管线、`markdownToActview`、Vite 插件、构建/SSR 输出和 Node
相关测试。

包含 `markdownToActview` 页面编译器：把 Markdown 页面核心产出的 HTML、
`<script>` 与作者显式写的 JSX 区域组装成一个 ActView 页面组件。客户端运行时和
默认主题也已使用 ActView 组件实现。

## 已迁移

- `src/node/markdown`：Markdown → HTML、容器、GitHub alerts、Shiki 代码高亮。
- `src/node/markdown/page.ts`：框架无关的页面管线，产出 HTML、页面数据、死链、
  includes 和原始 markdown env。
- `src/node/markdownToActview.ts`：把页面结果转成 ActView 页面模块，导出
  `__pageData` 与默认 `Page` 组件。
- `src/node/markdown/serializeHtmlToJsx.ts`：编译期 HTML → ActView JSX，
  包含完整实体解码、组件识别、未知组件降级与 raw JSX 还原。
- `src/node/markdown/jsx`、`src/node/markdown/placeholders.ts`：作者 JSX 区域
  识别与占位交接层；组件标签、Fragment 和 `:::actview` 会被保存为原文，
  不会成为普通 Markdown token。
- `src/node/markdown/buildActviewPageModule.ts`：提升 script import、拆分页面
  setup 代码、还原 raw JSX 并生成页面模块。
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
  样式使用 `*.scoped.css` 和 `@10coding/jsx-scoped`。ActView 无属性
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
ActView Vite 编译器处理。Markdown 页面支持：

- `<script>` / `<script setup>`：由 `@mdit-vue/plugin-sfc` 提取到
  `env.sfcBlocks`，页面编译器再把 import 提升到模块顶层、把页面私有代码放入
  Page setup。
- Markdown 中的组件：组件标签的 Markdown 边界由 `@mdit-vue/plugin-component`
  和 ActView 区域层共同保证，原始 JSX 通过 `env.jsxStore` 与 nonce 占位符
  还原到页面 render 中。未知大写组件会降级为文本并产生 warning。
- `:::actview`：显式 raw JSX 块，整块不参与 Markdown 行内解析，适合写事件、
  表达式和交互子节点。
- 任务列表（`- [ ]` / `- [x]`）与脚注（`[^1]` / `^[inline]`）：由
  `@mdit/plugin-tasklist`、`@mdit/plugin-footnote` 提供，默认启用。
- 容器扩展：支持 `customContainers` 自定义容器，注册名称也可用于
  `> [!TYPE]` GitHub Alerts；支持 `{no-title}` 隐藏标题（`details` 除外）以及
  `{open}` 等额外属性。

普通小写 HTML 仍走 HTML 序列化器；正文与普通 HTML 中的裸 `{…}` 仍是字面文本，
只有显式组件和 `:::actview` 才会成为可执行 JSX。

docs 站点使用默认主题构建，包含迁移后的完整指南（Markdown、路由、资源、数据加载、
主题、SSR、部署、i18n）和默认主题参考。SSR `render()` 会串行执行，避免多页并发静态
生成时 ActView 客户端的模块级 router/data 单例互相覆盖。默认主题的 Layout 支持具名
props 插槽转发，客户端公开导出 `ClientOnly`。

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
- `markdownToActview` 的静态 Page 组件生成、script import 提升、组件区域、
  `:::actview` 还原、未知组件降级与 HTML→JSX 序列化。
- 默认页面编译器经虚拟 `.tsx`、ActView 编译器与 SSR `renderToString` 生成页面。
- 真实 ActView 默认主题构建：客户端/SSR bundle、主题 HTML 与 `[data-v-*]` CSS。
- 真实 Markdown 组件构建：相对导入组件、`:::actview` 表达式与未知组件降级。
- Markdown 扩展：任务列表、脚注、`customContainers`、GitHub Alert 自定义类型、
  `{no-title}`、`{open}` 与嵌套容器。
- 多页默认主题 SSR：验证并发构建时各页面路由状态隔离且不输出 404 内容。
- ActView 初始化模板及其 JS/TS 变体。
- 构建产物不包含 Vue 静态节点标记或 `.lean.js` 页面。

## 下一条依赖

完整站点构建和原始 E2E 站点测试还需要：

1. 完整站点浏览器 E2E 与交互回归测试。

ActView 框架包代码未在本阶段修改。
