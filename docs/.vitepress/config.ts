import { defineConfig } from 'vitepress-actview'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { markmapPlugin } from '@actview/vitepress-plugin-markmap'
import { mermaidPlugin } from '@actview/vitepress-plugin-mermaid'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findDevOnlyPages } from '../../scripts/docs/dev-only.ts'

const docsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const isDev = process.env.NODE_ENV !== 'production'
const devOnlyPages = findDevOnlyPages(docsRoot)

export default defineConfig({
  title: 'ActView',
  description: '响应式驱动的 JSX 前端框架',
  lang: 'zh-Hans',
  lastUpdated: true,
  cleanUrls: true,
  // 仓库说明文档不是站点页面。
  srcExclude: ['README.md', ...(isDev ? [] : devOnlyPages)],

  markdown: {
    headers: true,
    math: true,
    lineNumbers: false,
    codeCopyButtonTitle: '复制代码',
    image: {
      lazyLoading: true,
    },
    container: {
      tipLabel: '提示',
      infoLabel: '信息',
      warningLabel: '警告',
      dangerLabel: '危险',
      detailsLabel: '详细信息',
      noteLabel: '注意',
      importantLabel: '重要',
      cautionLabel: '小心',
    },
    config(md) {
      md.use(demoPlugin, { examplesDir: 'examples' })
      md.use(mermaidPlugin)
      md.use(markmapPlugin)
    },
  },

  themeConfig: {
    logo: '/actview-logo.svg',
    siteTitle: 'ActView',

    nav: [
      { text: '指南', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: '示例', link: '/examples/', activeMatch: '/examples/' },
      { text: 'API 参考', link: '/api/application', activeMatch: '/api/' },
      {
        text: '生态',
        items: [
          {
            text: 'Reka UI',
            link: 'https://reka-ui.actview.10coding.com/',
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          {
            text: 'shadcn',
            link: 'https://shadcn.actview.10coding.com/',
            target: '_blank',
            rel: 'noopener noreferrer',
          },
        ],
      },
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
      '/guide/': { base: '/guide/', items: sidebarGuide() },
      '/api/': { base: '/api/', items: sidebarApi() },
      '/examples/': { base: '/examples/', items: sidebarExamples() },
      ...(isDev
        ? {
            '/development/': {
              base: '/development/',
              items: sidebarDevelopment(),
            },
          }
        : {}),
    },

    editLink: {
      pattern: 'https://github.com/actview/actview/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页面',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' },
    ],

    outline: { label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最后更新于' },

    footer: {
      message: '基于 MIT 许可发布',
      copyright: '版权所有 © 2026 ActView',
    },

    notFound: {
      title: '页面未找到',
      quote: '你访问的页面不存在，或已被移动。',
      linkLabel: '前往首页',
      linkText: '带我回首页',
    },

    langMenuLabel: '多语言',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    skipToContentLabel: '跳转到内容',

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '未找到相关结果',
            resetButtonTitle: '清除查询',
            displayDetails: '展开详细列表',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车键',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上箭头',
              navigateDownKeyAriaLabel: '向下箭头',
              closeText: '关闭',
              closeKeyAriaLabel: 'Esc 键',
            },
          },
        },
      },
    },
  },
})

function sidebarGuide() {
  return [
    {
      text: '入门',
      collapsed: false,
      items: [
        { text: '什么是 ActView？', link: 'introduction' },
        { text: '快速上手', link: 'quick-start' },
        { text: '命令行工具', link: 'cli' },
      ],
    },
    {
      text: '基础',
      collapsed: false,
      items: [
        { text: '响应式基础', link: 'essentials/reactivity' },
        { text: '计算属性', link: 'essentials/computed' },
        { text: '条件渲染', link: 'essentials/conditional' },
        { text: '列表渲染', link: 'essentials/list' },
        { text: '事件处理', link: 'essentials/event-handling' },
        { text: '表单绑定', link: 'essentials/forms' },
        { text: '类与样式', link: 'essentials/class-and-style' },
        { text: '生命周期', link: 'essentials/lifecycle' },
      ],
    },
    {
      text: '组件',
      collapsed: false,
      items: [
        { text: '组件基础', link: 'components/component-basics' },
        { text: 'Props', link: 'components/props' },
        { text: '组件事件', link: 'components/events' },
        { text: 'children 与 render props', link: 'components/children' },
        { text: 'Context', link: 'components/context' },
        { text: '根节点属性透传', link: 'components/attrs-fallthrough' },
        { text: '异步组件', link: 'components/async' },
      ],
    },
    {
      text: '内置组件',
      collapsed: false,
      items: [
        { text: 'Teleport', link: 'built-ins/teleport' },
        { text: 'Transition', link: 'built-ins/transition' },
        { text: 'KeepAlive', link: 'built-ins/keep-alive' },
        { text: 'ErrorBoundary', link: 'built-ins/error-boundary' },
        { text: 'Suspense', link: 'built-ins/suspense' },
      ],
    },
    {
      text: '规模化',
      collapsed: false,
      items: [
        { text: '路由', link: 'scaling-up/routing' },
        { text: '状态管理', link: 'scaling-up/state-management' },
        { text: '服务端渲染', link: 'scaling-up/ssr' },
      ],
    },
    {
      text: '工具链',
      collapsed: false,
      items: [
        { text: 'TypeScript', link: 'typescript' },
        { text: '测试', link: 'scaling-up/testing' },
      ],
    },
  ]
}

function sidebarApi() {
  return [
    {
      text: '应用与组件',
      collapsed: false,
      items: [
        { text: '应用实例', link: 'application' },
        { text: '组合式 API', link: 'composition-api' },
      ],
    },
    {
      text: '响应式',
      collapsed: false,
      items: [
        { text: '响应式核心', link: 'reactivity-core' },
        { text: '响应式进阶', link: 'reactivity-advanced' },
      ],
    },
    {
      text: '渲染与编译',
      collapsed: false,
      items: [
        { text: '内置组件', link: 'built-in-components' },
        { text: '渲染函数与 JSX', link: 'render-function' },
        { text: '服务端渲染', link: 'ssr' },
        { text: '编译器 API', link: 'compiler' },
      ],
    },
    {
      text: '生态',
      collapsed: false,
      items: [
        { text: '路由', link: 'router' },
        { text: '状态管理', link: 'store' },
      ],
    },
    {
      text: '类型',
      collapsed: false,
      items: [{ text: '类型参考', link: 'utility-types' }],
    },
  ]
}

function sidebarExamples() {
  return [
    { text: '示例总览', link: 'index' },
    {
      text: '基础',
      collapsed: false,
      items: [
        { text: '计数器', link: 'counter' },
        { text: '温度转换', link: 'temperature-converter' },
        { text: '待办清单', link: 'todo-list' },
      ],
    },
    {
      text: '组件与状态',
      collapsed: false,
      items: [{ text: '主题 Context', link: 'theme-context' }],
    },
  ]
}

function sidebarDevelopment() {
  return [
    {
      text: '开发文档',
      collapsed: false,
      items: [
        { text: '文档首页', link: 'index' },
        { text: '架构与包结构', link: 'architecture' },
        { text: '渲染机制', link: 'rendering-mechanism' },
        { text: '响应式原理', link: 'reactivity-in-depth' },
        { text: '编译器与构建', link: 'compiler' },
        { text: '渲染函数与 JSX', link: 'render-function' },
        { text: '已知限制与后续方向', link: 'limitations' },
        { text: 'Reka UI 移植方案', link: 'plans/reka-ui-port' },
      ],
    },
  ]
}
