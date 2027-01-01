# ActView 官方文档

ActView 框架的官方文档站点。站点使用仓库内的 **`@actview/vitepress`** 构建，并使用 `@actview/vitepress-plugins` 中的实时示例、Mermaid 与 Markmap 插件。

## 本地开发

在仓库根目录执行：

```bash
pnpm install
pnpm docs:dev
```

`docs:dev` 会先构建 `@actview/vitepress` 的 Node 层，再启动开发服务器。生成静态站点和预览产物：

```bash
pnpm docs:build
pnpm docs:preview
```

也可以直接运行 docs workspace 的脚本：

```bash
pnpm --filter actview-docs dev
pnpm --filter actview-docs build
```

## 目录结构

```text
docs/
├─ .vitepress/
│  ├─ config.ts             站点导航、侧边栏、Markdown 插件
│  └─ theme/index.ts        默认主题 + 示例组件注册
├─ guide/                   指南
│  ├─ essentials/           响应式、条件、列表、事件、表单、样式、生命周期
│  ├─ components/           组件、Props、children、Context、属性透传、异步
│  ├─ built-ins/            Teleport、Transition、KeepAlive、ErrorBoundary、Suspense
│  ├─ scaling-up/           路由、状态管理、SSR、测试
│  └─ in-depth/             渲染机制、响应式原理、渲染函数、编译器
├─ api/                     API 参考
├─ examples/                实时示例页面
│  └─ demo/                 :::demo 引用的 TSX 组件
├─ public/                  静态资源
└─ index.md                 首页
```

## 内容约定

- 文档描述当前仓库 HEAD 的实现；不以旧版 API 为准。
- 自动组件示例使用当前编译器接受的 `function` 声明和直接 JSX `return`。
- 事件 props 使用 camelCase 命名（如 `onClick`、`onChange`）。
- 路由与 Store 由仓库内 `ecosystem/router`（`@actview/router`）与 `ecosystem/store`（`@actview/store`）提供；Lucide 图标包位于 `ecosystem/lucide`（`@actview/lucide`），拥有独立的 [docs](../ecosystem/lucide/docs) 文档站。DevTools 与独立测试工具包当前不存在。
- 代码块直接展示当前公共 API；可运行示例使用 `:::demo` 引用 `examples/demo` 中的 TSX。

## 插件使用

| 插件 | 用途 | 位置 |
| --- | --- | --- |
| `@actview/vitepress-plugin-demo` | `:::demo` 实时示例、源码折叠与复制 | 示例页 |
| `@actview/vitepress-plugin-mermaid` | `:::mermaid` 架构与流程图 | 架构说明页 |
| `@actview/vitepress-plugin-markmap` | `:::markmap` 学习路径思维导图 | 介绍页 |

依赖与样式在 `.vitepress/config.ts`、`.vitepress/theme/index.ts` 中统一注册。
