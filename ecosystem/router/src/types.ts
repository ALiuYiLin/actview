// ============================================================
// @actview/router 公共类型
// ============================================================

import type { Component, ComponentFunction } from '@actview/jsx'
import type {
  App,
  ComputedRef,
  Ref,
  ShallowRef,
} from 'actview'

export type RouteRecordName = string | symbol

/** 解析后的 params：重复参数（* / +）为数组 */
export type RouteParams = Record<string, string | string[]>

/** 传入路由的 params 原始值 */
export type RouteParamsRaw = Record<
  string,
  string | number | null | undefined | Array<string | number | null | undefined>
>

export type LocationQueryValue = string | null

export type LocationQuery = Record<
  string,
  LocationQueryValue | LocationQueryValue[]
>

export type LocationQueryValueRaw =
  | LocationQueryValue
  | number
  | boolean
  | undefined

export type LocationQueryRaw = Record<
  string,
  LocationQueryValueRaw | LocationQueryValueRaw[]
>

/** 路由 meta；子路由 meta 会与父级合并 */
export type RouteMeta = Record<string, any>

/** 路由组件，或返回 Promise 的懒加载函数 */
export type RouteComponent =
  | Component<any>
  | ComponentFunction<any>
  | (() => Promise<any>)

/** 路由重定向：路径、命名位置或返回它们的函数 */
export type RouteRecordRedirectOption =
  | RouteLocationRaw
  | ((
      to: RouteLocationNormalizedLoaded,
      from: RouteLocationNormalizedLoaded,
    ) => RouteLocationRaw)

/** 传给路由组件的 props 配置 */
export type RouteRecordProps =
  | boolean
  | Record<string, any>
  | ((to: RouteLocationNormalizedLoaded) => Record<string, any>)

/** 路由记录（用户书写形态） */
export interface RouteRecordRaw {
  path: string
  name?: RouteRecordName
  component?: RouteComponent
  /** 命名视图：key 对应 RouterView 的 name */
  components?: Record<string, RouteComponent>
  redirect?: RouteRecordRedirectOption
  children?: RouteRecordRaw[]
  meta?: RouteMeta
  beforeEnter?: NavigationGuard | NavigationGuard[]
  props?: RouteRecordProps
}

/** 规范化后的路由记录（匹配结果 matched 中的元素） */
export interface RouteRecordNormalized {
  /** 拼接父级后的完整路径 */
  readonly path: string
  readonly name?: RouteRecordName
  /** 默认视图的简写（兼容旧版 @actview/router 的 record.component） */
  readonly component?: RouteComponent
  /** 命名视图表，始终存在；默认视图 key 为 default */
  readonly components: Record<string, RouteComponent>
  readonly redirect?: RouteRecordRedirectOption
  readonly children: RouteRecordRaw[]
  /** 已合并父级后的 meta */
  readonly meta: RouteMeta
  readonly beforeEnter?: NavigationGuard | NavigationGuard[]
  readonly props?: RouteRecordProps
  /** 旧版 MatchedRoute.record 兼容字段，指向原始记录 */
  readonly record: RouteRecordRaw
  readonly parent?: RouteRecordNormalized
}

export interface RouteLocationNormalized {
  readonly path: string
  readonly name?: RouteRecordName
  readonly params: RouteParams
  readonly query: LocationQuery
  readonly hash: string
  readonly fullPath: string
  readonly matched: RouteRecordNormalized[]
  readonly meta: RouteMeta
  /** 因重定向而到达时的原始目标 */
  readonly redirectedFrom?: RouteLocationNormalized
  /** 经过 history base / hash 处理后的链接地址 */
  readonly href: string
}

/** 已加载完成的当前路由（与 RouteLocationNormalized 同形） */
export type RouteLocationNormalizedLoaded = RouteLocationNormalized

/** 路由位置（已解析） */
export type RouteLocation = RouteLocationNormalizedLoaded

export interface RouteLocationPathRaw {
  path: string
  query?: LocationQueryRaw
  hash?: string
  replace?: boolean
  force?: boolean
  state?: HistoryState
}

export interface RouteLocationNamedRaw {
  name: RouteRecordName
  params?: RouteParamsRaw
  query?: LocationQueryRaw
  hash?: string
  replace?: boolean
  force?: boolean
  state?: HistoryState
}

/** 编程式导航 / RouterLink 的 to 参数 */
export type RouteLocationRaw =
  | string
  | RouteLocationPathRaw
  | RouteLocationNamedRaw

/** 浏览器 / 内存 history 携带的状态对象 */
export type HistoryState = Record<string, any>

export interface HistoryNavigationInfo {
  type: 'pop' | 'push' | 'replace'
  /** pop 时相对当前位置的步数 */
  delta?: number
  direction?: 'back' | 'forward' | ''
}

export type HistoryListener = (
  to: string,
  from: string,
  info: HistoryNavigationInfo,
) => void

/**
 * history 抽象。`push` / `replace` 只改变历史位置，
 * 由 router 在守卫确认后调用；`listen` 主要接收浏览器 / 内存的 pop。
 */
export interface RouterHistory {
  readonly location: string
  readonly state: HistoryState
  readonly base: string
  createHref(location: string): string
  push(to: string, state?: HistoryState): void
  replace(to: string, state?: HistoryState): void
  go(delta: number, triggerListeners?: boolean): void
  listen(callback: HistoryListener): () => void
  destroy(): void
}

