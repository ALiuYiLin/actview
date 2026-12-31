---
description: 为 ActView VitePress 站点安装 Demo、Mermaid 与 Markmap 三个独立的 Markdown 插件：示例块、图表与思维导图。
outline: deep
---

# Markdown 插件：Demo、Mermaid 与 Markmap {#markdown-plugins}

::: warning 这些插件需要自行安装
`@actview/vitepress-plugin-demo`、`@actview/vitepress-plugin-mermaid` 和
`@actview/vitepress-plugin-markmap` 是**独立的配套包**，不是 ActView VitePress
内置的 Markdown 扩展。需要先安装、再在站点配置里注册，插件才会生效。

内置的 Markdown 扩展（容器、代码组、高亮、锚点等）见
[Markdown 扩展](./markdown)。
:::

三个插件分别做三件事：

- **Demo**：`:::demo` 读取示例组件文件，渲染示例、描述、可折叠源码与复制按钮。
- **Mermaid**：`:::mermaid` 把 Mermaid 代码块渲染成可缩放、可拖动、可全屏的图表。
- **Markmap**：`:::markmap` 把 Markdown 大纲渲染成可缩放、可折叠的思维导图。

## 安装 {#install}

```bash
pnpm add -D @actview/vitepress-plugin-demo @actview/vitepress-plugin-mermaid @actview/vitepress-plugin-markmap
```

## 配置 {#setup}

在站点配置的 `markdown.config` 里注册插件：

```ts
// .vitepress/config.ts
import { defineConfig } from '@actview/vitepress'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { markmapPlugin } from '@actview/vitepress-plugin-markmap'
import { mermaidPlugin } from '@actview/vitepress-plugin-mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(demoPlugin, {
        // 示例源码目录，相对 process.cwd()
        examplesDir: 'examples'
      })
      md.use(mermaidPlugin)
      md.use(markmapPlugin)
    }
  }
})
```

插件通过 `env.imports` 把组件导入注入页面模块，**不需要**再手写
`<script setup>` 或做全局组件注册。ActView VitePress 没有 Vue 的
`app.component` / `app.use`，因此这三个包也不提供 `create*Plugin` 注册函数。

还需要在主题入口引入默认样式：

```ts
// .vitepress/theme/index.ts
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'

import '@actview/vitepress-plugin-demo/style.css'
import '@actview/vitepress-plugin-mermaid/style.css'
import '@actview/vitepress-plugin-markmap/style.css'

const theme: Theme = {
  extends: DefaultTheme
}

export default theme
```

## Demo 示例块 {#demo}

### 准备示例组件 {#demo-example}

在 `examples/demo/counter.tsx` 放一个普通的 ActView 组件：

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

示例组件可以正常使用 ActView 状态、生命周期和 JSX。示例本身会在 SSR 阶段渲染，
事件与响应式状态在客户端接管。

### 注册示例组件 {#demo-registry}

包本身不知道你的示例目录，所以要在主题入口用 `configureDemo` 注册一次：

```ts
// .vitepress/theme/index.ts
import {
  configureDemo,
  type DemoModule
} from '@actview/vitepress-plugin-demo/runtime'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.tsx', { eager: true }),
  { dir: 'examples' }
)
```

`import.meta.glob` 的路径相对主题入口文件；`dir` 要和 `examplesDir` 的最后一段
一致，用于把 glob 路径归一化成 `demo/counter` 这样的示例 key。

注册后 `:::demo` 会自动导入 `Demo` 组件，页面里不需要再写 `<script>`。
需要多个示例目录、或想使用独立注册表时，仍可以用 `createDemo` 创建自己的
`Demo` 组件；页面显式导入同名组件时以显式导入为准。

### 使用 {#demo-usage}

```md
:::demo 一个计数器，点击按钮会增加计数，展开源码可以看到 `examples/demo/counter.tsx`
demo/counter
:::
```

第一行是描述，第二行是 `examplesDir` 下的示例路径（不带扩展名），`:::` 结束。
描述支持 Markdown，例如上面示例里的行内代码。

实际效果：

:::demo 一个计数器，点击按钮会增加计数，展开源码可以看到 `examples/demo/counter.tsx`
demo/counter
:::

