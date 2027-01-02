# @actview/shadcn

ActView 原生 shadcn 风格组件包。首版 37 个组件已全部实现，组件包只包含行为、组合和类型，不捆绑样式，也不绑定具体主题。

- ActView JSX 组件与 `@actview/reka-ui` 无头组件组合；
- 通过主题包提供完整组件 CSS，支持复制到用户项目后自由修改；
- 组件包构建、类型声明、单元测试和 VitePress 实时示例。

## 依赖

运行时仅依赖：

- `actview`、`@actview/jsx`（peer）
- `@actview/reka-ui`

不使用 Vue、VueUse、Tailwind、`cn`、`class-variance-authority` 或 scoped CSS 编译器。

## 使用

```tsx
import { Button } from '@actview/shadcn/button'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

Dialog 由 `Dialog`、`DialogPortal`、`DialogOverlay`、`DialogContent`、`DialogTitle`、`DialogDescription`、`DialogHeader`、`DialogFooter` 组成。`Dialog` 是受控或非受控的根组件，事件使用 `onOpenChange` 回调。

首版组件族（均支持独立子路径导入，例如 `@actview/shadcn/accordion`）：

```text
accordion, alert, alert-dialog, aspect-ratio, avatar, badge, breadcrumb,
button, card, checkbox, collapsible, combobox, command, context-menu,
dialog, dropdown-menu, hover-card, input, label, menubar, pin-input,
popover, progress, radio-group, scroll-area, select, separator, sheet,
skeleton, slider, switch, table, tabs, textarea, toggle, toggle-group,
tooltip
```

根入口同样导出全部组件。尚未完整支持的能力（如 Accordion/Collapsible 高度动画、Command 空分组隐藏依赖 `:has()`、部分基础部件没有 `asChild` 等）记录在[能力限制与后续事项](../docs/development/limitations.md)。

## 样式与主题

组件源码不 import CSS。使用预构建组件时从主题包加载样式：

```tsx
import '@actview/shadcn-theme/themes/luma.css'
```

使用 CLI 复制组件时，生成的文件会包含本地 `button.css`：

```bash
npx @actview/shadcn-cli init
npx @actview/shadcn-cli add button
```

`components/ui/button/Button.tsx` 会 import `./button.css`，`button.css` 又 import `../../theme.css`。主题配置保存在根目录的 `components.json`，路径别名由 `tsconfig.json` / `jsconfig.json` 解析。复制后的文件归用户所有，可以直接修改。

## 工作区接线

在仓库根目录执行：

```bash
pnpm --filter @actview/shadcn build
pnpm --filter @actview/shadcn-theme build
pnpm shadcn:docs:dev
pnpm shadcn:docs:build
```

测试由根 Vitest 配置收集：

```bash
pnpm exec vitest run ecosystem/shadcn/components/test
```
