# @actview/cli

ActView 官方命令行工具，用 Handlebars 模板创建可配置的 ActView 项目。

## 安装与使用

无需预先安装，直接运行：

```bash
npx @actview/cli init my-app
```

也可以全局安装后使用 `actview` 命令：

```bash
npm install -g @actview/cli
actview init my-app
```

项目名称可以省略，交互流程会询问。初始化过程会询问：

1. 项目名称或目录
2. 是否启用 `@actview/router`
3. 是否启用 `@actview/store`
4. 使用 npm、pnpm、yarn 还是 bun
5. 是否立即安装依赖

router 和 store 在交互模式下始终会询问。即使选项默认预选“启用”，也不会跳过确认；`--yes` 也不会替用户回答这两项。

直接使用 `actview init` 自动生成的命令：

```bash
actview init
```

## 命令

```text
actview init [目录] [选项]
actview --help
actview --version
```

### init 选项

| 选项 | 说明 |
| --- | --- |
| `--router` / `--no-router` | 明确启用或禁用路由 |
| `--store` / `--no-store` | 明确启用或禁用 store |
| `--pm <npm\|pnpm\|yarn\|bun>` | 指定包管理器 |
| `--install` / `--no-install` | 指定是否安装依赖 |
| `-y, --yes` | 非交互模式，不会替 router/store 作答 |
| `-f, --force` | 目标目录非空时允许覆盖生成文件 |
| `-h, --help` | 显示帮助 |

非交互模式（包括 `--yes`、无 TTY 或 CI 环境）必须显式提供 router 和 store 的选择：

```bash
actview init my-app --router --store --pm pnpm --yes
actview init my-app --no-router --store --pm npm --no-install --yes
```

缺少 `--router`/`--no-router` 或 `--store`/`--no-store` 时会给出错误提示，不会静默采用默认值。

交互模式下包管理器提示会根据启动 CLI 的 `npm_config_user_agent` 预选；非交互模式下未指定 `--pm` 时使用探测结果，探测不到则回退到 npm。非交互模式下默认不安装依赖，除非显式传入 `--install`。

目标目录已存在且不为空时会拒绝写入；传入 `--force` 后覆盖模板生成的路径，并保留模板之外的现有文件。模板会先完整渲染到暂存目录，再写入项目目录，避免渲染失败留下半成品。

## 生成的项目

生成项目使用当前已验证的 ActView 技术栈：

- `actview`
- `@actview/jsx`
- `@actview/compiler`（Vite 插件 `@actview/compiler/vite`）
- TypeScript + Vite
- 按选项加入 `@actview/router` 和 `@actview/store`

不同选项生成的内容：

- 启用 router：生成 `src/router.ts`、`src/pages/HomePage.tsx`、`src/pages/AboutPage.tsx`，入口安装 router，应用使用 `RouterLink` / `RouterView`。
- 启用 store：生成 `src/stores/counter.ts`，入口安装 `createPinia()`，计数器示例使用 `useCounterStore()`。
- 两者都启用：入口先安装 pinia，再安装 router。
- 两者都关闭：不生成路由和 store 文件，也不加入对应依赖，计数器使用 `ref` / `computed`。
- 选择 pnpm：额外生成 `pnpm-workspace.yaml`，放行 esbuild 的构建脚本。

### 随包版本清单

生成项目使用的依赖版本来自 CLI 内置的 `src/config/versions.json`。这份清单在构建时复制到 `dist/config/versions.json` 并随 npm 包发布，模板只接收解析后的版本上下文。CLI 创建项目时不会向 registry 查询最新版本，因此同样的版本清单会得到确定的生成结果。

发布新的依赖版本时需要同步更新这份清单，尤其是发生主版本升级时（例如 `@actview/jsx` 2.x）。否则生成项目可能继续锁定旧主版本，或者在 pnpm 的发布龄策略下解析到更旧的版本。

## 模板结构

```text
templates/
├─ base/                    # 所有项目共用的文件
│  ├─ package.json.hbs
│  ├─ index.html.hbs
│  ├─ src/main.tsx.hbs
│  ├─ src/App.tsx.hbs
│  ├─ src/components/Counter.tsx.hbs
│  └─ README.md.hbs
├─ features/
│  ├─ router/               # 启用 router 时加入
│  └─ store/                # 启用 store 时加入
└─ overlays/
   └─ pnpm/                 # 选择 pnpm 时加入
```

`.hbs` 文件通过 Handlebars 渲染；其他文件原样复制。`_gitignore` 输出为 `.gitignore`。模板输出路径冲突或模板层缺失会直接报错。

## 源码结构

```text
src/
├─ bin/                         # 唯一可执行入口（shebang + run）
├─ index.ts                     # 公共导出，没有执行副作用
├─ bootstrap/                   # 组合根：连接用例、CLI 与基础设施
├─ cli/                         # 参数解析、命令分发、展示
│  ├─ parser/
│  ├─ commands/
│  └─ output/
├─ application/                 # InitProject 用例与 ports
│  ├─ ports/
│  └─ init-project/
├─ domain/                      # 纯领域模型与规则
│  ├─ project/
│  ├─ scaffold/
│  ├─ versions/
│  └─ package-manager/
├─ infrastructure/              # 外部适配器
│  ├─ prompts/                  # Clack
│  ├─ templates/                # Handlebars + 模板目录
│  ├─ filesystem/               # 暂存与写入
│  ├─ package-manager/          # 探测与 spawn 安装
│  └─ versions/                 # 读取内置清单
├─ shared/                      # CLI 错误类型
└─ config/versions.json         # 版本清单数据
```

每一层、每个子模块都通过自己的 `index.ts` 导出公开 API，外部模块从入口导入；`index.ts` 只做导出，不写业务逻辑。`bin/actview.ts` 是唯一执行 CLI 的入口，根 `src/index.ts` 只导出 `createCli` 等公共 API。

## 本地开发

```bash
pnpm --filter @actview/cli build
pnpm --filter @actview/cli test
pnpm --filter @actview/cli typecheck

# 直接运行构建产物
node ecosystem/cli/dist/bin/actview.js init my-app
```

也可以从仓库根运行：

```bash
pnpm build:packages
pnpm test
```
