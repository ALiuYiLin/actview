# @actview/vitepress-plugin-markmap

在 ActView VitePress 文档里用 `:::markmap` 把一段 **Markdown 大纲渲染成思维导图**：
拖动平移、滚轮缩放、点击节点折叠；右上角切换节点主题（`Classic` / `Cards` /
`Minimal`）与排布形状（`Tree` / `Two-sided` / `Org chart`），右下角工具栏提供缩放、
适配视图、全部展开、折叠级别下拉和全屏预览，颜色跟随明暗主题。

- 包分两半：Node 侧的 markdown-it 插件（只输出占位标签）+ 浏览器侧的 ActView 组件
- `@markmap/parse`、`@markmap/view`、`@markmap/render`、`@markmap/toolbar` 都是懒加载
- 服务端渲染输出源码 `<pre>` 占位，客户端就绪后 `fit()` 并隐藏占位
- 通过 `env.imports` 自动注入页面 import，不需要全局组件注册

本包从 `vitepress-extension` 的 Vue 版 Markmap 插件迁移为 ActView 运行时，并保留其
主题 / 布局切换、折叠级别与全屏能力。

## 安装

```bash
pnpm add -D @actview/vitepress-plugin-markmap
```

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// .vitepress/config.ts
import { defineConfig } from '@actview/vitepress'
import { markmapPlugin } from '@actview/vitepress-plugin-markmap'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(markmapPlugin)
    }
  }
})
```

### 2. 引入样式

```ts
// .vitepress/theme/index.ts
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import '@actview/vitepress-plugin-markmap/style.css'

const theme: Theme = {
  extends: DefaultTheme
}

export default theme
```

不需要 `app.component` / `app.use`。插件会请求页面编译器自动导入 `Markmap` 组件。

### 3. 在 Markdown 里使用

````md
:::markmap
# 项目
## 解析
- Markdown
- AST
## 渲染
- SVG
:::
````

标题层级与列表层级都会成为节点；容器内容不能为空。插件只去掉容器自身的公共缩进，
保留嵌套列表的相对缩进。

## 组件属性（`Markmap`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `code` | `string` | — | 编码后的 Markdown 大纲，组件内部自动 `decodeURIComponent` |
| `height` | `number \| string` | `420` | 画布高度，数字按 px 处理 |
| `toolbar` | `boolean` | `true` | 是否显示主题 / 形状选择与工具栏 |
| `foldLevel` / `fold-level` | `number` | — | 初始折叠层级；不传则全部展开 |
| `theme` | `'classic' \| 'cards' \| 'minimal'` | `'classic'` | 节点样式主题 |
| `layout` | `'tree' \| 'two-sided' \| 'org-chart'` | `'tree'` | 节点排布形状 |

容器本身只输出 `<Markmap code>`。要自定义其它属性，可以在页面 `<script>` 中显式导入
`Markmap` 再写 JSX：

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

## 选项（`markmapPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Markmap'` | 生成的组件标签名，同时作为页面本地绑定名（必须是 PascalCase） |

## 交互

| 操作 | 效果 |
| --- | --- |
| 拖动 | 平移画布 |
| 滚轮 / 缩放按钮 | 缩放 |
| 点击节点圆点 | 折叠 / 展开该分支 |
| 工具栏 `Zoom in` / `Zoom out` | 放大 / 缩小 |
| 工具栏 `Fit to view` | 重新 `fit()` 到容器 |
| 工具栏 `Expand all` | 展开所有被折叠分支；没有折叠节点时禁用 |
| 工具栏 `Level` 下拉 | 一键折叠到第 N 级；根节点为第 0 级 |
| 工具栏全屏图标 | 进入 / 退出全屏；也支持 `Esc`，并恢复页面滚动与焦点 |
| 右上角「主题」 | 切换 Classic / Cards / Minimal 节点样式 |
| 右上角「形状」 | 切换 Tree / Two-sided / Org chart 布局 |
| 切换明暗主题 | 以新配色重建实例，保留当前主题、形状选择与全屏状态 |

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@actview/vitepress-plugin-markmap` | Node（构建期） | `markmapPlugin`、`MarkmapPluginOptions`、`MarkdownItLike` |
| `@actview/vitepress-plugin-markmap/runtime` | 浏览器 / SSR | `Markmap`、`MarkmapProps`、`MarkmapThemeName`、`MarkmapLayoutName` |
| `@actview/vitepress-plugin-markmap/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件注册 `markmap_block` 块规则，捕获 `:::markmap ... :::`，只去掉容器自身缩进，
   输出 `<Markmap code>` 并写入 `env.imports`。
2. 组件在 `onMounted` 后并行加载 `@markmap/parse`、`@markmap/view`、`@markmap/render`，
   需要工具栏时再加载 `@markmap/toolbar`；`parse()` 得到树后 `Markmap.create()` 渲染。
3. 下一帧 `fit()` 并标记就绪，隐藏源码占位；工具栏复用官方
   `zoom-in` / `zoom-out` / `fit` / `expand-all` / `fold-level`，并追加全屏按钮。
4. 右上角主题 / 形状选择由组件渲染，点击后把内置主题与布局传给 `setOptions()` 原地切换
   并重新 `fit()`，不清空折叠状态。
5. 全屏使用当前 DOM 节点上的 `position: fixed` 覆盖视口，而不是移动节点。这样 SVG 和
   markmap 实例在进入 / 退出全屏时保持不变（ActView 的 `Teleport` 没有 `disabled`
   语义，移动节点会重建 SVG）。全屏时锁定页面滚动、把焦点移入对话框，退出 / 卸载时恢复。
6. 明暗配色、源码、`toolbar`、`foldLevel` 或外部传入的 `theme` / `layout` 变化时通过
   `buildToken` 防竞态并重建；卸载时 `destroy()` 并清空 SVG / 工具栏。

## 与 Vue 参考版的差异

| 方面 | `@vitepress-extension/markmap` | 本包 |
| --- | --- | --- |
| 组件运行时 | Vue 3.5（`h` + `Teleport`） | ActView（TSX） |
| 组件注入 | 主题里 `app.use(createMarkmapPlugin())` 全局注册 | 插件经 `env.imports` 自动注入 |
| 全屏 | `Teleport` + `disabled` 切换 | 当前 DOM 内固定定位覆盖视口 |
| 属性读取 | Vue props 声明与 camelCase | 同时读取 camelCase 与 kebab-case，兼容插件输出 |
| 全局注册函数 | `createMarkmapPlugin` | 不提供；ActView VitePress 没有 `app.component` / `app.use` |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 动态 import 失败，看控制台；确认 `@markmap/*` 依赖已安装 |
| 样式缺失或工具栏错位 | 漏引入 `@actview/vitepress-plugin-markmap/style.css` |
| `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲，至少写一个标题或列表 |
| `:::markmap 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 高度为 0 / 不显示 | 容器高度为 0，或曾被 `display:none` 隐藏 |
| 页面里出现 `unknown component <Markmap>` | 页面编译器没有实现或没有读取 `env.imports` |
| 全屏后被祖先元素裁切 | 固定定位会受带 `transform` / `filter` 的祖先影响；把 Markmap 放在文档正文层 |

## 开发

```bash
pnpm --filter @actview/vitepress-plugin-markmap typecheck
pnpm --filter @actview/vitepress-plugin-markmap build
```

## 许可证

MIT
