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
  title: 'ActView Reka UI',
  description: '在 ActView 应用中使用源自 Reka UI 的原生无障碍组件',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: ['README.md', ...(isDev ? [] : devOnlyPages)],
  head: [
    ['link', { rel: 'icon', href: '/actview-logo.svg', type: 'image/svg+xml' }],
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
    logo: '/actview-logo.svg',
    siteTitle: 'ActView Reka UI',

    nav: [
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: '组件', link: '/components/dialog', activeMatch: '/components/' },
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
            { text: '与 Reka UI 的差异', link: '/guide/differences' },
            { text: '可访问性', link: '/guide/accessibility' },
          ],
        },
      ],
      '/components/': [
        {
          text: '浮层与导航',
          items: [
            { text: 'Dialog 对话框', link: '/components/dialog' },
            {
              text: 'AlertDialog 警告对话框',
              link: '/components/alert-dialog',
            },
            { text: 'Popover 弹出层', link: '/components/popover' },
            { text: 'HoverCard 悬停卡片', link: '/components/hover-card' },
            { text: 'Tooltip 工具提示', link: '/components/tooltip' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
          ],
        },
        {
          text: '菜单与选择',
          items: [
            {
              text: 'DropdownMenu 下拉菜单',
              link: '/components/dropdown-menu',
            },
            {
              text: 'ContextMenu 上下文菜单',
              link: '/components/context-menu',
            },
            { text: 'Menubar 菜单栏', link: '/components/menubar' },
            { text: 'Select 选择器', link: '/components/select' },
            { text: 'Combobox 组合框', link: '/components/combobox' },
            { text: 'Autocomplete 自动完成', link: '/components/autocomplete' },
            { text: 'Listbox 列表框', link: '/components/listbox' },
          ],
        },
        {
          text: '表单与输入',
          items: [
            { text: 'Field 字段', link: '/components/field' },
            { text: 'Form 表单', link: '/components/form' },
            { text: 'PinInput 验证码输入', link: '/components/pin-input' },
            { text: 'Slider 滑块', link: '/components/slider' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
            { text: 'RadioGroup 单选组', link: '/components/radio-group' },
            {
              text: 'ToggleGroup 切换按钮组',
              link: '/components/toggle-group',
            },
            { text: 'Switch 开关', link: '/components/switch' },
            { text: 'Toggle 切换按钮', link: '/components/toggle' },
            { text: 'Label 标签', link: '/components/label' },
          ],
        },
        {
          text: '工具栏与折叠',
          items: [
            { text: 'Toolbar 工具栏', link: '/components/toolbar' },
            { text: 'Accordion 手风琴', link: '/components/accordion' },
            { text: 'Collapsible 折叠面板', link: '/components/collapsible' },
          ],
        },
        {
          text: '布局与反馈',
          items: [
            { text: 'AspectRatio 宽高比', link: '/components/aspect-ratio' },
            { text: 'Avatar 头像', link: '/components/avatar' },
            { text: 'Progress 进度', link: '/components/progress' },
            { text: 'ScrollArea 滚动区域', link: '/components/scroll-area' },
            { text: 'Toast 通知', link: '/components/toast' },
            { text: 'Separator 分隔线', link: '/components/separator' },
            {
              text: 'VisuallyHidden 视觉隐藏',
              link: '/components/visually-hidden',
            },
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
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },
    footer: {
      message: '基于 MIT 许可发布 · 部分组件与行为移植自 Reka UI',
      copyright: '版权所有 © 2026 ActView Contributors',
    },
  },
})
