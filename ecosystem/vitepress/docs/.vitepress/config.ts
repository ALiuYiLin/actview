import { defineConfig } from 'vitepress-actview'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { markmapPlugin } from '@actview/vitepress-plugin-markmap'
import { mermaidPlugin } from '@actview/vitepress-plugin-mermaid'
import pkg from '../../package.json' with { type: 'json' }

const version = pkg.version

export default defineConfig({
  title: 'ActView VitePress',
  description: 'VitePress 的 ActView 实现文档',
  lang: 'zh-Hans',
  lastUpdated: true,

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
      customContainers: {
        success: 'SUCCESS',
      },
    },
    codeTransformers: [
      {
        postprocess(code) {
          return code.replaceAll('[!!code', '[!code')
        },
      },
    ],
    config(md) {
      // 本仓库的 docs 在 `ecosystem/vitepress/docs`，构建脚本的 cwd 是
      // `ecosystem/vitepress`，因此这里传入相对 cwd 的绝对可用路径。
      md.use(demoPlugin, { examplesDir: 'docs/examples' })
      md.use(mermaidPlugin)
      md.use(markmapPlugin)
    },
  },

  themeConfig: {
    nav: nav(),

    sidebar: {
      '/guide/': { base: '/guide/', items: sidebarGuide() },
      '/reference/': { base: '/reference/', items: sidebarReference() },
    },

    editLink: {
      pattern:
        'https://github.com/actview/actview/edit/main/ecosystem/vitepress/docs/:path',
      text: '在 GitHub 上编辑此页面',
    },

    footer: {
      message: '基于 MIT 许可发布',
      copyright: '版权所有 © 2026 ActView',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    outline: {
      label: '页面导航',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    notFound: {
      title: '页面未找到',
      quote:
        '但如果你不改变方向，并且继续寻找，你可能最终会到达你所前往的地方。',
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

    socialLinks: [
      { icon: 'github', link: 'https://github.com/actview/actview' },
    ],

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

function nav() {
  return [
    {
      text: '指南',
      link: '/guide/what-is-vitepress',
      activeMatch: '/guide/',
    },
    {
      text: '参考',
      link: '/reference/site-config',
      activeMatch: '/reference/',
    },
    {
      text: version,
      items: [
        {
          text: '更新日志',
          link: 'https://github.com/actview/actview/releases',
        },
      ],
    },
  ]
}

function sidebarGuide() {
  return [
    {
      text: '简介',
      collapsed: false,
      items: [
        { text: '什么是 ActView VitePress？', link: 'what-is-vitepress' },
        { text: '快速开始', link: 'getting-started' },
        { text: '路由', link: 'routing' },
        { text: '部署', link: 'deploy' },
      ],
    },
    {
      text: '写作',
      collapsed: false,
      items: [
        { text: 'Markdown 扩展', link: 'markdown' },
        { text: 'Markdown 插件', link: 'markdown-plugins' },
        { text: '资源处理', link: 'asset-handling' },
        { text: 'frontmatter', link: 'frontmatter' },
        { text: '在 Markdown 中使用 ActView', link: 'using-actview' },
        { text: '国际化', link: 'i18n' },
      ],
    },
    {
      text: '自定义',
      collapsed: false,
      items: [
        { text: '主题概览', link: 'theme' },
        { text: '自定义主题', link: 'custom-theme' },
        { text: '扩展默认主题', link: 'extending-default-theme' },
        { text: '构建时数据加载', link: 'data-loading' },
        { text: 'SSR 兼容性', link: 'ssr-compat' },
        { text: '连接 CMS', link: 'cms' },
      ],
    },
    {
      text: '实验性功能',
      collapsed: false,
      items: [{ text: 'sitemap 生成', link: 'sitemap-generation' }],
    },
    {
      text: '配置和 API 参考',
      base: '/reference/',
      link: 'site-config',
    },
  ]
}

function sidebarReference() {
  return [
    {
      text: '参考',
      items: [
        { text: '站点配置', link: 'site-config' },
        { text: 'frontmatter 配置', link: 'frontmatter-config' },
        { text: '运行时 API', link: 'runtime-api' },
        { text: 'CLI', link: 'cli' },
        {
          text: '默认主题',
          base: '/reference/default-theme-',
          items: [
            { text: '概览', link: 'config' },
            { text: '导航栏', link: 'nav' },
            { text: '侧边栏', link: 'sidebar' },
            { text: '主页', link: 'home-page' },
            { text: '页脚', link: 'footer' },
            { text: '布局', link: 'layout' },
            { text: '徽章', link: 'badge' },
            { text: '团队页', link: 'team-page' },
            { text: '上下页链接', link: 'prev-next-links' },
            { text: '编辑链接', link: 'edit-link' },
            { text: '最后更新时间戳', link: 'last-updated' },
            { text: '搜索', link: 'search' },
            { text: 'Carbon Ads', link: 'carbon-ads' },
          ],
        },
      ],
    },
  ]
}
