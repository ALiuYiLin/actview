# @actview/shadcn

ActView 原生 shadcn 风格组件的最小验证包。当前只实现 `Button` 与 `Dialog`，用于验证：

- ActView JSX 组件与 `@actview/reka-ui` 无头组件组合；
- `*.scoped.css` 组件样式与主题变量；
- 组件包构建、类型声明、单元测试和 VitePress 实时示例。

## 依赖

运行时仅依赖：

- `actview`、`@actview/jsx`（peer）
- `@actview/reka-ui`
- `@actview/lucide`

不使用 Vue、VueUse、Tailwind、`cn`、`class-variance-authority` 或 Vue 专属组件库。

## 使用

```tsx
import { Button } from '@actview/shadcn/button'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

Dialog 由 `Dialog`、`DialogPortal`、`DialogOverlay`、`DialogContent`、`DialogTitle`、`DialogDescription`、`DialogHeader`、`DialogFooter` 组成。`Dialog` 是受控或非受控的根组件，事件使用 `onOpenChange` 回调。

在仓库开发模式下，组件源码的 scoped CSS 由 Vite 管线处理；发布后的构建产物把全部组件样式汇总到 `@actview/shadcn/style.css`，使用构建产物时需要显式导入该样式文件。

## 工作区接线

在仓库根目录执行：

```bash
pnpm --filter @actview/shadcn build
pnpm shadcn:docs:dev
pnpm shadcn:docs:build
```

测试由根 Vitest 配置收集：

```bash
pnpm exec vitest run ecosystem/shadcn/components/test
```
