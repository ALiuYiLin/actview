---
'@actview/cli': patch
---

更新生成项目的内置依赖版本清单：`actview` → `^5.0.1`、`@actview/jsx` → `^2.0.0`、`@actview/router` → `^1.0.20`。

修复新生成项目在 pnpm 11 发布龄策略下仍安装旧版 `@actview/router@1.0.19` / `@actview/jsx@1.1.1` 的问题，避免 Router 与新版 Plugin 类型不兼容、RouterLink 点击不切换路由。
