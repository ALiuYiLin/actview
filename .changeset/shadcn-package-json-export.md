---
'@actview/shadcn': patch
'@actview/shadcn-cli': patch
---

修复 shadcn CLI 无法解析 `@actview/shadcn` 依赖包、误报 `PACKAGE_NOT_FOUND` 的问题。

- `@actview/shadcn` 的发布清单补充 `"./package.json": "./package.json"` 导出
- CLI 在 `package.json` 子路径不可解析时回退到包入口并向上查找包根目录
- `PACKAGE_NOT_FOUND` 保留底层错误码与消息，便于定位真实原因

同时完善 shadcn CLI 的项目配置与组件复制流程：

- `init` 在项目根目录生成 `components.json`，保存 style、token 轴和路径别名；`add` 直接读取配置，不再要求重复传入 `--style`、`--theme` 等参数
- 通过 `tsconfig.json` / `jsconfig.json` 的 `compilerOptions.baseUrl` 与 `paths` 解析 `aliases.components` 和 `aliases.ui`，无法解析时安全回退并给出提示
- 组件统一输出到 `components/ui/<component>/`，单文件组件也生成 `index.ts`，组件 CSS 按最终位置相对引用 `theme.css`
- `theme.css` 不存在时生成、已存在时跳过；新增 `--overwrite-theme` 显式重建，`--force` 只覆盖组件文件
- 新增随包发布的 `components.json` JSON Schema，并同步更新帮助、文档与测试
