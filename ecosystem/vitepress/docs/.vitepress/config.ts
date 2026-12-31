import { defineConfig } from '@actview/vitepress'

export default defineConfig({
  title: 'ActView VitePress',
  description: 'VitePress 的 ActView 实现文档',
  markdown: {
    headers: true,
    math: true,
    image: {
      lazyLoading: true
    },
    container: {
      customContainers: {
        success: 'SUCCESS'
      }
    },
    codeTransformers: [
      {
        postprocess(code) {
          return code.replaceAll('[!!code', '[!code')
        }
      }
    ]
  },
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: 'Markdown', link: '/guide/markdown' },
      { text: 'ActView', link: '/guide/using-actview' },
      { text: '参考', link: '/reference/site-config' }
    ],
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: 'Markdown 扩展', link: '/guide/markdown' },
          { text: '在 Markdown 中使用 ActView', link: '/guide/using-actview' },
          { text: '主题', link: '/guide/theme' }
        ]
      },
      {
        text: '参考',
        items: [
          { text: '站点配置', link: '/reference/site-config' },
          { text: 'Frontmatter 配置', link: '/reference/frontmatter-config' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' }
    ],
    search: {
      provider: 'local'
    }
  }
})
