# 主题与样式

主题不是一个只改变颜色变量的文件，而是完整组件样式包。目前包含三套：

| 主题 | 组件源码 | 特点 |
|---|---|---|
| `luma` | SCSS | 紧凑、中性，Dialog 标题左对齐、底部操作横向排列 |
| `lyra` | Less | 胶囊按钮。Dialog 标题居中，底部操作两列等宽 |
| `sera` | CSS | 暖色衬线字体。Dialog 使用堆叠按钮、顶部操作区和硬边阴影 |

## 导入整套主题

```ts
import '@actview/shadcn-theme/themes/luma.css'
```

主题包的 CSS 由 `theme/themes/<theme>/components/*.scss|less|css` 和 `tokens.css` 构建而来。构建后同时产出单组件 CSS、单组件 tokens 和整套主题 CSS。

## CLI 复制单组件

```bash
npx shadcn-actview add button --theme lyra
```

命令会把 `Button.tsx`、对应主题的 `button.css` 和 `tokens.css` 复制到项目 `components/` 目录。`button.tsx` 中会写入 `import './button.css'`，`button.css` 则引用 `./theme.css`。

复制后的文件完全归项目所有，可以改选择器、增加变体或删除不需要的规则。

## 样式层次

主题构建产物声明：

```css
@layer sd.tokens, sd.components, sd.overrides;
```

tokens 和组件样式由主题包维护；业务项目可以在 `@layer sd.overrides` 中覆盖，也可以使用未分层的应用样式覆盖。

组件和主题依赖稳定公共钩子：

- `.sd-button`、`.sd-dialog-content` 等稳定类名。
- `data-slot`、`data-variant`、`data-size`、`data-state` 等状态属性。

组件和主题 CSS 不使用 `data-v-*` 哈希或 scoped CSS。这样同一套主题 CSS 既可以在源组件上工作，也可以对复制后的本地组件生效。文档示例的局部布局仍使用 `*.scoped.css` 隔离，避免污染其他页面。
