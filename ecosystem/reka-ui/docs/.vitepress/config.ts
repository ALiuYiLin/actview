import { defineConfig } from '@actview/vitepress'
import { demoPlugin } from '@actview/vitepress-plugin-demo'

export default defineConfig({
  title: 'ActView Reka UI',
  description: '在 ActView 应用中使用源自 Reka UI 的原生无障碍组件',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: ['README.md'],
  head: [['link', { rel: 'icon', href: '/actview-logo.svg', type: 'image/svg+xml' }]],

  markdown: {
    headers: true,
    lineNumbers: false,
    codeCopyButtonTitle: '复制代码',
    config(md) {
      md.use(demoPlugin, { examplesDir: 'examples' })
    },
  },

  themeConfig: {
    logo: '/actview-logo.svg',
    siteTitle: 'ActView Reka UI',

    nav: [
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: '组件', link: '/components/dialog', activeMatch: '/components/' },
      { text: '示例', link: '/examples/', activeMatch: '/examples/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '安装与使用', link: '/guide/' },
            { text: '与 Reka UI 的差异', link: '/guide/differences' },
            { text: '可访问性', link: '/guide/accessibility' },
          ],
        },
      ],
      '/components/': [
        {
          text: '当前组件',
          items: [
            { text: 'Dialog 对话框', link: '/components/dialog' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
          ],
        },
      ],
      '/examples/': [
        {
          text: '示例',
          items: [{ text: '实时示例', link: '/examples/' }],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' },
    ],
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: '基于 MIT 许可发布 · 部分组件与行为移植自 Reka UI',
      copyright: '版权所有 © 2026 ActView Contributors',
    },
  },
})
