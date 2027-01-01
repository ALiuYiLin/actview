# @actview/shadcn-theme

ActView shadcn 的样式主题包。每个主题按组件拆分源码，再由 PostCSS 构建为：

- `dist/themes/<theme>.css`：该主题所有组件样式与 tokens 的合集。
- `dist/components/<theme>/<component>.css`：供 CLI 复制到用户项目的单组件样式。
- `dist/tokens/<theme>.css`：主题 tokens，供复制模式单独引用。

## 当前主题

- `luma`：紧凑、中性，SCSS 组件源码。
- `lyra`：胶囊按钮、居中对话框标题，Less 组件源码。
- `sera`：暖色、字阶与堆叠式对话框，纯 CSS 组件源码。

## 源目录

```text
theme/
├─ themes/
│  ├─ luma/
│  │  ├─ tokens.css
│  │  └─ components/
│  │     ├─ button.scss
│  │     └─ dialog.scss
│  └─ lyra/
│     ├─ tokens.css
│     └─ components/
│        ├─ button.less
│        └─ dialog.less
├─ postcss.config.mjs
└─ scripts/build.mjs
```

同一主题下，同一个组件只能存在一个样式源文件，支持 `.css`、`.scss`、`.less`。

## 构建

```bash
pnpm --filter @actview/shadcn-theme build
```

构建流程为：原生 CSS 直接处理；SCSS/Less 分别用 Sass/Less 编译，再交给 PostCSS 处理 `@import` 和浏览器前缀。组件样式与 tokens 分别放入 `sd.components`、`sd.tokens` 层，便于业务项目在 `sd.overrides` 或未分层样式中覆盖。

主题样式使用稳定的 `.sd-*` 类和 `data-slot` / `data-variant` / `data-size` / `data-state` 属性，不使用编译期 scoped CSS hash。
