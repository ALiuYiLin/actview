# @actview/lucide 文档

本目录是 `@actview/lucide` 的独立文档站，使用仓库内的 **`@actview/vitepress`** 与 **`vitepress-actview`** CLI 构建，并使用 `@actview/vitepress-plugin-demo` 运行实时图标示例。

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

这些脚本会先构建 `@actview/vitepress` 的 Node 层，再进入 `docs` 目录执行 `vitepress-actview dev|build|preview .`。

## 目录结构

```text
docs/
├─ .vitepress/
│  ├─ config.ts             导航、侧边栏与 demo 插件
│  └─ theme/index.ts        默认主题 + 示例组件注册
├─ guide/                   安装、Provider、可访问性、SSR
├─ api/                     API 参考
├─ examples/                图标实验室页面
│  └─ demo/                 :::demo 引用的 TSX 组件
├─ public/                  静态资源
├─ env.d.ts                 Vite 客户端类型
├─ tsconfig.json            文档站 TypeScript 配置
└─ index.md                 首页
```

## 内容约定

- 文档描述当前仓库 HEAD 的实现，图标快照与 `@actview/lucide` 源码。
- 示例组件使用当前 ActView 编译器接受的函数组件写法。
- 事件 props 使用 camelCase（如 `onChange`、`onClick`）。
- 可交互示例通过 `:::demo` 引用 `examples/demo` 中的 TSX 文件。
- 文档站依赖 `@actview/lucide` 的公开导出，根依赖由仓库主 `package.json` 提供。
