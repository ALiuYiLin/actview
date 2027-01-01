# @actview/shadcn-cli

## 0.2.1

### Patch Changes

- c76a1ce: 修复 shadcn CLI 无法解析 `@actview/shadcn` 依赖包、误报 `PACKAGE_NOT_FOUND` 的问题。
  
  - `@actview/shadcn` 的发布清单补充 `"./package.json": "./package.json"` 导出
  - CLI 在 `package.json` 子路径不可解析时回退到包入口并向上查找包根目录
  - `PACKAGE_NOT_FOUND` 保留底层错误码与消息，便于定位真实原因
  
  同时完善 shadcn CLI 的项目配置与组件复制流程：
  
  - `init` 在项目根目录生成 `components.json`，保存 style、token 轴和路径别名；`add` 直接读取配置，不再要求重复传入 `--style`、`--theme` 等参数
  - 通过 `tsconfig.json` / `jsconfig.json` 的 `compilerOptions.baseUrl` 与 `paths` 解析 `aliases.components` 和 `aliases.ui`，无法解析时安全回退并给出提示
  - 组件统一输出到 `components/ui/<component>/`，单文件组件也生成 `index.ts`，组件 CSS 按最终位置相对引用 `theme.css`
  - `theme.css` 不存在时生成、已存在时跳过；新增 `--overwrite-theme` 显式重建，`--force` 只覆盖组件文件
  - 新增随包发布的 `components.json` JSON Schema，并同步更新帮助、文档与测试
- Updated dependencies [c76a1ce]
  - @actview/shadcn@0.1.2

## 0.2.0

### Minor Changes

- 8da6a41: shadcn 多文件组件改为独立文件并支持 CLI 目录复制。
  
  - 25 个多文件组件族按组件拆分为独立文件，由 `index.ts` 聚合导出；Command 迁移为新版函数组件
  - 移除 `styled` 工厂，组件直接返回函数组件并保留 `data-slot` / `sd-*` class
  - CLI 注册表支持多文件声明，输出到 `components/<组件名>/` 并注入目录内 CSS 引用
  - 纯 HTML 组件（Button、Card、Breadcrumb、Table 等）的 props 类型补齐 `scopedId`

### Patch Changes

- Updated dependencies [8da6a41]
  - @actview/shadcn@0.1.1
