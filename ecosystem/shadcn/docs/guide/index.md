# 快速开始

ActView shadcn 为 ActView 提供完整的 shadcn 风格组件、主题与样式能力：

- 37 个组件，包含展示、表单、浮层、菜单、选择器与命令面板
- 8 套完整主题风格，以及可独立组合的颜色、字体、圆角 tokens
- 支持直接导入组件包，或通过 CLI 把组件复制到自己的项目
- 基于 ActView 原生 JSX 与 `@actview/reka-ui`，不依赖 Vue 和 Tailwind

## 开始之前

以下示例假设你已经有一个 ActView 项目。如果还没有，请先创建一个 ActView 项目。

## 方式一：直接导入

安装组件包和主题包：

```bash
pnpm add @actview/shadcn @actview/shadcn-theme actview @actview/jsx
```

导入一个组件和一套主题：

```tsx
import { Button } from '@actview/shadcn/button'
import '@actview/shadcn-theme/themes/luma.css'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

主题名可以直接替换为 `vega`、`nova`、`maia`、`lyra`、`mira`、`luma`、`sera` 或 `rhea`。组件也可以从根入口 `@actview/shadcn` 导入。

## 方式二：复制组件到项目

安装复制组件所需的运行时依赖：

```bash
pnpm add actview @actview/jsx @actview/reka-ui
```

初始化项目配置，然后添加组件：

```bash
npx @actview/shadcn-cli init --style lyra --theme violet
npx @actview/shadcn-cli add button
```

`init` 会在项目根目录生成 `components.json`，保存样式、主题 tokens 和路径别名。后续 `add` 会直接读取配置，不再需要重复传主题参数。

默认输出为：

```text
components/
  theme.css
  ui/
    button/
      Button.tsx
      button.css
      index.ts
```

`Button.tsx` 会自动引入同目录的组件样式，组件样式又会引入主题文件。项目配置了 `tsconfig.json` / `jsconfig.json` 路径别名时，输出目录会按照 `components.json` 中的 `aliases` 解析，例如 `@/* → ./src/*` 会输出到 `src/components/ui/`。

## 下一步

- [使用组件](./usage)：了解引入方式、组件组合、主题切换和样式覆盖
- [主题与样式](./themes)：了解 8 套 Style、token 轴和预设主题
- [组件文档](/components/button)：查看每个组件的实时示例、导出和 Props
