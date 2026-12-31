# @actview/vitepress-plugin-demo

在 ActView VitePress 文档里渲染**实时示例**：示例组件、Markdown 描述、可折叠源码与复制按钮。

`:::demo` 容器读取示例组件文件，把组件渲染出来，同时把它的源码交给 Markdown 的
Shiki 高亮 / 复制流程处理。

- 包分两半：Node 侧的 markdown-it 插件（读文件、生成占位标签）+ 浏览器侧的
  ActView TSX 组件（渲染示例、描述、源码工具栏）
- 服务端渲染安全：示例组件正常 SSR，交互在客户端接管
- 示例默认是 `.tsx`，源码默认按 `tsx` 语法高亮
- 通过 `env.imports` 自动注入页面 import，不需要全局组件注册

本包从 `vitepress-extension` 的 Vue 版示例插件迁移为 ActView 运行时，包名与 API
已按 ActView 生态调整。

## 安装

```bash
pnpm add -D @actview/vitepress-plugin-demo
```

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// .vitepress/config.ts
import { defineConfig } from '@actview/vitepress'
import { demoPlugin } from '@actview/vitepress-plugin-demo'

export default defineConfig({
  markdown: {
    config(md) {
      // 相对 process.cwd()，也可以传绝对路径
      md.use(demoPlugin, { examplesDir: 'examples' })
    }
  }
})
```

### 2. 注册示例组件与样式

```ts
// .vitepress/theme/index.ts
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import {
  configureDemo,
  type DemoModule
} from '@actview/vitepress-plugin-demo/runtime'
import '@actview/vitepress-plugin-demo/style.css'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true })
)

const theme: Theme = {
  extends: DefaultTheme
}

export default theme
```

`configureDemo` 的第二个参数可以传 `{ dir: 'examples' }`，用于把 glob 路径归一化成
`demo/counter`；默认值就是 `examples`，需要和 `examplesDir` 的最后一段保持一致。

### 3. 写示例组件

```tsx
// examples/demo/counter.tsx
import { defineComponent, ref } from 'actview'

export default defineComponent(function Counter() {
  const count = ref(0)

  return () => (
    <button type="button" onClick={() => count.value++}>
      点击计数：{count.value}
    </button>
  )
})
```

示例组件必须有 `default` 导出，可以是 `defineComponent` 产物或组件函数。

### 4. 在 Markdown 里使用

```md
:::demo 一个计数器，展开源码可以看到实现
demo/counter
:::
```

第一行 `:::demo` 后面是描述（支持 Markdown），第二行是 `examplesDir` 下的示例路径
（**不带扩展名**），`:::` 结束容器。

## 选项（`demoPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `examplesDir` | `string` | `'examples'` | 示例目录，相对 `process.cwd()`，也可传绝对路径 |
| `extension` | `string` | `'.tsx'` | 示例文件扩展名 |
| `componentName` | `string` | `'Demo'` | 生成的组件标签名，同时作为页面本地绑定名（必须是 PascalCase） |
| `codeLang` | `string` | `'tsx'` | 源码代码块语言，决定 Shiki 高亮语法 |

## 组件属性（`Demo`）

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `path` | `string` | 示例路径（插件写入） |
| `rawSource` / `raw-source` | `string` | 编码后的源码，用于复制（插件写入） |
| `description` | `string` | 编码后的描述 HTML；插件会直接输出描述块，手写 JSX 时仍可用此属性 |
| `components` | `Record<string, Component>` | 覆盖默认注册表（`createDemo` 使用） |
| `children` | `any` | `:::demo` 容器里的源码 fence |

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@actview/vitepress-plugin-demo` | Node（构建期） | `demoPlugin`、`DemoPluginOptions`、`MarkdownItLike` |
| `@actview/vitepress-plugin-demo/runtime` | 浏览器 / SSR | `Demo`、`configureDemo`、`createDemo`、`getDemoRegistry`、`DemoProps`、`DemoModule`、`DemoRegistryOptions` |
| `@actview/vitepress-plugin-demo/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件用 `markdown-it-container` 捕获 `:::demo`，把容器内第一段内容当作示例路径并读取文件。
2. 把路径段落替换成 `tsx` fence（源码进入正常高亮 / 复制流程），并在容器 token 上记录
   `sourceFile` / `rawSource`。
3. 容器渲染时把描述通过 `md.render()` 渲染为 `.demo-block__desc`，并输出
   `<Demo path raw-source>`；组件内源码 fence 成为其 children。
4. 插件在 `env.imports` 中请求
   `{ name: componentName, as: 'Demo', from: '@actview/vitepress-plugin-demo/runtime' }`；
   页面编译器把它提升为模块顶层 import，并把组件名标记为可解析 JSX 组件。
5. `Demo` 从 `configureDemo` 注册表里按 `path` 取组件渲染；工具栏提供复制与源码展开 / 收起。
6. 描述由 Node 侧直接输出，静态 HTML 无需客户端 JavaScript 就能看到完整内容；示例组件正常 SSR。

## 与 Vue 参考版的差异

| 方面 | `@vitepress-extension/demo` | 本包 |
| --- | --- | --- |
| 组件运行时 | Vue 3.5（`defineComponent` + `h`） | ActView（`defineComponent` + TSX） |
| 组件注入 | 主题里 `app.use(createDemoPlugin())` 全局注册 | 插件经 `env.imports` 自动注入 |
| 页面脚本 | 依赖全局注册 | 页面不需要 `<script>` |
| 示例扩展名 / 高亮 | `.vue` / `vue` | `.tsx` / `tsx`（均可配置） |
| 描述 | 组件内 `v-html` | Node 插件直接输出渲染后的 HTML，静态页面可见 |
| 全局注册函数 | `createDemoPlugin` | 不提供；ActView VitePress 没有 `app.component` / `app.use` |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 构建报 `:::demo 找不到示例文件：...` | 路径写错（不含扩展名），或 `examplesDir` 不是相对 `process.cwd()` 的正确路径 |
| 示例区域显示「未找到示例组件」 | 主题入口没调用 `configureDemo`、glob 路径或 `dir` 不匹配，或示例没有默认导出 |
| 页面里出现 `unknown component <Demo>` | 插件已启用但页面编译结果没有进入 `env.imports` 注入流程，确认页面编译器支持 `MarkdownImport` |
| `:::demo 示例路径不合法` | 路径含空格、`@` 等字符；只允许字母、数字、`_`、`.`、`/`、`-` |
| 展开源码时「收起代码」按钮不消失 | 样式没引入，或自定义样式覆盖了 `[hidden]` 规则 |
| 描述里的 Markdown 没生效 | 描述只能使用 Markdown 语法；插件会在 Node 侧渲染它，不需要手写 HTML |

## 开发

```bash
pnpm --filter @actview/vitepress-plugin-demo typecheck
pnpm --filter @actview/vitepress-plugin-demo build
```

## 许可证

MIT
