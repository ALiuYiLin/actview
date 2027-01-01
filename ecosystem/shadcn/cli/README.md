# @actview/shadcn-cli

npm 包名为 `@actview/shadcn-cli`，命令行入口（bin）名为 `shadcn-actview`，用于把组件和相关样式复制到用户项目中。项目内按标准 CLI 分层：`bin`、`cli`（parser/output/run）、`application`、`domain`、`infrastructure`、`shared`、`bootstrap`。文档中的命令统一通过 `npx @actview/shadcn-cli` 调用。

在仓库中构建：

```bash
pnpm --filter @actview/shadcn-cli build
```

## 快速开始

```bash
npx @actview/shadcn-cli init --style lyra --theme violet
npx @actview/shadcn-cli add dialog
npx @actview/shadcn-cli add button
```

`init` 会在项目根目录写入 `components.json`，后续 `add` 直接读取其中的主题、token 与路径别名，不再需要重复传入 `--style` 和 token 参数。

```json
{
  "$schema": "https://unpkg.com/@actview/shadcn-cli/schema/components.json",
  "style": "luma",
  "baseColor": "neutral",
  "theme": "neutral",
  "chartColor": "neutral",
  "font": "inter",
  "heading": "same",
  "radius": "md",
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui"
  }
}
```

默认样式为 `luma`，可用样式包括 `vega`、`nova`、`maia`、`lyra`、`mira`、`luma`、`sera`、`rhea`。Token 选项会与当前 style 的默认 preset 合并。`components.json` 使用随包发布的 [JSON Schema](schema/components.json)，编辑器可以据此提供补全和校验。

## 输出结构

组件统一写入 `aliases.ui` 指向的目录，每个组件一个目录，入口为 `index.ts`：

```text
components/
  theme.css
  ui/
    button/
      Button.tsx       # import './button.css'
      button.css       # import '../../theme.css'
      index.ts
    accordion/
      Accordion.tsx
      AccordionContent.tsx
      AccordionHeader.tsx
      AccordionItem.tsx
      AccordionTrigger.tsx
      accordion.css
      index.ts
```

单文件组件也使用相同目录结构。组件目录内的每个 `.tsx` 文件会引入同目录的组件 CSS；组件 CSS 会按实际输出位置计算并引入主题文件的相对路径。

## 路径别名

`components.json` 保存导入别名，例如 `@/components` 与 `@/components/ui`。CLI 会读取项目根目录的 `tsconfig.json`；不存在时读取 `jsconfig.json`，通过 `compilerOptions.baseUrl` 和 `compilerOptions.paths` 将别名解析为项目内的真实目录。

例如 `tsconfig.json`：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

配合默认配置，组件会写入 `src/components/ui/<component>/`，主题会写入 `src/components/theme.css`。`aliases.ui` 省略时由 `aliases.components` 派生为 `<components>/ui`；别名也可以直接写相对路径。

如果 tsconfig/jsconfig 无法解析某个别名，CLI 会回退到 `components/` 或 `components/ui/` 并输出警告，不会写入项目目录之外。

## 主题 CSS 策略

- `init` 和 `add` 在主题文件不存在时生成它。
- 主题文件已存在时默认跳过并保留原内容，此时 `components.json` 仍会由 `init` 更新。
- 确实需要按当前配置重建 `theme.css` 时，追加 `--overwrite-theme`。
- `--force` 只作用于组件文件，不会覆盖已有的 `theme.css`。

## 命令与选项

```bash
npx @actview/shadcn-cli init [--style luma] [--theme violet] [--overwrite-theme]
npx @actview/shadcn-cli add button [--force] [--overwrite-theme]
npx @actview/shadcn-cli add dialog --force
npx @actview/shadcn-cli list
npx @actview/shadcn-cli --version
```

`init` 可用 `--style`、`--base-color`、`--theme`、`--chart-color`、`--font`、`--heading`、`--radius` 指定主题；未指定项优先保留已有 `components.json` 的值，否则使用当前 style 的默认 preset。`add` 只接收组件名以及 `--force`、`--overwrite-theme`、`--help`。

CLI 不修改 `package.json`，只负责复制和提示。用户需要自行安装输出中列出的依赖。

## 分层

- `src/bin/`：可执行入口。
- `src/cli/`：参数解析、命令执行与输出。
- `src/application/`：`AddComponent`、`InitTheme`、`ListCatalog` 用例和端口。
- `src/domain/`：组件注册表、项目配置、主题配置类型和默认样式。
- `src/infrastructure/`：`components.json` 读写、tsconfig/jsconfig 别名解析、项目文件写入与本地包产物读取。
- `src/bootstrap/`：依赖组装与版本信息。
- `src/shared/`：`CliError` 等公共错误。
