---
title: 快速开始
---

# 快速开始

ActView VitePress 使用 Markdown 编写内容，页面编译为 ActView 组件，并由 Vite 完成开发和静态构建。

## 安装

```bash
pnpm add -D @actview/vitepress
```

安装依赖后启动文档站：

```bash
# 在当前仓库中运行文档站
pnpm --filter @actview/vitepress dev
```

安装后的项目可使用 `vitepress-actview dev docs` 命令。

## 目录结构

```text
docs/
  .vitepress/config.ts
  index.md
  guide/getting-started.md
```

::: tip 提示
访问任意 `.md` 页面时，Markdown 会被转换为一个 ActView 页面组件。
:::

## 构建

```bash
vitepress-actview build docs
vitepress-actview preview docs
```
