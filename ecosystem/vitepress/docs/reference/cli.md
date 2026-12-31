---
description: ActView VitePress CLI 命令参考，包括 dev、build、preview 和 init。
---

# 命令行接口 {#command-line-interface}

CLI 命令名是 `vitepress-actview`。

## `vitepress-actview dev`

使用指定目录作为根目录启动开发服务器，默认使用当前目录：

```sh
# 从当前目录启动，省略 `dev`
vitepress-actview

# 从子目录启动
vitepress-actview dev [root]
```

### 选项 {#dev-options}

| 选项 | 说明 |
| --- | --- |
| `--open [path]` | 启动时打开浏览器（`boolean \| string`） |
| `--port <port>` | 指定端口（`number`） |
| `--base <path>` | public base URL，默认 `/` |
| `--cors` | 启用 CORS |
| `--strictPort` | 端口已被占用时退出 |
| `--force` | 强制忽略缓存并重新优化依赖 |

## `vitepress-actview build`

构建生产站点：

```sh
vitepress-actview build [root]
```

### 选项 {#build-options}

| 选项 | 说明 |
| --- | --- |
| `--mpa` | MPA（多页应用）模式构建（实验性） |
| `--base <path>` | public base URL，默认 `/` |
| `--target <target>` | 构建目标 |
| `--outDir <dir>` | 输出目录，默认 `.vitepress/dist` |
| `--assetsInlineLimit <number>` | 静态资源 base64 内联阈值（字节） |

## `vitepress-actview preview`

本地预览生产版本：

```sh
vitepress-actview preview [root]
```

### 选项 {#preview-options}

| 选项 | 说明 |
| --- | --- |
| `--base <path>` | public base URL |
| `--port <port>` | 预览端口，默认 `4173` |

## `vitepress-actview serve`

`preview` 的别名，提供相同的静态预览服务。

## `vitepress-actview init`

在当前目录或指定目录启动[安装向导](../guide/getting-started#setup-wizard)：

```sh
vitepress-actview init [root]
```

向导会生成配置文件、主题模板和示例 Markdown，并可选择把 `docs:dev`、`docs:build`、
`docs:preview` 脚本写入 `package.json`。它不会自动安装依赖；请先在项目中安装
`@actview/vitepress`、`actview` 和 `@actview/jsx`。
