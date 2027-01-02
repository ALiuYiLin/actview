# 样式、主题与 tokens

现在的配置模型分成三层：

- **Style**：组件的结构、布局、变体和尺寸，例如 Button 的圆角策略、Dialog 的 Header/Footer 排列。
- **Tokens**：Base Color、Theme 强调色、Chart Color、Font、Heading、Radius 等可组合变量。
- **Preset**：某个 Style 的默认 token 组合，例如 `vega`、`nova`、`maia`、`lyra`、`mira`、`luma`、`sera`、`rhea` 八套预构建主题。

文档站顶部导航右侧的滑块按钮可以打开“站点预设”面板，实时切换下面这些配置并持久化到浏览器本地存储，面板中会同步生成可直接复制的初始化命令。

## Styles

| Style | 组件源码 | 特点 |
|---|---|---|
| `vega` | CSS | 经典 shadcn 外观，中性、规整，中等圆角 |
| `nova` | CSS | 减少内边距和间距，适合紧凑布局 |
| `maia` | CSS | 柔和的大圆角，间距宽松 |
| `lyra` | Less | 直角硬朗，小字号，适合搭配等宽字体 |
| `mira` | CSS | 高密度紧凑界面，尺寸和间距更小 |
| `luma` | SCSS | 流体、发光、偏玻璃质感，使用大圆角和填充输入 |
| `sera` | CSS | 编辑与排版风格，直角、大写按钮与下划线输入 |
| `rhea` | CSS | 现代默认观感，均衡间距与较大圆角 |

八套 Style 对齐 shadcn-vue 的命名和视觉方向，并通过本包的 `.sd-*` 结构重新实现圆角、间距、尺寸、描边和字体表现；不依赖 Tailwind，也不保证与 shadcn-vue 逐像素一致。

## Token 轴

| `init` 参数 | 源目录 | 可选值 |
|---|---|---|
| `--base-color` | `tokens/base-colors/` | `neutral`、`stone`、`zinc`、`mauve`、`olive`、`mist`、`taupe`，兼容 `slate` |
| `--theme` | `tokens/accents/` | 24 个 shadcn 主题色：`neutral`、`stone`、`zinc`、`mauve`、`olive`、`mist`、`taupe`、`amber`、`blue`、`cyan`、`emerald`、`fuchsia`、`green`、`indigo`、`lime`、`orange`、`pink`、`purple`、`red`、`rose`、`sky`、`teal`、`violet`、`yellow`，兼容 `rust` |
| `--chart-color` | `tokens/charts/` | 与 shadcn 主题色一致的 24 个值：`neutral`、`stone`、`zinc`、`mauve`、`olive`、`mist`、`taupe`、`amber`、`blue`、`cyan`、`emerald`、`fuchsia`、`green`、`indigo`、`lime`、`orange`、`pink`、`purple`、`red`、`rose`、`sky`、`teal`、`violet`、`yellow` |
| `--font` | `tokens/fonts/` | `geist-sans`、`inter`、`noto-sans`、`nunito-sans`、`figtree`、`roboto`、`raleway`、`dm-sans`、`public-sans`、`outfit`、`jetbrains-mono`、`playfair-display`、`oxanium`、`manrope`、`space-grotesk`、`montserrat`、`ibm-plex-sans`、`source-sans-3`、`instrument-sans`、`geist-mono`、`noto-serif`、`roboto-slab`、`merriweather`、`lora`，兼容 `geist`、`serif` |
| `--heading` | `tokens/headings/` | `same`，以及全部 `--font` 字体名 |
| `--radius` | `tokens/radius/` | `none`、`sm`、`md`、`lg`、`xl` |

Base Color 负责背景、中性色、边框等；Theme 只覆盖 `--sd-primary` 等强调色；Chart Color 提供 `--sd-chart-1..5`，为后续 Chart 组件预留。

## 预构建 Preset

| Preset | Style | Base Color | Theme | Chart Color | Font | Heading | Radius |
|---|---|---|---|---|---|---|---|
| `vega` | vega | neutral | neutral | neutral | inter | same | md |
| `nova` | nova | neutral | neutral | neutral | inter | same | md |
| `maia` | maia | neutral | neutral | neutral | figtree | same | md |
| `lyra` | lyra | neutral | neutral | neutral | jetbrains-mono | same | md |
| `mira` | mira | neutral | neutral | neutral | inter | same | md |
| `luma` | luma | neutral | neutral | neutral | inter | same | md |
| `sera` | sera | taupe | taupe | taupe | noto-sans | playfair-display | md |
| `rhea` | rhea | neutral | neutral | neutral | inter | same | md |

可以直接导入预构建主题：

```ts
import '@actview/shadcn-theme/themes/lyra.css'
```

组件样式源文件位于 `theme/styles/<style>/components/`，`theme/dist/themes/<preset>.css` 是构建脚本按 preset 组合 token 与组件样式后的产物。

## CLI 复制单组件

```bash
npx @actview/shadcn-cli init --style lyra --theme violet
npx @actview/shadcn-cli add button
```

`init` 把 style 和各 token 轴写入项目根目录的 `components.json`，后续 `add` 直接读取，不再重复传主题参数。未指定的 token 轴会使用该 Style 的默认 preset；已有配置的值会优先保留。需要切换主题时重新执行 `init`：

```bash
npx @actview/shadcn-cli init \
  --style lyra \
  --base-color taupe \
  --theme violet \
  --chart-color emerald \
  --font roboto \
  --heading roboto \
  --radius none
```

`components.json` 的 `aliases` 会通过 tsconfig/jsconfig 解析，例如 `@/*` → `./src/*` 时生成到 `src/components/ui/button/`。组件 TSX、当前 Style 的单组件 CSS 写到 `components/ui/<component>/`，主题写入 `components/theme.css`；`Button.tsx` import `./button.css`，`button.css` 引用 `../../theme.css`。

主题文件不存在时生成，已存在时默认跳过；`--overwrite-theme` 才会按当前配置重建。`--force` 只覆盖组件文件。

复制后的文件完全归项目所有，可以修改选择器、增加变体或删除不需要的规则。

## 样式层次

主题构建产物声明：

```css
@layer sd.tokens, sd.components, sd.overrides;
```

tokens 位于 `sd.tokens`，组件样式位于 `sd.components`。业务项目可以在 `@layer sd.overrides` 中覆盖，也可以使用未分层的应用样式覆盖。

组件和主题依赖稳定公共钩子：

- `.sd-button`、`.sd-dialog-content` 等稳定类名。
- `data-slot`、`data-variant`、`data-size`、`data-state` 等状态属性。

组件和主题 CSS 不使用 `data-v-*` 哈希或 scoped CSS。文档示例自己的局部布局使用 `*.scoped.css` 隔离，避免污染其他页面。
