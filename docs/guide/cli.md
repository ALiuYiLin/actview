---
description: 使用 @actview/cli 创建 ActView 项目，包含交互流程、常用选项和非交互模式。
---

# 命令行工具 {#cli}

ActView 官方脚手架由 `@actview/cli` 提供，用于创建带 TypeScript、Vite 和可选路由 / 状态管理配置的项目。

## 创建项目

无需预先安装，直接通过 npm 包名运行：

```bash
npx @actview/cli init my-app
```

也可以全局安装后使用 `actview` 命令：

```bash
npm install -g @actview/cli
actview init my-app
```

## 交互流程

`init` 会依次询问：

1. 项目目录（未在命令中指定时）
2. 是否启用 `@actview/router`
3. 是否启用 `@actview/store`
4. 使用 npm、pnpm、yarn 还是 bun
5. 是否立即安装依赖

选择 pnpm 时会额外生成 `pnpm-workspace.yaml`，放行 esbuild 的构建脚本。

## 非交互模式

使用 `--yes`、在 CI 中或没有 TTY 时，必须显式提供 router 和 store 的选择：

```bash
npx @actview/cli init my-app --router --store --pm pnpm --yes
npx @actview/cli init my-app --no-router --store --pm npm --no-install --yes
```

非交互模式下默认不安装依赖；需要立即安装时传入 `--install`。

## 选项

| 选项 | 说明 |
| --- | --- |
| `--router` / `--no-router` | 启用或禁用 `@actview/router` |
| `--store` / `--no-store` | 启用或禁用 `@actview/store` |
| `--pm <name>` | 指定包管理器：`npm`、`pnpm`、`yarn` 或 `bun` |
| `--install` / `--no-install` | 指定是否安装依赖 |
| `-y, --yes` | 非交互模式，不会替用户回答 router / store |
| `-f, --force` | 目标目录非空时允许覆盖模板生成的路径 |
| `-h, --help` | 显示帮助 |

## 相关说明

- 目标目录已存在且非空时会拒绝写入；`--force` 只覆盖模板生成的路径，保留其他现有文件。
- 生成项目使用的依赖版本来自 CLI 内置的版本清单，不会在创建时查询 registry。