::: tip 路径规则
`demo/counter` 会解析到 `examplesDir/demo/counter.tsx`（默认
`examples/demo/counter.tsx`）。文件不存在时构建会直接报错，并给出解析后的
绝对路径。`examplesDir` 默认相对 `process.cwd()`，也可以传绝对路径。
:::

### 描述与源码 {#demo-output}

- 描述由 Markdown 渲染后输出在示例块之前，静态 HTML 中就已经包含完整描述。
- 示例路径段落会被替换成 `tsx` 代码 fence，源码继续交给 Shiki 高亮与复制流程。
- 工具栏提供复制源码、展开 / 收起源码；示例未在 `configureDemo` 中注册时显示
  “未找到示例组件：路径”。
- 示例默认使用 `.tsx` 扩展名与 `tsx` 高亮语法，可以用 `extension`、`codeLang`
  配置修改。

## Mermaid 图表 {#mermaid}

### 组件自动导入 {#mermaid-import}

`:::mermaid` 渲染时会把
`import { Mermaid } from '@actview/vitepress-plugin-mermaid/runtime'`
注入页面模块，页面里不需要手写 `<script>`。

如果页面已经有同名导入（例如自定义的 `Mermaid` 包装组件），显式导入优先，
插件不会重复注入。

### 使用 {#mermaid-usage}

```md
:::mermaid
graph TD
  A[Markdown] --> B[Mermaid 组件]
  B --> C[SVG]
:::
```

实际效果：

:::mermaid
graph TD
  A[Markdown] --> B[Mermaid 组件]
  B --> C[SVG]
:::

图表支持 `Ctrl` / `Cmd` + 滚轮缩放、拖动平移、重置、全屏查看；切换明暗主题时会
自动按新主题重新渲染。`mermaid` 只在组件挂载后动态 `import()`，不进入文档首屏包；
SSR 输出源码 `<pre>` 占位，客户端渲染完成后替换为 SVG。

## Markmap 思维导图 {#markmap}

### 组件自动导入 {#markmap-import}

`:::markmap` 渲染时会把
`import { Markmap } from '@actview/vitepress-plugin-markmap/runtime'`
注入页面模块，页面里不需要手写 `<script>`。

如果页面已经有同名导入（例如自定义的 `Markmap` 包装组件），显式导入优先，
插件不会重复注入。

### 使用 {#markmap-usage}

```md
:::markmap
# ActView VitePress
## 编译
- Markdown
- JSX 区域识别
## 渲染
- ActView 组件
- SSR
:::
```

实际效果：

:::markmap
# ActView VitePress
## 编译
- Markdown
- JSX 区域识别
## 渲染
- ActView 组件
- SSR
:::

容器只去掉自身公共缩进，嵌套列表的相对缩进会保留，因此多级大纲可以正确成为
多级节点。容器内容不能为空。

Markmap 支持拖动平移、滚轮缩放、点击节点折叠；右下角工具栏提供缩放、适配视图、
展开全部与折叠级别下拉，另外附带全屏预览按钮。右上角可以切换节点主题
（`Classic` / `Cards` / `Minimal`）与排布形状（`Tree` / `Two-sided` /
`Org chart`），颜色会跟随站点明暗主题切换。

### 直接使用 Markmap 组件 {#markmap-component}

如果需要在页面里自定义属性，可以在 `<script>` 中显式导入 `Markmap`，并传入
`code`（`encodeURIComponent` 后的 Markdown 大纲）：

```md
<script setup>
import { Markmap } from '@actview/vitepress-plugin-markmap/runtime'
</script>

<Markmap
  code="%23%20Root%0A-%20Child"
  height={600}
  toolbar={true}
  fold-level={2}
  theme="cards"
  layout="two-sided"
/>
```

`height` 默认 `420`（数字按 px 处理），`toolbar` 默认 `true`，`foldLevel`
默认不限制层级；`theme` 默认 `classic`，`layout` 默认 `tree`。

全屏通过当前 DOM 节点上的固定定位覆盖视口，不移动节点。这样 SVG 和 markmap
实例在进入 / 退出全屏时保持不变；全屏时锁定页面滚动，支持 `Esc` 退出并恢复焦点。

## 选项 {#options}

