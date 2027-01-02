# @actview/reka-ui

## 0.6.0

### Minor Changes

- a6c786e: `asChild` 多态支持扩展到自定义组件与 shadcn 展示组件。
  
  - `@actview/reka-ui`：`asChild` 现在接受单个原生元素或自定义组件。自定义组件会收到合并后的 `class`、`style`、事件、ARIA 与 `scopedId` 等属性，内部 ref 解析到组件渲染出的第一个 DOM 元素；同时从包根导出 `Primitive` 与 `PrimitiveProps`，供生态组件复用。
  - `@actview/shadcn`：Alert、AspectRatio、Badge、Breadcrumb、Button、Card 支持 `as` 与 `asChild`，补齐原生元素、自定义组件与 ref 相关测试。
  - `@actview/shadcn-cli`：上述展示组件的复制依赖声明补充 `@actview/reka-ui`，确保生成的项目能够解析新引入的 Primitive。

## 0.5.1

### Patch Changes

- Updated dependencies [8da6a41]
  - @actview/jsx@2.0.0
  - actview@5.0.1
