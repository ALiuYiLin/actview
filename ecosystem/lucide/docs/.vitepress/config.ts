import { defineConfig } from 'vitepress-actview'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findDevOnlyPages } from '../../../../scripts/docs/dev-only.ts'

const docsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const isDev = process.env.NODE_ENV !== 'production'
const devOnlyPages = findDevOnlyPages(docsRoot)

export default defineConfig({
  title: 'ActView Lucide',
  description: '在 ActView 应用中使用 Lucide 图标',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: ['README.md', ...(isDev ? [] : devOnlyPages)],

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
    siteTitle: 'ActView Lucide',

    nav: [
      { text: '图标', link: '/icons/', activeMatch: '/icons/' },
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: 'API', link: '/api/', activeMatch: '/api/' },
      { text: '示例', link: '/examples/', activeMatch: '/examples/' },
      ...(isDev
        ? [
            {
              text: '开发',
              link: '/development/',
              activeMatch: '/development/',
            },
          ]
        : []),
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '安装与使用', link: '/guide/' },
            { text: 'Provider 与上下文', link: '/guide/provider' },
            { text: '可访问性', link: '/guide/accessibility' },
            { text: '服务端渲染', link: '/guide/ssr' },
          ],
        },
      ],
      '/api/': [
        {
          text: 'API',
          items: [{ text: 'API 参考', link: '/api/' }],
        },
      ],
      '/examples/': [
        {
          text: '示例',
          items: [{ text: '图标实验室', link: '/examples/' }],
        },
      ],
      ...(isDev
        ? {
            '/development/': [
              {
                text: '开发文档',
                items: [
                  { text: '文档首页', link: '/development/' },
                  {
                    text: '已知限制与后续事项',
                    link: '/development/limitations',
                  },
                ],
              },
            ],
          }
        : {}),
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' },
    ],
    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: '图标基于 ISC 许可发布',
      copyright: '版权所有 © 2026 Lucide Icons and Contributors',
    },
  },
})
