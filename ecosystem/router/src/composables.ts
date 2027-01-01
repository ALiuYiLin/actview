// ============================================================
// 路由组合式 API：useRouter / useRoute / useLink
// ============================================================

import {
  computed,
  unref,
  useContext,
} from 'actview'
import type { Ref } from 'actview'
import {
  routeContext,
  routerContext,
} from './context'
import { currentRouter } from './router'
import type {
  NavigationFailure,
  RouteLocationNormalizedLoaded,
  RouteLocationRaw,
  RouteParams,
  Router,
  UseLinkReturn,
} from './types'

const ROUTE_FIELDS = [
  'path',
  'name',
  'params',
  'query',
  'hash',
  'fullPath',
  'matched',
  'meta',
  'redirectedFrom',
  'href',
] as const

/** 一个 ref 只创建一个稳定的路由外观对象；读取字段时始终解引用最新路由。 */
const routeFacades = new WeakMap<
  object,
  RouteLocationNormalizedLoaded
>()

function getRouteFacade(
  routeRef: Ref<RouteLocationNormalizedLoaded>,
): RouteLocationNormalizedLoaded {
  let facade = routeFacades.get(routeRef as object)
  if (!facade) {
    const created = {} as RouteLocationNormalizedLoaded
    for (const key of ROUTE_FIELDS) {
      Object.defineProperty(created, key, {
        enumerable: true,
        configurable: true,
        get: () => (unref(routeRef) as any)[key],
      })
    }
    facade = created
    routeFacades.set(routeRef as object, facade)
  }
  return facade
}

function getRouterOrNull(): Router | null {
  const injected = useContext(routerContext)
  if (injected) return injected
  return currentRouter || null
}

/** 获取当前组件树（或最近创建）的 router */
export function useRouter(): Router {
  const router = getRouterOrNull()
  if (!router) {
    throw new Error(
      '[actview/router] 找不到 router：请先 createRouter 并 app.use(router)',
    )
  }
  return router
}

/** 获取当前路由的响应式对象；直接读取 `.path` / `.params` 即可 */
export function useRoute(): RouteLocationNormalizedLoaded {
  const injected = useContext(routeContext)
  if (injected) return getRouteFacade(injected)

  const router = getRouterOrNull()
  if (router) return router._route

  throw new Error(
    '[actview/router] 找不到当前路由：请先 createRouter 并 app.use(router)',
  )
}

function sameParams(a: RouteParams, b: RouteParams): boolean {
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)
  if (aKeys.length !== bKeys.length) return false
  for (const key of aKeys) {
    if (!(key in b)) return false
    const aValue = a[key]
    const bValue = b[key]
    if (Array.isArray(aValue) || Array.isArray(bValue)) {
      if (
        !Array.isArray(aValue) ||
        !Array.isArray(bValue) ||
        aValue.length !== bValue.length ||
        aValue.some((item, index) => item !== bValue[index])
      ) {
        return false
      }
    } else if (aValue !== bValue) {
      return false
    }
  }
  return true
}

function includesParams(outer: RouteParams, inner: RouteParams): boolean {
  for (const key in inner) {
    const innerValue = inner[key]
    const outerValue = outer[key]
    if (Array.isArray(innerValue)) {
      if (
        !Array.isArray(outerValue) ||
        outerValue.length !== innerValue.length ||
        innerValue.some((item, index) => item !== outerValue[index])
      ) {
        return false
      }
    } else if (innerValue !== outerValue) {
      return false
    }
  }
  return true
}

function guardEvent(e: MouseEvent): boolean {
  if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return false
  if (e.defaultPrevented) return false
  if (e.button !== undefined && e.button !== 0) return false

  const target = e.currentTarget as Element | null
  if (target?.getAttribute) {
    const targetAttribute = target.getAttribute('target')
    if (targetAttribute && /\b_blank\b/i.test(targetAttribute)) {
      return false
    }
  }

  if (e.preventDefault) e.preventDefault()
  return true
}

/**
 * RouterLink 的核心链接逻辑：解析 to、计算 href 与 active 状态、
 * 并在点击时调用 router.push/replace。
 */
export function useLink(props: {
  to: RouteLocationRaw | Ref<RouteLocationRaw>
  replace?: boolean | Ref<boolean>
}): UseLinkReturn {
  const router = useRouter()
  router._ensureStarted()
  const currentRoute = useRoute()

  const route = computed(() =>
    router.resolve(unref(props.to) as RouteLocationRaw),
  )
  const href = computed(() => route.value.href)

  const isActive = computed(() => {
    const target = route.value
    const targetLast = target.matched[target.matched.length - 1]
    if (!targetLast || currentRoute.matched.length === 0) return false
    const index = currentRoute.matched.indexOf(targetLast)
    return index > -1 && includesParams(currentRoute.params, target.params)
  })

  const isExactActive = computed(() => {
    const target = route.value
    const targetLast = target.matched[target.matched.length - 1]
    const currentLast =
      currentRoute.matched[currentRoute.matched.length - 1]
    return (
      !!targetLast &&
      targetLast === currentLast &&
      sameParams(currentRoute.params, target.params)
    )
  })

  function navigate(
    e?: MouseEvent,
  ): Promise<NavigationFailure | void> {
    if (e && !guardEvent(e)) return Promise.resolve()

    const target = unref(props.to) as RouteLocationRaw
    const replace = unref(props.replace) === true
    const navigation = replace
      ? router.replace(target)
      : router.push(target)

    // RouterLink 的点击事件不应因为守卫拒绝 / 抛错产生未处理 Promise。
    return navigation.catch(() => {})
  }

  return { route, href, isActive, isExactActive, navigate }
}
