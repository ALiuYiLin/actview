---
title: 站点配置
---

# 站点配置

ActView VitePress 使用 `defineConfig` 描述站点。下面列出当前实现中与文档编写相关的主要选项；
其余 VitePress 站点选项会继续沿用兼容配置。

```ts
import { defineConfig } from '@actview/vitepress'

export default defineConfig({
  title: 'My Docs',
  description: '使用 ActView 构建的文档站',
  lang: 'zh-CN',
  markdown: {
    lineNumbers: false
  },
  themeConfig: {
    nav: [],
    sidebar: []
  }
})
```

## 基础选项 {#basic-options}

### `title` / `description` {#title}

站点标题和描述会用于页面标题、搜索索引、默认主题导航栏以及默认的 meta description：

```ts
export default {
  title: 'My Docs',
  description: '使用 ActView 构建的文档站'
}
```

| 选项 | 说明 |
| --- | --- |
| `title` | 站点标题 |
| `description` | 站点描述 |
| `lang` | 页面 `lang`，默认 `en-US` |
| `base` | 部署基础路径 |
| `cleanUrls` | 是否使用无 `.html` 后缀的地址 |
| `lastUpdated` | 是否收集页面最后更新时间 |
| `srcDir` / `outDir` | 源目录与输出目录 |
| `rewrites` | 页面路径重写 |
| `head` | 额外注入到文档头部的标签 |
| `themeConfig` | 默认主题配置 |
| `vite` | Vite 配置，可追加自定义插件 |

## Markdown 配置 {#markdown}

`markdown` 用于配置 Markdown 渲染器及其插件：

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `theme` | `ThemeOptions` | Shiki 主题，支持浅色/深色双主题 |
| `languages` | `(LanguageInput \| BuiltinLanguage)[]` | 预加载的 Shiki 语言 |
| `languageAlias` | `Record<string, string>` | 语言别名 |
| `languageLabel` | `Record<string, string>` | 代码块语言显示名称 |
| `lineNumbers` | `boolean` | 是否默认显示行号 |
| `defaultHighlightLang` | `string` | 无法识别语言时的回退语言 |
| `codeCopyButtonTitle` | `string` | 复制按钮提示 |
| `codeTransformers` | `ShikiTransformer[]` | 自定义 Shiki 转换器 |
| `colorReplacements` | `CodeToHastOptions['colorReplacements']` | 高亮颜色替换 |
| `shikiSetup` | `(highlighter) => void` | Shiki 初始化回调 |
| `anchor` | `AnchorOptions` | 标题锚点选项 |
| `attrs` | `MarkdownItAttrsOptions & { disable?: boolean }` | `{#id .class key=value}` 属性语法 |
| `emoji` | `{ defs?, enabled?, shortcuts? }` | Emoji 短码 |
| `tasklist` | `MarkdownItTaskListOptions \| boolean` | GitHub 风格任务列表，默认启用 |
| `footnote` | `boolean` | 引用式/行内脚注，默认启用 |
| `frontmatter` | `FrontmatterPluginOptions` | YAML frontmatter |
| `headers` | `HeadersPluginOptions \| boolean` | 收集标题与生成 outline 数据 |
| `toc` | `TocPluginOptions` | `[[toc]]` 目录 |
| `container` | `ContainerOptions` | 自定义容器标题和 `customContainers` |
| `gfmAlerts` | `boolean` | GitHub Alerts，默认启用 |
| `math` | `boolean \| object` | 数学公式，需要安装 `markdown-it-mathjax3` |
| `image` | `{ lazyLoading?: boolean }` | 图片懒加载等图片处理 |
| `cjkFriendlyEmphasis` / `cjkFriendly` | `boolean` | CJK 强调语法兼容 |
| `externalLinks` | `Record<string, string>` | 外链附加属性 |
| `preConfig` | `(md) => Awaitable<void>` | 注册内置插件前配置 markdown-it |
| `config` | `(md) => Awaitable<void>` | 注册内置插件后追加自定义 markdown-it 插件 |

### `markdown.container` {#container}

```ts
export default {
  markdown: {
    container: {
      tipLabel: '提示',
      warningLabel: '警告',
      dangerLabel: '危险',
      infoLabel: '信息',
      detailsLabel: '详细信息',
      customContainers: {
        success: 'SUCCESS'
      }
    }
  }
}
```

内置容器包括 `tip`、`info`、`warning`、`danger`、`details`、`note`、`important`、`caution`，
另有 `v-pre`、`raw`、`code-group` 特殊容器。`customContainers` 注册的名称也可用于
GitHub Alerts（例如 `> [!SUCCESS]`）。

自定义容器名称必须匹配 `[a-z0-9_-]+`，且不能使用 `v-pre`、`raw`、`code-group`、`actview`。
容器支持 `{no-title}` 隐藏标题（`details` 除外）、`{open}` 等额外属性，以及用更多冒号嵌套。

### `markdown.math` {#math}

数学公式默认关闭。安装 `markdown-it-mathjax3` 后设置：

```ts
export default {
  markdown: {
    math: true
  }
}
```

## 路径与构建选项 {#path-and-build-options}

### `base` {#base}

站点部署的基础路径。站点部署在子路径（例如 GitHub Pages 的 `/repo/`）时，需要设置为带首尾
斜杠的路径：

```ts
export default {
  base: '/repo/'
}
```

### `srcDir` / `outDir` {#srcdir}

`srcDir` 指定 Markdown 源目录，相对于项目根目录解析；`outDir` 指定构建输出目录。
默认输出目录为 `.vitepress/dist`，开发缓存目录为 `.vitepress/cache`。

```ts
export default {
  srcDir: './src',
  outDir: './.vitepress/dist'
}
```

### `cleanUrls` {#cleanurls}

启用后，页面和内部链接默认不带 `.html` 后缀。该选项需要托管服务器支持无扩展名路径。

```ts
export default {
  cleanUrls: true
}
```

### `rewrites` {#rewrites}

映射源 Markdown 文件和生成页面路径，支持动态参数：

```ts
export default {
  rewrites: {
    'packages/:pkg/src/(.*)': ':pkg/index.md'
  }
}
```

### `vite` {#vite}

透传或扩展 Vite 配置，例如增加插件、修改构建选项：

```ts
export default {
  vite: {
    plugins: []
  }
}
```

### 构建钩子 {#build-hooks}

站点配置支持 `buildEnd` 等构建钩子。`buildEnd` 会在页面构建结束后执行：

```ts
export default {
  async buildEnd(siteConfig) {
    // 使用 createContentLoader 等 API 读取内容
  }
}
```

### `transformHead` {#transformhead}

在生成 HTML 头部前转换 head 标签，可用于注入字体预加载等资源：

```ts
export default {
  transformHead({ assets }) {
    const font = assets.find((file) => /\.woff2$/.test(file))
    return font
      ? [['link', { rel: 'preload', href: font, as: 'font', type: 'font/woff2', crossorigin: '' }]]
      : []
  }
}
```

## 更多配置

页面级元数据见 [Frontmatter 配置](./frontmatter-config)，Markdown 语法见
[Markdown 扩展](../guide/markdown)，ActView 表达式与组件见
[在 Markdown 中使用 ActView](../guide/using-actview)。
