# 最小验证

本目录验证 shadcn 风格组件移植到 ActView 的技术路线，而不是完整的 shadcn-vue 组件集。

## 当前范围

- `Button`：6 种 variant、4 种 size，透传原生按钮属性和事件。
- `Dialog`：`Dialog`、`DialogPortal`、`DialogOverlay`、`DialogContent`、`DialogHeader`、`DialogTitle`、`DialogDescription`、`DialogFooter`；`DialogTrigger` 与 `DialogClose` 直接复用 Reka 无头部件。
- 主题：一组 CSS 变量和暗色变量，不包含多套风格预设。

## 依赖

组件包运行时只依赖 ActView、`@actview/jsx`、`@actview/reka-ui` 和 `@actview/lucide`。没有 Vue、VueUse、Tailwind、`cn`、`class-variance-authority`、VeeValidate 或 vue-sonner。

## 样式

组件自身样式位于各自的 `*.scoped.css`，由 `@10coding/jsx-scoped` 在 Vite 管线中注入 scope 属性并改写选择器。主题颜色、圆角和阴影集中放在 `theme.css` 的 CSS 变量中。

示例只负责布局：例如 Dialog 的关闭按钮外层使用示例自己的 scoped 容器定位，不依赖对第三方组件内部 DOM 的覆盖。

## 验证命令

在仓库根目录执行：

```bash
pnpm --filter @actview/shadcn build
pnpm exec vitest run ecosystem/shadcn/components/test
pnpm shadcn:docs:build
```

构建产物包括 ESM 模块、TypeScript 声明和汇总 stylesheet。仓库内文档通过源码入口运行，发布后的消费方需要导入 `@actview/shadcn/style.css`。
