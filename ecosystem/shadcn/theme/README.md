# @actview/shadcn-theme

ActView shadcn 的样式与主题包。源码拆分为组件 Style、可组合 tokens 和默认 presets。

## 目录

```text
theme/
├─ styles/
│  ├─ vega/components/button.css
│  ├─ nova/components/button.css
│  ├─ maia/components/button.css
│  ├─ lyra/components/button.less
│  ├─ mira/components/button.css
│  ├─ luma/components/button.scss
│  ├─ sera/components/button.css
│  └─ rhea/components/button.css
├─ tokens/
│  ├─ shared.css
│  ├─ base-colors/*.css
│  ├─ accents/*.css
│  ├─ charts/*.css
│  ├─ fonts/*.css
│  ├─ headings/*.css
│  └─ radius/*.css
├─ presets/*.json
├─ postcss.config.mjs
└─ scripts/build.mjs
```

每个 Style 下，同一个组件只能存在一个样式源文件，支持 `.css`、`.scss`、`.less`。

## 构建产物

```text
dist/styles/<style>/<component>.css       # 供 CLI 复制
dist/tokens/shared.css
dist/tokens/<category>/<value>.css        # 各 token 轴
dist/presets/<style>.json                 # 默认 token 组合
dist/themes/<preset>.css                  # 预构建完整主题
```

## 组合模型

Style 决定组件结构、布局和变体；主题 tokens 决定颜色、字体和圆角：

- `base-colors`：背景、中性色、边框、ring。
- `accents`：`--sd-primary` 等强调色，对应 CLI `--theme`。
- `charts`：`--sd-chart-1..5`。
- `fonts` / `headings`：正文字体和标题字体。
- `radius`：`--sd-radius`。
- `shared`：destructive、overlay、阴影。

预构建 preset：`vega`、`nova`、`maia`、`lyra`、`mira`、`luma`、`sera`、`rhea`。可以用 `--style` 和各 token 参数组合自己的配置。

Token 选项参考 shadcn-vue 扩展：Base Color 7 个（另保留 `slate`）、Theme 24 个（另保留 `rust`）、Chart Color 24 个、Font 24 个（另保留 `geist` 与 `serif`），Heading 使用 `same` 或任一字库字体。各 Style 的默认 preset 也按 shadcn-vue 的对应预设对齐。

## 构建

```bash
pnpm --filter @actview/shadcn-theme build
```

构建流程：原生 CSS 直接处理；SCSS/Less 分别用 Sass/Less 编译，再交给 PostCSS 处理 `@import` 和浏览器前缀。组件样式与 tokens 分别进入 `sd.components`、`sd.tokens` 层。

组件和主题 CSS 使用稳定的 `.sd-*` 类和 `data-slot` / `data-variant` / `data-size` / `data-state` 属性，不使用编译期 scoped CSS hash。
