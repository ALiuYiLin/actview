import type { Awaitable, Ref, SiteData } from '../shared'
import type { Router } from './router'

/** ActView App 实例（createApp 返回） */
export interface App {
  mount(container: string): void
}

export interface EnhanceAppContext {
  app: App
  router: Router
  siteData: Ref<SiteData>
}

/** 组件类型：ActView defineComponent 产物（{ __setup }）或兼容对象 */
export type Component = Record<string, any> | ((...args: any[]) => any)

export interface Theme {
  Layout?: Component
  enhanceApp?: (ctx: EnhanceAppContext) => Awaitable<void>
  extends?: Theme

  /**
   * 浮层组件列表：挂载到 `<body>` 下的 `.floating-comps` 容器内。
   *
   * 组件与主应用共享同一棵组件树（provide/inject、路由、响应式全部生效），
   * 且常驻不随路由卸载，按路由显隐请自行用 `useRoute()` 控制。
   * 静态生成时内容会被序列化进 `<body>` 的 `teleports.body` 注入点。
   *
   * 子主题通过 `extends` 合并时整体覆盖父主题的数组。
   */
  floatingChildrens?: Component[]

  /**
   * @deprecated can be replaced by wrapping layout component
   */
  setup?: () => void

  /**
   * @deprecated Render not found page by checking `useData().page.value.isNotFound` in Layout instead.
   */
  NotFound?: Component
}
