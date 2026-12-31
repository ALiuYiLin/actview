# @actview/vitepress-plugin-mermaid

在 ActView VitePress 文档里用 `:::mermaid` 渲染 Mermaid 图表：**Ctrl/Cmd + 滚轮缩放、
拖动平移、重置、全屏查看、跟随明暗主题**。

- 包分两半：Node 侧的 markdown-it 插件（只输出占位标签）+ 浏览器侧的 ActView 组件
  （动态加载 mermaid 渲染 SVG）
- `mermaid` 只在组件挂载后动态 `import()`，不进入文档首屏包
- 服务端渲染输出源码 `<pre>` 占位，客户端渲染完成后替换为 SVG
- 通过 `env.imports` 自动注入页面 import，不需要全局组件注册

本包从 `vitepress-extension` 的 Vue 版 Mermaid 插件迁移为 ActView 运行时。

## 安装

```bash
pnpm add -D @actview/vitepress-plugin-mermaid
```

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// .vitepress/config.ts
import { defineConfig } from '@actview/vitepress'
import { mermaidPlugin } from '@actview/vitepress-plugin-mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(mermaidPlugin)
    }
  }
})
```

### 2. 引入样式

```ts
// .vitepress/theme/index.ts
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import '@actview/vitepress-plugin-mermaid/style.css'

const theme: Theme = {
  extends: DefaultTheme
}

export default theme
```

不需要 `app.component` / `app.use`。插件会请求页面编译器自动导入 `Mermaid` 组件。

### 3. 在 Markdown 里使用

````md
:::mermaid
graph TD
  A[开始] --> B{判断}
  B -->|是| C[结束]
  B -->|否| A
:::
````

容器内就是 mermaid 源码，原样交给组件渲染。

## 选项（`mermaidPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Mermaid'` | 生成的组件标签名，同时作为页面本地绑定名（必须是 PascalCase） |

## 组件属性（`Mermaid`）

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | 编码后的 mermaid 源码，组件内部自动 `decodeURIComponent` |

## 交互

| 操作 | 效果 |
| --- | --- |
| `Ctrl` / `Cmd` + 滚轮 | 以指针为中心缩放（0.4× ~ 5×） |
| 拖动 | 平移画布 |
| 「重置」 | 缩放与位移归位 |
| 「全屏」 | 全屏预览（`Esc`、关闭按钮或点遮罩关闭，打开时锁定页面滚动） |
| 切换明暗主题 | 自动重新渲染，颜色跟随主题 |

全屏遮罩通过 ActView 的 `Teleport` 挂到 `body`；打开时给 `body` 加
`mermaid-fullscreen-open` 并恢复进入前的 `overflow`。

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@actview/vitepress-plugin-mermaid` | Node（构建期） | `mermaidPlugin`、`MermaidPluginOptions`、`MarkdownItLike` |
| `@actview/vitepress-plugin-mermaid/runtime` | 浏览器 / SSR | `Mermaid`、`MermaidProps` |
| `@actview/vitepress-plugin-mermaid/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件注册 `mermaid_block` 块规则，捕获 `:::mermaid ... :::`，输出带 `code` 的占位节点
   （源码经 `encodeURIComponent` 编码进属性），并把导入请求写入 `env.imports`。
2. 页面编译器把请求提升为
   `import { Mermaid } from '@actview/vitepress-plugin-mermaid/runtime'`，并允许
   `<Mermaid>` 作为组件解析。
3. 组件在 `onMounted` 后动态 `import('mermaid')`，调用 `mermaid.render()` 得到 SVG，
   用 `dangerouslySetInnerHTML` 注入客户端 DOM；SSR 阶段只输出 `<pre><code>` 源码占位。
4. `MutationObserver` 监听 `<html class="dark">`，主题变化时以新主题重新渲染；组件卸载
   时清理 observer、keydown 监听、拖拽状态和定时 token。
5. 全屏遮罩用 `Teleport to="body"`，正常图表与全屏图表各自有独立 stage/ref。

## 与 Vue 参考版的差异

| 方面 | `@vitepress-extension/mermaid` | 本包 |
| --- | --- | --- |
| 组件运行时 | Vue 3.5（`h` + `Teleport`） | ActView（TSX + `Teleport`） |
| 组件注入 | 主题里 `app.use(createMermaidPlugin())` 全局注册 | 插件经 `env.imports` 自动注入 |
| 事件处理 | Vue 模板 / `h` 事件 | ActView JSX 原生事件，如 `onWheel`、`onPointerDown` |
| 渲染取消 | 全局 `renderCounter` 校验 token | 组件内 `renderToken` + 存活标记，互不干扰 |
| 全局注册函数 | `createMermaidPlugin` | 不提供；ActView VitePress 没有 `app.component` / `app.use` |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | mermaid 动态 import 或解析失败，看浏览器控制台；确认组件没有被同名局部实现覆盖 |
| 样式错乱 | 漏引入 `@actview/vitepress-plugin-mermaid/style.css` |
| `:::mermaid 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 图表在暗色下颜色不对 | 主题跟随基于 `<html class="dark">`，自定义暗色方案需同步该 class |
| 页面里出现 `unknown component <Mermaid>` | 页面编译器没有实现或没有读取 `env.imports` |
| 构建提示 mermaid chunk 超过 500kB | 正常现象：mermaid 是懒加载 chunk，不进入首屏 |

## 开发

```bash
pnpm --filter @actview/vitepress-plugin-mermaid typecheck
pnpm --filter @actview/vitepress-plugin-mermaid build
```

## 许可证

MIT
