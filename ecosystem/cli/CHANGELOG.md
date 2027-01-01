# @actview/cli

## 0.1.1

### Patch Changes

- d4de165: 更新生成项目的内置依赖版本清单：`actview` → `^5.0.1`、`@actview/jsx` → `^2.0.0`、`@actview/router` → `^1.0.20`。
  
  修复新生成项目在 pnpm 11 发布龄策略下仍安装旧版 `@actview/router@1.0.19` / `@actview/jsx@1.1.1` 的问题，避免 Router 与新版 Plugin 类型不兼容、RouterLink 点击不切换路由。

## 0.1.0

### Minor Changes

- b1fa8ca: 新增 `actview init` 官方脚手架：支持交互式询问 router 和 store、npm/pnpm/yarn/bun 包管理器、Handlebars 模板、随包版本清单与生成后安装依赖。