export type NavigationGuardNext = (
  to?: RouteLocationRaw | boolean | Error | void,
) => void

export type NavigationGuardReturn =
  | void
  | Error
  | boolean
  | RouteLocationRaw

/** 导航守卫：支持返回值形式，也支持第三个参数 next() 的形式 */
export type NavigationGuard = (
  to: RouteLocationNormalizedLoaded,
  from: RouteLocationNormalizedLoaded,
  next: NavigationGuardNext,
) => NavigationGuardReturn | Promise<NavigationGuardReturn>

export type RouterAfterEachHook = (
  to: RouteLocationNormalizedLoaded,
  from: RouteLocationNormalizedLoaded,
  failure?: NavigationFailure,
) => any

/** 导航失败类型（数值与 vue-router 对齐） */
export enum NavigationFailureType {
  /** 守卫返回 false 或 Error 之外的显式中止 */
  aborted = 4,
  /** 被更新的一次导航取消 */
  cancelled = 8,
  /** 已处于目标路由 */
  duplicated = 16,
}

/** 导航失败对象；由 push/replace 的 Promise 直接 resolve，不会 reject */
export interface NavigationFailure {
  type: NavigationFailureType
  from: RouteLocationNormalizedLoaded
  to: RouteLocationNormalizedLoaded
  message: string
}

export interface RouterOptions {
  history: RouterHistory
  routes: RouteRecordRaw[]
  /** 自定义 query 解析（默认实现支持数组、布尔值与 null） */
  parseQuery?: (search: string) => LocationQuery
  /** 自定义 query 序列化 */
  stringifyQuery?: (query: LocationQueryRaw) => string
  linkActiveClass?: string
  linkExactActiveClass?: string
  /** 是否区分大小写，默认 false */
  sensitive?: boolean
  /** 是否严格要求尾斜杠，默认 false */
  strict?: boolean
}

/** 当前路由的 ref + 路由字段兼容视图 */
export type CurrentRoute = ShallowRef<RouteLocationNormalizedLoaded> &
  Readonly<RouteLocationNormalizedLoaded>

/** 旧版 `router.match()` 返回的匹配项 */
export interface MatchedRoute {
  record: RouteRecordRaw
  path: string
  params: RouteParams
}

export interface Router {
  /**
   * 响应式当前路由。
   * 推荐 `router.currentRoute.value`；同时提供 `.path` 等字段兼容旧版。
   */
  readonly currentRoute: CurrentRoute
  readonly options: RouterOptions
  /** 是否正在监听 history（ActView 当前始终为 true） */
  readonly listening: boolean

  push(to: RouteLocationRaw): Promise<NavigationFailure | void>
  replace(to: RouteLocationRaw): Promise<NavigationFailure | void>
  back(): void
  forward(): void
  go(delta: number): void

  resolve(
    to: RouteLocationRaw,
    currentLocation?: RouteLocationNormalizedLoaded,
  ): RouteLocationNormalizedLoaded

  beforeEach(guard: NavigationGuard): () => void
  beforeResolve(guard: NavigationGuard): () => void
  afterEach(hook: RouterAfterEachHook): () => void
  /** 导航守卫抛错时的全局处理；返回取消订阅函数 */
  onError(
    handler: (
      error: unknown,
      to: RouteLocationNormalizedLoaded,
      from: RouteLocationNormalizedLoaded,
    ) => void,
  ): () => void
  isReady(): Promise<void>
  install(app: App): void

  getRoutes(): RouteRecordNormalized[]
  hasRoute(name: RouteRecordName): boolean
  addRoute(route: RouteRecordRaw): () => void
  addRoute(
    parentName: RouteRecordName,
    route: RouteRecordRaw,
  ): () => void
  removeRoute(name: RouteRecordName): void
  clearRoutes(): void

  /** 旧版接口：按 path 匹配，未命中返回 null */
  match(path: string): MatchedRoute[] | null

  /** @internal 供 RouterView / useRoute 使用的稳定响应式路由对象 */
  readonly _route: RouteLocationNormalizedLoaded
  /** @internal 启动初始导航（幂等） */
  _ensureStarted(): void
}

export interface RouterLinkProps {
  to: RouteLocationRaw
  replace?: boolean
  activeClass?: string
  exactActiveClass?: string
  ariaCurrentValue?: string
  /** 渲染函数 children 接收链接状态（不使用 <a> 包装） */
  custom?: boolean
  viewTransition?: boolean
  children?: any
  class?: any
  style?: any
  [key: string]: any
}

export interface RouterViewProps {
  name?: string
  /** 用指定路由渲染（可传 ref），而不是当前路由 */
  route?:
    | RouteLocationNormalizedLoaded
    | Ref<RouteLocationNormalizedLoaded>
  children?: any
  class?: any
  style?: any
  [key: string]: any
}

export interface UseLinkReturn {
  route: ComputedRef<RouteLocationNormalizedLoaded>
  href: ComputedRef<string>
  isActive: ComputedRef<boolean>
  isExactActive: ComputedRef<boolean>
  navigate: (e?: MouseEvent) => Promise<NavigationFailure | void>
}
