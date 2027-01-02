# @actview/lucide 文档

本目录是 `@actview/lucide` 的独立文档站，使用仓库内的 **`vitepress-actview`** 与 **`vitepress-actview`** CLI 构建，并使用 `@actview/vitepress-plugin-demo` 运行实时图标示例。

## 本地开发

在仓库根目录执行：

```bash
pnpm lucide:docs:dev
pnpm lucide:docs:build
pnpm lucide:docs:preview
```

也可以直接通过 workspace 过滤：

```bash
pnpm --filter @actview/lucide docs:dev
pnpm --filter @actview/lucide docs:build
pnpm --filter @actview/lucide docs:preview
pnpm --filter @actview/lucide docs:typecheck
```

这些脚本会先构建 `vitepress-actview` 的 Node 层，再进入 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

## 目录结构

```text
docs/
├─ .vitepress/
│  ├─ config.ts             导航、侧边栏与 demo 插件
│  ├─ theme/index.ts        默认主题 + 示例组件注册
│  └─ components/           文档站自定义组件（图标浏览器）
├─ data/                    图标名称、标签与分类数据（生成文件）
├─ guide/                   安装、Provider、可访问性、SSR
├─ development/             仅开发环境可见：限制与开发说明
├─ api/                     API 参考
├─ icons/                   图标浏览器页面
├─ examples/                图标实验室页面
│  └─ demo/                 :::demo 引用的 TSX 组件
├─ public/                  静态资源
├─ env.d.ts                 Vite 客户端类型
├─ tsconfig.json            文档站 TypeScript 配置
└─ index.md                 首页
```

## 内容约定

- 文档描述当前仓库 HEAD 的实现，图标快照与 `@actview/lucide` 源码。
- 文档中的图标优先像 `lucide-react` 一样从 `@actview/lucide` 根入口命名导入；深导入作为显式按模块加载的补充。
- 示例组件使用当前 ActView 编译器接受的函数组件写法。
- 事件 props 使用 camelCase（如 `onChange`、`onClick`）。
- 可交互示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件。
- 组件样式使用同目录的 `*.scoped.css` 与 `@10coding/jsx-scoped`，不要在 JSX 或 Markdown 中写内联样式。
- 文档站依赖 `@actview/lucide` 的公开导出，根依赖由仓库主 `package.json` 提供。

## 开发文档

`development/` 下的页面在 frontmatter 中标记 `env: dev`，只在开发环境显示在顶部导航与侧边栏中，生产构建会自动排除。开发文档记录 SVG 标签等实现限制和图标快照生成说明；面向用户的 `guide/`、`api/`、`icons/` 与 `examples/` 只保留使用方式与 API。新增开发文档时，在 `.vitepress/config.ts` 的开发侧边栏中登记。

## 图标浏览器数据

`data/icon-metadata.ts` 是从 Lucide 上游 `icons/*.json` 与 `categories/*.json` 生成的快照，图标名称以本包 `src/icons/index.ts` 的导出为准，确保与图标快照使用同一基线。不要手工编辑该文件。

更新图标快照后，在 `ecosystem/lucide` 目录执行：

```bash
node scripts/generate-docs-metadata.mjs <path-to-lucide-repository>
```

脚本会校验图标导出与 Lucide 元数据一一对应，并写出名称、标签、分类及中文分类标签。
