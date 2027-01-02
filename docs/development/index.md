---
env: dev
description: ActView 开发文档入口：架构、原理、当前限制、移植规划与文档站开发说明。
---

# ActView 开发文档

本目录面向 ActView 框架和文档站维护者。所有页面的 frontmatter 都带有 `env: dev`，只在文档站开发环境中可见；生产构建会自动排除这些页面，顶部导航也只会在开发环境显示“开发”入口。

## 文档导航

- [架构与包结构](./architecture)：编译、运行时、SSR 与仓库包职责
- [渲染机制](./rendering-mechanism)：VNode、setup/render、patch/diff 与卸载
- [响应式原理](./reactivity-in-depth)：依赖追踪、computed、watch 与调度
- [编译器与构建](./compiler)：组件转换、JSX 转换与 Vite 插件
- [渲染函数与 JSX](./render-function)：VNode 结构、children 与底层渲染 API
- [已知限制与后续方向](./limitations)：当前实现边界和待处理事项
- [Reka UI 移植方案](./plans/reka-ui-port)：生态组件的移植范围与阶段规划

## 文档站开发

在仓库根目录执行：

```bash
pnpm install
pnpm docs:dev
```

构建和预览：

```bash
pnpm docs:build
pnpm docs:preview
```

文档站使用仓库内的 `vitepress-actview`，实时示例通过 `@actview/vitepress-plugin-demo` 运行。详细目录结构、内容约定和插件说明见 [docs/README.md](https://github.com/actview/actview/blob/dev/docs/README.md)。

## 添加开发文档

1. 在 `docs/development/` 下新增 `.md` 文件，并在 frontmatter 中写入 `env: dev`。
2. 在 `docs/.vitepress/config.ts` 的 `sidebarDevelopment()` 中加入导航项。
3. 运行 `pnpm docs:build`，确认生产产物不包含该页面，顶部导航不出现“开发”入口。
