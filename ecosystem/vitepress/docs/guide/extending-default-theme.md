---
outline: deep
description: 通过自定义 CSS、主题组件和 Layout 具名 props 来扩展 ActView VitePress 默认主题。
---

# 扩展默认主题 {#extending-the-default-theme}

默认主题已经针对文档站做了优化，也可以在不完全重写布局的情况下定制。完整配置项见
[默认主题配置](../reference/default-theme-config)。

常见的高级自定义场景：

1. 调整 CSS 样式或覆盖主题变量。
2. 替换默认字体。
3. 通过自定义 Layout 把内容注入默认主题的特定位置。

开始前请先阅读[自定义主题](./custom-theme)了解主题入口和 `Theme` 接口。

## 自定义 CSS {#customizing-css}

默认主题的样式以 CSS 变量为主。在主题入口导入自定义 CSS 并覆盖变量即可：

```ts [.vitepress/theme/index.ts]
import DefaultTheme from '@actview/vitepress/theme'
import './custom.css'

export default DefaultTheme
```

```css
/* .vitepress/theme/custom.css */
:root {
  --vp-c-brand-1: #646cff;
  --vp-c-brand-2: #747bff;
}
```

主题变量定义在默认主题源码的 `styles/vars.css`。组件级样式使用 `*.scoped.css` 和
`@10coding/jsx-scoped`，ActView 组件通过 `scopedId` 把父级 scope 属性绑定到自身根元素。

## 使用自定义字体 {#using-different-fonts}

默认主题使用 Inter，并打包进产物。如果不想打包 Inter，可以从
`@actview/vitepress/theme-without-fonts` 导入主题：

```ts [.vitepress/theme/index.ts]
import Theme from '@actview/vitepress/theme-without-fonts'
import './my-fonts.css'

export default Theme
```

```css
/* .vitepress/theme/my-fonts.css */
:root {
  --vp-font-family-base: 'My Font', sans-serif;
  --vp-font-family-mono: 'My Mono', monospace;
}
```

如果使用团队页等默认主题组件，也请从 `@actview/vitepress/theme-without-fonts` 导入它们。

本地 `@font-face` 文件会作为资源放进 `.vitepress/dist/assets`（带哈希文件名）。需要预加载时，
使用 [`transformHead`](../reference/site-config#transformhead) 构建钩子：

```js [.vitepress/config.js]
export default {
  transformHead({ assets }) {
    const myFontFile = assets.find((file) => /font-name\.[\w-]+\.woff2/.test(file))
    if (myFontFile) {
      return [
        [
          'link',
          {
            rel: 'preload',
            href: myFontFile,
            as: 'font',
            type: 'font/woff2',
            crossorigin: ''
          }
        ]
      ]
    }
  }
}
```

## Markdown 中的组件 {#markdown-components}

当前没有全局组件注册机制。在 Markdown 页面中使用的组件，需要在页面 `<script>` 中显式导入：

```md
<script setup>
import { VPBadge } from '@actview/vitepress/theme'
</script>

<VPBadge type="tip" text="new" />
```

默认主题导出的 `VPBadge`、`VPButton`、`VPTeamMembers` 等组件都可以通过
`@actview/vitepress/theme` 显式导入。详情见[在 Markdown 中使用 ActView](./using-actview)。

## Layout 具名 props {#layout-slots}

默认主题的 `Layout`（通过默认主题导出的 `Layout` 属性访问）支持一组具名 props，用于在
默认 DOM 结构内部注入内容。props 名称使用 camelCase，值为 ActView 的 JSX 节点：

```tsx [.vitepress/theme/MyLayout.tsx]
import { defineComponent } from 'actview'
import DefaultTheme from '@actview/vitepress/theme'

export default defineComponent(function MyLayout() {
  const BaseLayout = DefaultTheme.Layout!

  return () => (
    <BaseLayout
      asideOutlineBefore={<div class="outline-tip">自定义大纲提示</div>}
      navBarContentAfter={<a href="https://github.com/actview/actview">GitHub</a>}
      layoutBottom={<footer>全站页脚</footer>}
    />
  )
})
```

在主题入口中扩展默认主题：

```ts [.vitepress/theme/index.ts]
import type { Theme } from '@actview/vitepress'
import DefaultTheme from '@actview/vitepress/theme'
import MyLayout from './MyLayout'

const theme: Theme = {
  extends: DefaultTheme,
  Layout: MyLayout
}

export default theme
```

### 可用的挂载点 {#layout-slot-props}

| Layout prop | 挂载位置 |
| --- | --- |
| `layoutTop` / `layoutBottom` | `.Layout` 根首/末（全站最外层） |
| `navBarTitleBefore` / `navBarTitleAfter` | 顶栏站点标题前后 |
| `navBarContentBefore` / `navBarContentAfter` | 顶栏 content-body 前后 |
| `navScreenContentBefore` / `navScreenContentAfter` | 移动端全屏导航容器前后 |
| `sidebarNavBefore` / `sidebarNavAfter` | 侧栏 `<nav>` 前后 |
| `pageTop` / `pageBottom` | `layout: page` 页面前后 |
| `docTop` / `docBottom` | 文档正文 `.content-container` 首/末 |
| `docBefore` / `docAfter` | 文档正文 `.doc` 根首/末 |
| `docFooterBefore` | 文档页脚前 |
| `asideTop` / `asideBottom` | 右侧栏根首/末 |
| `asideOutlineBefore` / `asideOutlineAfter` | 右侧栏大纲前后 |
| `asideAdsBefore` / `asideAdsAfter` | 右侧栏广告区前后 |
| `homeHeroBefore` / `homeHeroAfter` | 首页 Hero 前后 |
| `homeHeroInfoBefore` / `homeHeroInfoAfter` | Hero 标题区前后 |
| `homeHeroInfo` | 替换 Hero 默认标题区 |
| `homeHeroActionsBeforeActions` / `homeHeroActionsAfter` | Hero 按钮容器内/之后 |
| `homeHeroImage` | 替换 Hero 图片区域，同时影响 `has-image` 布局 |
| `homeFeaturesBefore` / `homeFeaturesAfter` | 首页特性区前后 |

props 内容渲染在默认主题既有 DOM 容器内部，不额外包壳。需要按页面条件注入时，可以在自定义
Layout 中用 `useData()` 的 `frontmatter` 分支：`frontmatter.value.layout === 'home'` 等。

当前没有替换默认主题内部组件（例如 `VPNavBar`）的组件注册表。需要改变整体骨架时，请自绘或
复制并组合默认主题组件；需要增加内容时优先使用上面的 Layout props。
