# @actview/shadcn

## 0.1.1

### Patch Changes

- 8da6a41: shadcn 多文件组件改为独立文件并支持 CLI 目录复制。
  
  - 25 个多文件组件族按组件拆分为独立文件，由 `index.ts` 聚合导出；Command 迁移为新版函数组件
  - 移除 `styled` 工厂，组件直接返回函数组件并保留 `data-slot` / `sd-*` class
  - CLI 注册表支持多文件声明，输出到 `components/<组件名>/` 并注入目录内 CSS 引用
  - 纯 HTML 组件（Button、Card、Breadcrumb、Table 等）的 props 类型补齐 `scopedId`
- Updated dependencies [8da6a41]
  - @actview/jsx@2.0.0
  - @actview/reka-ui@0.5.1
  - actview@5.0.1
