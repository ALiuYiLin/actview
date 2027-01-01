# 样式、主题与 tokens

现在的配置模型分成三层：

- **Style**：组件的结构、布局、变体和尺寸，例如 Button 的圆角策略、Dialog 的 Header/Footer 排列。
- **Tokens**：Base Color、Theme 强调色、Chart Color、Font、Heading、Radius 等可组合变量。
- **Preset**：某个 Style 的默认 token 组合，例如 `luma`、`lyra`、`sera` 三套预构建主题。

文档站顶部导航右侧的滑块按钮可以打开“站点预设”面板，实时切换下面这些配置并持久化到浏览器本地存储，面板中会同步生成对应的 CLI 参数。

## Styles

| Style | 组件源码 | 特点 |
|---|---|---|
| `luma` | SCSS | 紧凑、中性，Dialog 标题左对齐、底部操作横向排列 |
| `lyra` | Less | 胶囊按钮。Dialog 标题居中，底部操作两列等宽 |
| `sera` | CSS | 衬线倾向。Dialog 使用堆叠按钮、顶部操作区和硬边阴影 |

## Token 轴

| CLI 参数 | 源目录 | 可选值 |
|---|---|---|
| `--base-color` | `tokens/base-colors/` | `zinc`、`slate`、`stone`、`taupe` |
| `--theme` | `tokens/accents/` | `neutral`、`violet`、`emerald`、`blue`、`rust` |
| `--chart-color` | `tokens/charts/` | `emerald`、`violet`、`blue`、`amber` |
| `--font` | `tokens/fonts/` | `inter`、`roboto`、`geist`、`serif` |
| `--heading` | `tokens/headings/` | `same`、`inter`、`roboto`、`serif` |
| `--radius` | `tokens/radius/` | `none`、`sm`、`md`、`lg`、`xl` |

Base Color 负责背景、中性色、边框等；Theme 只覆盖 `--sd-primary` 等强调色；Chart Color 提供 `--sd-chart-1..5`，为后续 Chart 组件预留。

## 预构建 Preset

| Preset | Style | Base Color | Theme | Chart Color | Font | Heading | Radius |
|---|---|---|---|---|---|---|---|
| `luma` | luma | zinc | neutral | emerald | inter | same | md |
| `lyra` | lyra | taupe | violet | emerald | roboto | roboto | none |
| `sera` | sera | stone | rust | amber | serif | serif | sm |

可以直接导入预构建主题：

```ts
import '@actview/shadcn-theme/themes/lyra.css'
```

组件样式源文件位于 `theme/styles/<style>/components/`，`theme/dist/themes/<preset>.css` 是构建脚本按 preset 组合 token 与组件样式后的产物。

## CLI 复制单组件

```bash
npx shadcn-actview add button --style lyra
```

未指定的 token 轴会使用该 Style 的默认 preset。也可以显式覆盖：

```bash
npx shadcn-actview add button \
  --style lyra \
  --base-color taupe \
  --theme violet \
  --chart-color emerald \
  --font roboto \
  --heading roboto \
  --radius none
```

命令把组件 TSX、当前 Style 的单组件 CSS 和组合后的 tokens 写到项目 `components/` 目录。`button.tsx` import `./button.css`，`button.css` 引用 `./theme.css`。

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
