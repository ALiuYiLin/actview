---
description: 快速上手 ActView VitePress。了解如何安装、创建项目结构并开始开发你的文档站点。
---

# 快速开始 {#getting-started}

## 安装 {#installation}

### 前置准备 {#prerequisites}

- [Node.js](https://nodejs.org/) 22 及以上版本。
- 可以访问命令行界面的终端。
- 支持 [Markdown](https://en.wikipedia.org/wiki/Markdown) 语法的编辑器；推荐 VSCode 及 TypeScript / TSX 工具链。

ActView VitePress 可以单独使用，也可以安装到现有项目中。

::: code-group

```sh [npm]
$ npm add -D @actview/vitepress
```

```sh [pnpm]
$ pnpm add -D @actview/vitepress actview @actview/jsx
```

```sh [yarn]
$ yarn add -D @actview/vitepress actview @actview/jsx
```

```sh [bun]
$ bun add -D @actview/vitepress actview @actview/jsx
```

:::

::: tip ActView 作为依赖

`actview` 和 `@actview/jsx` 是本包的**必需 peerDependencies**。站点运行时（hydration）
以及 Markdown 页面编译产物的 JSX runtime 都需要它们。

- **npm（≥ 7）**：安装本包时会自动安装 peer，上面一条命令即可。
- **pnpm / yarn / bun**：在严格依赖模式下需要显式安装：
  `pnpm add -D @actview/vitepress actview @actview/jsx`。
- `vitepress-actview init` 负责生成项目结构和 npm 脚本，不会自动修改依赖；请先按上面的命令安装依赖。

:::

::: tip 注意

本包仅支持 ESM。不要使用 `require()` 导入它，并确保 `package.json` 包含
`"type": "module"`，或者使用 `.mjs` / `.mts` 配置文件。
更多详情请参考 [Vite 故障排除指南](http://vite.dev/guide/troubleshooting.html#this-package-is-esm-only)。

:::

### 安装向导 {#setup-wizard}

安装后，通过以下命令启动设置向导：

::: code-group

```sh [npm]
$ npx vitepress-actview init
```

```sh [pnpm]
$ pnpm vitepress-actview init
```

```sh [yarn]
$ yarn vitepress-actview init
```

```sh [bun]
$ bun vitepress-actview init
```

:::

向导会询问几个简单的问题：

<<< @/snippets/init.ansi

## 文件结构 {#file-structure}

如果正在构建一个独立站点，可以在当前目录（`./`）中搭建；如果在现有项目中，建议将文档站放在
嵌套目录（例如 `./docs`）中，与其余源码分开。

假设选择在 `./docs` 中搭建项目，生成的文件结构应该是这样的：

```
.
├─ docs
│  ├─ .vitepress
│  │  └─ config.js
│  ├─ api-examples.md
│  ├─ markdown-examples.md
│  └─ index.md
└─ package.json
```

`docs` 目录是文档站的项目**根目录**。`.vitepress` 目录是配置文件、开发服务器缓存、构建输出
和可选主题自定义代码的位置。

::: tip
默认情况下，ActView VitePress 将开发服务器缓存存储在 `.vitepress/cache` 中，将生产构建输出
存储在 `.vitepress/dist` 中。如果使用 Git，应该将它们添加到 `.gitignore`。也可以手动
[配置](../reference/site-config#srcdir)这些位置。
:::

### 配置文件 {#the-config-file}

配置文件（`.vitepress/config.js` 或 `.ts`）可以自定义站点的各个方面，最基本的选项是站点标题和描述：

```js [.vitepress/config.js]
export default {
  // 站点级选项
  title: 'My Docs',
  description: 'Just playing around.',

  themeConfig: {
    // 主题级选项
  }
}
```

还可以通过 `themeConfig` 选项配置主题的行为。有关所有配置选项的完整详细信息，请参见
[配置参考](../reference/site-config)。

### 源文件 {#source-files}

`.vitepress` 目录之外的 Markdown 文件被视为**源文件**。

ActView VitePress 使用**基于文件的路由**：每个 `.md` 文件将在相同路径编译成 `.html` 文件。
例如，`index.md` 会被编译成 `index.html`，可以在站点根路径 `/` 访问。

它还支持生成简洁 URL、重写路径和动态生成页面。这些将在[路由指南](./routing)中介绍。

## 启动并运行 {#up-and-running}

安装向导会向 `package.json` 写入以下脚本：

```json [package.json]
{
  ...
  "scripts": {
    "docs:dev": "vitepress-actview dev docs",
    "docs:build": "vitepress-actview build docs",
    "docs:preview": "vitepress-actview preview docs"
  },
  ...
}
```

`docs:dev` 脚本将启动具有即时热更新的本地开发服务器：

::: code-group

```sh [npm]
$ npm run docs:dev
```

```sh [pnpm]
$ pnpm run docs:dev
```

```sh [yarn]
$ yarn docs:dev
```

```sh [bun]
$ bun run docs:dev
```

:::

除了 npm 脚本，还可以直接调用 CLI：

::: code-group

```sh [npm]
$ npx vitepress-actview dev docs
```

```sh [pnpm]
$ pnpm vitepress-actview dev docs
```

```sh [yarn]
$ yarn vitepress-actview dev docs
```

```sh [bun]
$ bun vitepress-actview dev docs
```

:::

更多命令行用法请参见 [CLI 参考](../reference/cli)。

开发服务默认运行在 `http://localhost:5173`。在浏览器中访问该 URL 即可查看新站点。

## 下一步 {#what-s-next}

- 了解 Markdown 文件如何映射到 HTML，请继续阅读[路由指南](./routing)。
- 了解如何在页面中写内容、组件与表达式，请阅读[在 Markdown 中使用 ActView](./using-actview)
  和 [Markdown 扩展](./markdown)。
- 探索默认文档主题提供的功能，请查看[默认主题配置参考](../reference/default-theme-config)。
- 如果进一步自定义站点外观，参见[扩展默认主题](./extending-default-theme)或
  [构建自定义主题](./custom-theme)。
- 文档成形后，务必阅读[部署指南](./deploy)。
