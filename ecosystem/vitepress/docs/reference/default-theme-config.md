---
description: ActView VitePress 默认主题的常用配置选项。
---

# 默认主题配置 {#default-theme-config}

通过 `themeConfig` 配置默认主题：

```ts
export default {
  themeConfig: {
    logo: '/logo.svg',
    nav: [{ text: '指南', link: '/guide/getting-started' }],
    sidebar: [
      {
        text: '指南',
        items: [{ text: '快速开始', link: '/guide/getting-started' }]
      }
    ]
  }
}
```

本页列出当前实现中最常用的默认主题配置项；完整字段可查看类型定义中的 `DefaultTheme.Config`。

## 导航与侧边栏 {#nav-and-sidebar}

### `logo` {#logo}

导航栏中显示的 Logo，可以是路径字符串，或按浅色/深色模式区分的对象：

```ts
export default {
  themeConfig: {
    logo: {
      light: '/logo-light.svg',
      dark: '/logo-dark.svg',
      alt: 'Logo'
    }
  }
}
```

### `siteTitle` {#sitetitle}

覆盖导航栏中的站点标题，或设为 `false` 隐藏标题：

```ts
export default {
  themeConfig: {
    siteTitle: 'My Docs'
  }
}
```

### `nav` {#nav}

```ts
export default {
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      {
        text: '更多',
        items: [
          { text: 'Markdown', link: '/guide/markdown' },
          { text: '主题', link: '/guide/theme' }
        ]
      }
    ]
  }
}
```

导航项支持 `link`、`activeMatch`、`target`、`rel`、`noIcon` 等字段。

### `sidebar` {#sidebar}

```ts
export default {
  themeConfig: {
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: 'Markdown 扩展', link: '/guide/markdown' }
        ]
      }
    ]
  }
}
```

也支持按路径前缀配置多组侧边栏：

```ts
export default {
  themeConfig: {
    sidebar: {
      '/guide/': [
        { text: '指南', items: [{ text: '快速开始', link: '/guide/getting-started' }] }
      ],
      '/reference/': [
        { text: '参考', items: [{ text: '站点配置', link: '/reference/site-config' }] }
      ]
    }
  }
}
```

## 文档页布局 {#document-layout}

### `outline` {#outline}

控制右侧大纲的显示级别，或设为 `false` 关闭：

```ts
export default {
  themeConfig: {
    outline: 'deep',
    outlineTitle: '本页目录'
  }
}
```

### `aside` {#aside}

控制文档右侧栏，支持 `false`、`true` 或 `'left'`：

```ts
export default {
  themeConfig: {
    aside: false
  }
}
```

### `editLink` {#editlink}

配置页面编辑链接：

```ts
export default {
  themeConfig: {
    editLink: {
      pattern: 'https://github.com/actview/actview/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    }
  }
}
```

### `docFooter` {#docfooter}

自定义上一页/下一页文本：

```ts
export default {
  themeConfig: {
    docFooter: {
      prev: '上一页',
      next: '下一页'
    }
  }
}
```

### `footer` {#footer}

```ts
export default {
  themeConfig: {
    footer: {
      message: '基于 ActView 构建',
      copyright: 'Copyright © 2026'
    }
  }
}
```

## 外观与交互 {#appearance}

### `socialLinks` {#sociallinks}

导航栏右侧的社交链接：

```ts
export default {
  themeConfig: {
    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' }
    ]
  }
}
```

支持 Simple Icons 图标名或自定义 SVG 字符串，例如 `{ icon: { svg: '<svg>...</svg>' }, link: '...' }`。

| 选项 | 说明 |
| --- | --- |
| `darkModeSwitchLabel` | 深色模式切换按钮的 aria-label |
| `lightModeSwitchTitle` | 切换到浅色模式的提示 |
| `darkModeSwitchTitle` | 切换到深色模式的提示 |
| `sidebarMenuLabel` | 移动端侧栏菜单按钮标签 |
| `returnToTopLabel` | 返回顶部按钮标签 |
| `langMenuLabel` | 语言菜单 aria-label |
| `skipToContentLabel` | 跳到正文链接的文本 |
| `externalLinkIcon` | 是否显示外链图标，默认关闭 |
| `socialLinks` | 导航栏社交链接数组 |

## 搜索 {#search}

本地搜索：

```ts
export default {
  themeConfig: {
    search: {
      provider: 'local'
    }
  }
}
```

也可以配置 `provider: 'algolia'`，具体选项见配置类型。

## 最后更新时间 {#lastupdated}

站点级别开启：

```ts
export default {
  lastUpdated: true
}
```

主题级别可以自定义文案和时间格式：

```ts
export default {
  themeConfig: {
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    }
  }
}
```

页面 frontmatter 中可使用 `lastUpdated: false` 单独关闭某一页的显示。

## 国际化与页脚标签 {#i18n-labels}

`themeConfig` 中的界面文案可以通过 locale 覆盖，例如：

```ts
export default {
  locales: {
    root: { label: 'English', lang: 'en-US' },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        outlineTitle: '本页目录',
        darkModeSwitchTitle: '切换到深色模式',
        lightModeSwitchTitle: '切换到浅色模式',
        returnToTopLabel: '返回顶部'
      }
    }
  }
}
```

页面 frontmatter 与默认主题的更多字段见 [Frontmatter 配置](./frontmatter-config)。