### `demoPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `examplesDir` | `string` | `'examples'` | 示例源码目录，相对 `process.cwd()`，也可传绝对路径 |
| `extension` | `string` | `'.tsx'` | 示例文件扩展名 |
| `componentName` | `string` | `'Demo'` | 生成的组件标签名（PascalCase），同时作为页面本地绑定名 |
| `codeLang` | `string` | `'tsx'` | 源码代码块语言，决定 Shiki 高亮语法 |

### `mermaidPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Mermaid'` | 生成的组件标签名（PascalCase），同时作为页面本地绑定名 |

### `markmapPlugin`

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Markmap'` | 生成的组件标签名（PascalCase），同时作为页面本地绑定名 |

### `Demo` 组件属性

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `path` | `string` | 示例路径（插件写入） |
| `rawSource` / `raw-source` | `string` | 编码后的源码，用于复制（插件写入） |
| `description` | `string` | 编码后的描述 HTML（手写 JSX 时使用） |
| `components` | `Record<string, Component>` | 覆盖默认注册表 |

### `Markmap` 组件属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `code` | `string` | — | 编码后的 Markdown 大纲，组件内部自动 `decodeURIComponent` |
| `height` | `number \| string` | `420` | 画布高度，数字按 px 处理 |
| `toolbar` | `boolean` | `true` | 是否显示主题 / 形状选择与工具栏 |
| `foldLevel` / `fold-level` | `number` | — | 初始折叠层级；不传则全部展开 |
| `theme` | `'classic' \| 'cards' \| 'minimal'` | `'classic'` | 节点样式主题 |
| `layout` | `'tree' \| 'two-sided' \| 'org-chart'` | `'tree'` | 节点排布形状 |

### `Mermaid` 组件属性

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | 编码后的 Mermaid 源码，组件内部自动 `decodeURIComponent` |

## 与 Vue 参考版的差异 {#differences}

| 方面 | Vue 参考包（`@vitepress-extension/*`） | ActView 版（`@actview/vitepress-plugin-*`） |
| --- | --- | --- |
| 组件运行时 | Vue 3（`defineComponent` + `h` / 模板） | ActView `defineComponent` + TSX |
| 组件注入 | 主题里 `app.use(create*Plugin())` 全局注册 | 插件经 `env.imports` 自动注入页面 import |
| 空页面脚本 | 组件注册是全局的，页面不需要 script | 页面也不需要 script；编译器会提升插件 import |
| 同名组件覆盖 | 全局注册与页面显式导入的优先级由 Vue 解析 | 页面已有的同名 import / 声明优先，插件不重复注入 |
| 示例默认扩展名 | `.vue` / `vue` 高亮 | `.tsx` / `tsx` 高亮（均可配置） |
| Markmap 全屏 | `Teleport` + `disabled` 切换 | 同一 DOM 内固定定位，避免移动节点重建实例 |
| Demo 描述 | 组件内 `v-html` | Node 插件直接输出渲染后的描述 HTML，静态页面可见 |

## 常见问题 {#troubleshooting}

| 现象 | 原因 / 解决 |
| --- | --- |
| `:::demo 找不到示例文件：...` | 路径写错，或 `examplesDir` 不是相对 `process.cwd()` 的正确路径 |
| 示例区域显示“未找到示例组件” | 主题入口没有调用 `configureDemo`，`import.meta.glob` 的路径或 `dir` 不匹配，或示例没有默认导出 |
| `:::demo` 的源码没有高亮 | `codeLang` 配置成了 Shiki 不支持的语言；默认是 `tsx` |
| Mermaid 不渲染 | 没有引入 `@actview/vitepress-plugin-mermaid/style.css`，或页面覆盖了同名 `Mermaid` 组件但实现不兼容；再看控制台里的 mermaid 解析错误 |
| Markmap 不渲染 | 没有引入 `@actview/vitepress-plugin-markmap/style.css`，或页面覆盖了同名 `Markmap` 组件但实现不兼容 |
| Markmap 显示 `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲；至少写一个标题或列表 |
| Markmap 高度为 0 / 不显示 | 容器高度为 0，或曾被 `display:none` 隐藏 |
| 样式缺失 | 主题入口漏了三个包的 `style.css` |
| 切换主题后图表颜色不变 | 主题跟随基于 `<html class="dark">`；自定义深色方案需同步这个 class |
| 页面里的自定义 `Mermaid` / `Markmap` 不生效 | 页面已有同名导入时优先使用页面绑定；确认自定义组件接受插件传入的 `code` 属性 |
