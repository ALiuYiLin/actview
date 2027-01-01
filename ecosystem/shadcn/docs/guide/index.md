# 最小验证

本目录验证 shadcn 风格组件移植到 ActView 的技术路线，而不是完整的 shadcn-vue 组件集。

## 当前范围

- `Button`：6 种 variant、4 种 size，透传原生按钮属性和事件。
- `Dialog`：`Dialog`、`DialogPortal`、`DialogOverlay`、`DialogContent`、`DialogHeader`、`DialogTitle`、`DialogDescription`、`DialogFooter`；`DialogTrigger` 与 `DialogClose` 直接复用 Reka 无头部件。
- 样式：`luma`、`lyra`、`sera` 三套完整组件样式，不只是一组颜色变量。
- 主题 tokens：Base Color、Theme 强调色、Chart Color、Font、Heading、Radius 可独立组合。

## 依赖

组件包运行时只依赖 ActView、`@actview/jsx` 和 `@actview/reka-ui`。没有 Vue、VueUse、Tailwind、`cn`、`class-variance-authority`、VeeValidate 或 vue-sonner。

## 样式

组件包不携带样式。`@actview/shadcn-theme` 按样式和组件拆分源码，使用 CSS、SCSS、Less，经由 Sass/Less 与 PostCSS 构建为：

- `theme/dist/styles/<style>/button.css`：CLI 复制到用户项目的单组件结构样式。
- `theme/dist/themes/<preset>.css`：预构建主题一次导入。
- `theme/dist/tokens/<category>/<value>.css`：可组合的 token 轴。
- `theme/dist/presets/<style>.json`：样式的默认 token 组合。

组件和主题使用稳定的 `.sd-*` 类名与 `data-slot`、`data-variant`、`data-size`、`data-state` 属性，不使用带路径 hash 的 scoped CSS。样式位于 `sd.tokens`、`sd.components` 层，业务项目可以在 `sd.overrides` 或未分层样式中覆盖。

文档示例自身的布局与局部样式使用同目录 `*.scoped.css`，由 `@10coding/jsx-scoped` 隔离，避免污染其他文档页。组件、主题和复制到用户项目的 `button.css` 仍使用普通 CSS，不使用 scoped hash。

## 复制模式

```bash
npx shadcn-actview add button
npx shadcn-actview add button --style lyra --base-color taupe --theme violet
```

生成 `components/button.tsx`、`components/button.css`、`components/theme.css`。`button.tsx` import 本地 `button.css`，用户可以自行修改样式；`theme.css` 由所选 style 的默认 tokens 和命令行覆盖项组合。使用其他组件时继续执行 `add`。如果项目更希望统一跟随预构建主题升级，可以直接 import 主题包：

```tsx
import '@actview/shadcn-theme/themes/luma.css'
```

这两种方式不要同时导入同一组件的本地 CSS 和整套主题 CSS，否则会重复覆盖。

## 验证命令

在仓库根目录执行：

```bash
pnpm --filter @actview/shadcn build
pnpm --filter @actview/shadcn-theme build
pnpm exec vitest run ecosystem/shadcn/components/test
pnpm shadcn:docs:build
```

组件构建产物包括 ESM 模块和 TypeScript 声明；主题构建产物为三种粒度的 CSS。
