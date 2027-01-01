# ActView shadcn

本目录是 shadcn 风格组件的 ActView 原生实现，采用“组件源码可复制、样式由主题按组件提供”的结构。

## 目录

```text
ecosystem/shadcn/
├─ package.json       # 私有协调包
├─ components/        # @actview/shadcn，只包含行为、组合与类型
├─ theme/             # @actview/shadcn-theme，styles、tokens、presets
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

主题源码拆成三层：

```text
theme/styles/<style>/components/*.css|scss|less   # 组件结构样式
theme/tokens/base-colors|accents|charts|fonts|headings|radius/*.css
theme/presets/<style>.json                        # 该样式的默认 token 组合
```

构建产物位于 `theme/dist/`：

```text
theme/dist/styles/<style>/button.css
theme/dist/tokens/<category>/<value>.css
theme/dist/presets/<style>.json
theme/dist/themes/<preset>.css
```

## 用户使用

直接使用预构建主题：

```tsx
import { Button } from '@actview/shadcn/button'
import '@actview/shadcn-theme/themes/luma.css'
```

复制组件后自行修改：

```bash
npx shadcn-actview add button --style lyra --base-color taupe --theme violet
```

生成：

```text
components/button.tsx
components/button.css
components/theme.css
```
