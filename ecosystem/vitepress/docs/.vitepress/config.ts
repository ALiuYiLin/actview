import { defineConfig } from '@actview/vitepress'

export default defineConfig({
  title: 'ActView VitePress',
  description: 'VitePress 的 ActView 实现文档',
  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: 'Markdown', link: '/guide/markdown' }
    ],
    sidebar: [
      {
        text: '指南',
        items: [
          { text: '快速开始', link: '/guide/getting-started' },
          { text: 'Markdown', link: '/guide/markdown' },
          { text: '主题', link: '/guide/theme' }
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
