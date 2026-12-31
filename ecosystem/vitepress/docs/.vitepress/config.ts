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
      { text: '指南', link: '/guide/what-is-vitepress' },
      { text: 'Markdown', link: '/guide/markdown' },
      { text: 'ActView', link: '/guide/using-actview' },
      { text: '参考', link: '/reference/site-config' }
    ],
    sidebar: [
      {
        text: '入门',
        items: [
          { text: 'ActView VitePress 是什么', link: '/guide/what-is-vitepress' },
          { text: '快速开始', link: '/guide/getting-started' },
        ]
      },
      {
        text: '写作',
        items: [
          { text: 'Markdown 扩展', link: '/guide/markdown' },
          { text: '在 Markdown 中使用 ActView', link: '/guide/using-actview' },
          { text: 'Frontmatter', link: '/guide/frontmatter' },
          { text: '路由', link: '/guide/routing' },
          { text: '资源处理', link: '/guide/asset-handling' },
          { text: '连接到 CMS', link: '/guide/cms' }
        ]
      },
      {
        text: '构建与数据',
        items: [
          { text: '数据加载', link: '/guide/data-loading' },
          { text: '国际化', link: '/guide/i18n' }
        ]
      },
      {
        text: '主题',
        items: [
          { text: '主题概览', link: '/guide/theme' },
          { text: '自定义主题', link: '/guide/custom-theme' },
          { text: '扩展默认主题', link: '/guide/extending-default-theme' },
          { text: 'SSR 兼容性', link: '/guide/ssr-compat' }
        ]
      },
      {
        text: '部署',
        items: [
          { text: '部署', link: '/guide/deploy' },
          { text: '生成 sitemap', link: '/guide/sitemap-generation' }
        ]
      },
      {
        text: '默认主题参考',
        items: [
          { text: '默认主题配置', link: '/reference/default-theme-config' },
          { text: '主页', link: '/reference/default-theme-home-page' },
          { text: '导航', link: '/reference/default-theme-nav' },
          { text: '侧边栏', link: '/reference/default-theme-sidebar' },
          { text: '布局', link: '/reference/default-theme-layout' },
          { text: '徽标', link: '/reference/default-theme-badge' },
          { text: '团队页', link: '/reference/default-theme-team-page' },
          { text: '编辑链接', link: '/reference/default-theme-edit-link' },
          { text: '上一页/下一页', link: '/reference/default-theme-prev-next-links' },
          { text: '页脚', link: '/reference/default-theme-footer' },
          { text: '最后更新', link: '/reference/default-theme-last-updated' },
          { text: '搜索', link: '/reference/default-theme-search' },
          { text: 'Carbon Ads', link: '/reference/default-theme-carbon-ads' }
        ]
      },
      {
        text: '其他参考',
        items: [
          { text: '站点配置', link: '/reference/site-config' },
          { text: 'Frontmatter 配置', link: '/reference/frontmatter-config' },
          { text: '运行时 API', link: '/reference/runtime-api' },
          { text: 'CLI', link: '/reference/cli' }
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
