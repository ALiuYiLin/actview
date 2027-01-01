# @actview/shadcn-cli

命令行入口名为 `shadcn-actview`，用于把组件和相关样式复制到用户项目中。项目内按标准 CLI 分层：`bin`、`cli`（parser/output/run）、`application`、`domain`、`infrastructure`、`shared`、`bootstrap`。

在仓库中构建：

```bash
pnpm --filter @actview/shadcn-cli build
```

```bash
npx shadcn-actview add button
npx shadcn-actview add dialog --style lyra --theme violet
```

默认样式为 `luma`，可用样式包括 `vega`、`nova`、`maia`、`lyra`、`mira`、`luma`、`sera`、`rhea`。执行后生成：

```text
components/button.tsx       # import './button.css'
components/button.css       # 当前 style 的 button 样式，可自行修改
components/theme.css        # 组合后的 tokens，已存在时不覆盖
```

`button.css` 从主题包的 style 构建产物复制，并在开头引用 `./theme.css`。`theme.css` 由所选 Base Color、Theme、Chart Color、Font、Heading、Radius 等 token 轴组合。`--force` 可覆盖已有组件文件。命令在项目根目录执行，使用当前目录作为输出根目录。

多文件组件（如 `accordion`、`dialog`、`select` 等）会输出为组件目录，每个组件独立成文件，入口 `index.ts` 负责聚合导出：

```text
components/accordion/
  Accordion.tsx
  AccordionContent.tsx
  AccordionHeader.tsx
  AccordionItem.tsx
  AccordionTrigger.tsx
  index.ts
  accordion.css       # 开头引用 ../theme.css
components/theme.css
```

目录内的每个 `.tsx` 文件开头都会引入同目录的组件 CSS。

CLI 不修改 `package.json`，只负责复制和提示。用户需要自行安装输出中列出的依赖。

## 命令与选项

```bash
shadcn-actview init [--style luma] [--force]
shadcn-actview add button [--style luma] [--force]
shadcn-actview add button --style lyra --theme violet --base-color taupe
shadcn-actview add button --style sera --theme rust --chart-color amber --font serif --heading serif --radius sm
shadcn-actview list
shadcn-actview --version
```

可用选项：`--style`、`--base-color`、`--theme`、`--chart-color`、`--font`、`--heading`、`--radius`。未指定的 token 轴取当前 style 的默认预设。

## 分层

- `src/bin/`：可执行入口。
- `src/cli/`：参数解析、命令执行与输出。
- `src/application/`：`AddComponent`、`InitTheme`、`ListCatalog` 用例和端口。
- `src/domain/`：组件注册表、主题配置类型和默认样式。
- `src/infrastructure/`：项目文件写入与本地包产物读取。
- `src/bootstrap/`：依赖组装与版本信息。
- `src/shared/`：`CliError` 等公共错误。
