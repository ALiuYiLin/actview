// ============================================================
// @actview/router — 包入口
// ============================================================

export type {
  CurrentRoute,
  HistoryListener,
  HistoryNavigationInfo,
  HistoryState,
  LocationQuery,
  LocationQueryRaw,
  LocationQueryValue,
  LocationQueryValueRaw,
  MatchedRoute,
  NavigationFailure,
  NavigationGuard,
  NavigationGuardNext,
  NavigationGuardReturn,
  RouteComponent,
  RouteLocation,
  RouteLocationNamedRaw,
  RouteLocationNormalized,
  RouteLocationNormalizedLoaded,
  RouteLocationPathRaw,
  RouteLocationRaw,
  RouteMeta,
  RouteParams,
  RouteParamsRaw,
  RouteRecordName,
  RouteRecordNormalized,
  RouteRecordProps,
  RouteRecordRaw,
  RouteRecordRedirectOption,
  Router,
  RouterAfterEachHook,
  RouterHistory,
  RouterLinkProps,
  RouterOptions,
  RouterViewProps,
  UseLinkReturn,
} from './types'
export { NavigationFailureType } from './types'

export {
  createMemoryHistory,
  createWebHashHistory,
  createWebHistory,
} from './history'

export {
  createRouter,
  currentRouter,
  isNavigationFailure,
  START_LOCATION,
} from './router'

export {
  RouterLink,
  RouterView,
} from './components'

export {
  useLink,
  useRoute,
  useRouter,
} from './composables'

export {
  routeContext,
  routerContext,
  viewDepthContext,
} from './context'

export {
  createRouterMatcher,
} from './matcher'
export type {
  MatcherLocation,
  MatcherLocationRaw,
  RouteRecordMatcher,
  RouterMatcher,
} from './matcher'

export {
  parseQuery,
  stringifyQuery,
} from './query'
