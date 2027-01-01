# @actview/shadcn-cli

命令行入口名为 `shadcn-actview`，用于把组件和相关样式复制到用户项目中。项目内按标准 CLI 分层：`bin`、`cli`（parser/output/run）、`application`、`domain`、`infrastructure`、`shared`、`bootstrap`。

在仓库中构建：

```bash
pnpm --filter @actview/shadcn-cli build
```

```bash
npx shadcn-actview add button
npx shadcn-actview add dialog --theme lyra
```

默认主题为 `luma`，可用主题由 `@actview/shadcn-theme` 的构建产物提供。执行后生成：

```text
components/button.tsx       # import './button.css'
components/button.css       # 当前主题的 button 样式，可自行修改
components/theme.css        # 当前主题 tokens，已存在时不覆盖
```

`button.css` 从主题包的单组件构建产物复制，并在开头引用 `./theme.css`。`--force` 可覆盖已有组件文件。命令在项目根目录执行，使用当前目录作为输出根目录。

CLI 不修改 `package.json`，只负责复制和提示。用户需要自行安装输出中列出的依赖。

## 命令与选项

```bash
shadcn-actview init [--theme luma] [--force]
shadcn-actview add button [--theme luma] [--force]
shadcn-actview add dialog --theme sera
shadcn-actview list
shadcn-actview --version
```

## 分层

- `src/bin/`：可执行入口。
- `src/cli/`：参数解析、命令执行与输出。
- `src/application/`：`AddComponent`、`InitTheme`、`ListCatalog` 用例和端口。
- `src/domain/`：组件注册表和默认主题。
- `src/infrastructure/`：项目文件写入与本地包产物读取。
- `src/bootstrap/`：依赖组装与版本信息。
- `src/shared/`：`CliError` 等公共错误。
