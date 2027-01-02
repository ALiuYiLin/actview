import { defineConfig } from 'vitepress-actview'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { loadPresetCatalog, loadThemeBundle } from './preset-catalog.ts'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findDevOnlyPages } from '../../../../scripts/docs/dev-only.ts'

const presetCatalog = loadPresetCatalog()
const defaultPresetCss = loadThemeBundle('luma')
const docsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const isDev = process.env.NODE_ENV !== 'production'
const devOnlyPages = findDevOnlyPages(docsRoot)

export default defineConfig({
  title: 'ActView shadcn',
  description: 'ActView 原生 shadcn 风格组件与主题文档',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: ['README.md', ...(isDev ? [] : devOnlyPages)],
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
      { text: '组件', link: '/components/button', activeMatch: '/components/' },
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
          text: '开始',
          items: [
            { text: '快速开始', link: '/guide/' },
            { text: '使用组件', link: '/guide/usage' },
          ],
        },
        {
          text: '主题',
          items: [{ text: '主题与样式', link: '/guide/themes' }],
        },
      ],
      '/components/': [
        {
          text: '入门',
          items: [{ text: 'Button 按钮', link: '/components/button' }],
        },
        {
          text: '展示',
          items: [
            { text: 'Alert 提示', link: '/components/alert' },
            { text: 'AspectRatio 宽高比', link: '/components/aspect-ratio' },
            { text: 'Avatar 头像', link: '/components/avatar' },
            { text: 'Badge 徽章', link: '/components/badge' },
            { text: 'Breadcrumb 面包屑', link: '/components/breadcrumb' },
            { text: 'Card 卡片', link: '/components/card' },
            { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
            { text: 'Separator 分隔线', link: '/components/separator' },
            { text: 'Table 表格', link: '/components/table' },
            { text: 'Progress 进度条', link: '/components/progress' },
            { text: 'ScrollArea 滚动区域', link: '/components/scroll-area' },
          ],
        },
        {
          text: '表单与输入',
          items: [
            { text: 'Input 输入框', link: '/components/input' },
            { text: 'Textarea 多行输入', link: '/components/textarea' },
            { text: 'Label 标签', link: '/components/label' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
            { text: 'RadioGroup 单选组', link: '/components/radio-group' },
            { text: 'Switch 开关', link: '/components/switch' },
            { text: 'Slider 滑块', link: '/components/slider' },
            { text: 'Toggle 切换按钮', link: '/components/toggle' },
            { text: 'ToggleGroup 按钮组', link: '/components/toggle-group' },
            { text: 'PinInput 验证码输入', link: '/components/pin-input' },
          ],
        },
        {
          text: '折叠与切换',
          items: [
            { text: 'Accordion 手风琴', link: '/components/accordion' },
            { text: 'Collapsible 折叠区域', link: '/components/collapsible' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
          ],
        },
        {
          text: '浮层与菜单',
          items: [
            { text: 'Dialog 对话框', link: '/components/dialog' },
            {
              text: 'AlertDialog 确认对话框',
              link: '/components/alert-dialog',
            },
            { text: 'Sheet 抽屉面板', link: '/components/sheet' },
            { text: 'Popover 浮层', link: '/components/popover' },
            { text: 'Tooltip 提示', link: '/components/tooltip' },
            { text: 'HoverCard 悬停卡片', link: '/components/hover-card' },
            {
              text: 'DropdownMenu 下拉菜单',
              link: '/components/dropdown-menu',
            },
            {
              text: 'ContextMenu 上下文菜单',
              link: '/components/context-menu',
            },
            { text: 'Menubar 菜单栏', link: '/components/menubar' },
          ],
        },
        {
          text: '选择与命令',
          items: [
            { text: 'Select 选择器', link: '/components/select' },
            { text: 'Combobox 组合框', link: '/components/combobox' },
            { text: 'Command 命令面板', link: '/components/command' },
          ],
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
                    text: '能力限制与后续事项',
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
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: 'MIT 许可 · ActView shadcn',
      copyright: 'Copyright © 2026 ActView Contributors',
    },
  },
})
