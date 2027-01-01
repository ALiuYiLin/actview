import { defineConfig } from '@actview/vitepress'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { loadPresetCatalog, loadThemeBundle } from './preset-catalog.ts'

const presetCatalog = loadPresetCatalog()
const defaultPresetCss = loadThemeBundle('luma')

export default defineConfig({
  title: 'ActView shadcn',
  description: 'ActView 原生 shadcn 风格组件的最小验证',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: ['README.md'],
  head: [
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['style', { id: 'sd-docs-preset-style' }, defaultPresetCss],
  ],

  markdown: {
    headers: true,
    lineNumbers: false,
    codeCopyButtonTitle: '复制代码',
    config(md) {
      md.use(demoPlugin, { examplesDir: 'examples' })
    },
  },

  themeConfig: {
    siteTitle: 'ActView shadcn',
    shadcnPreset: presetCatalog,
    nav: [
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: 'Button', link: '/components/button' },
      { text: 'Dialog', link: '/components/dialog' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '最小验证', link: '/guide/' },
            { text: '主题与样式', link: '/guide/themes' },
          ],
        },
      ],
      '/components/': [
        {
          text: '组件',
          items: [
            { text: 'Button 按钮', link: '/components/button' },
            { text: 'Dialog 对话框', link: '/components/dialog' },
          ],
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
      message: 'MIT 许可 · 最小验证包',
      copyright: 'Copyright © 2026 ActView Contributors',
    },
  },
})
