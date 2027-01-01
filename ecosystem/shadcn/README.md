# ActView shadcn

本目录是 shadcn 风格组件的 ActView 原生实现，采用“组件源码可复制、样式由主题按组件提供”的结构。

## 目录

```text
ecosystem/shadcn/
├─ package.json       # 私有协调包
├─ components/        # @actview/shadcn，只包含行为、组合与类型
├─ theme/             # @actview/shadcn-theme，按主题与组件拆分的 CSS/SCSS/Less
├─ cli/               # @actview/shadcn-cli，bin 为 shadcn-actview
└─ docs/              # @actview/shadcn-docs，VitePress 文档
```

## 构建与测试

在仓库根目录执行：

```bash
pnpm shadcn:build
pnpm shadcn:test
pnpm shadcn:docs:build
```

主题源码位于 `theme/themes/<theme>/`，每个主题包含 `tokens.css` 和 `components/` 下的 `.css`、`.scss` 或 `.less` 文件。构建产物位于 `theme/dist/`：

```text
theme/dist/components/<theme>/button.css
theme/dist/themes/<theme>.css
theme/dist/tokens/<theme>.css
```

## 用户使用

直接使用主题：

```tsx
import { Button } from '@actview/shadcn/button'
import '@actview/shadcn-theme/themes/luma.css'
```

复制组件后自行修改：

```bash
npx shadcn-actview add button --theme luma
```

生成：

```text
components/button.tsx
components/button.css
components/theme.css
```
