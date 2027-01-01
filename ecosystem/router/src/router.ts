// ============================================================
// createRouter — 路由实例
//   参考 vue-router 4/5：history 驱动的 pop 监听、异步导航守卫、
//   redirect、命名路由、动态路由与导航失败对象。
//   同时兼容旧版 @actview/router 的 currentRouter / match()。
// ============================================================

import { shallowRef } from 'actview'
import type { App } from 'actview'
import { routerContext, routeContext } from './context'
import { createRouterMatcher } from './matcher'
import {
  decode,
  encodeHash,
  encodeParam,
  normalizeQuery,
  parseQuery,
  parseURL,
  stringifyQuery,
  stringifyURL,
} from './query'
import { NavigationFailureType } from './types'
import type {
  CurrentRoute,
  HistoryState,
  MatchedRoute,
  NavigationFailure,
  NavigationGuard,
  NavigationGuardNext,
  NavigationGuardReturn,
  RouteLocationNormalizedLoaded,
  RouteLocationRaw,
  RouteParams,
  RouteRecordName,
  RouteRecordRaw,
  Router,
  RouterAfterEachHook,
  RouterHistory,
  RouterOptions,
} from './types'

const ROUTE_KEYS = [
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

/** 初始路由位置（尚未开始首次导航） */
export const START_LOCATION: RouteLocationNormalizedLoaded = {
  path: '/',
  name: undefined,
  params: {},
  query: {},
  hash: '',
  fullPath: '/',
  matched: [],
  meta: {},
  redirectedFrom: undefined,
  href: '/',
}

/** 最近一次 createRouter 的实例；旧版 RouterLink 行为兼容 */
export let currentRouter: Router = null as any

const knownFailures = new WeakSet<object>()

/** 判断一个值是否为路由导航失败对象 */
export function isNavigationFailure(
  error: unknown,
  type?: number,
): error is NavigationFailure {
  if (
    typeof error !== 'object' ||
    error === null ||
    !knownFailures.has(error)
  ) {
    return false
  }
  if (type == null) return true
  return ((error as NavigationFailure).type & type) !== 0
}

function createNavigationFailure(
  type: NavigationFailureType,
  from: RouteLocationNormalizedLoaded,
  to: RouteLocationNormalizedLoaded,
  message: string,
): NavigationFailure {
  const failure: NavigationFailure = { type, from, to, message }
  knownFailures.add(failure)
  return failure
}

function isThenable(value: any): value is Promise<any> {
  return !!value && typeof value.then === 'function'
}

type NavigationMode = 'push' | 'pop' | 'initial'

interface NavigationContext {
  token: number
  mode: NavigationMode
  replace: boolean
  force: boolean
  state?: HistoryState
  delta?: number
  from: RouteLocationNormalizedLoaded
}

type GuardOutcome =
  | { type: 'allow' }
  | { type: 'abort' }
  | { type: 'redirect'; to: RouteLocationRaw }
  | { type: 'cancelled' }

const NOT_SYNC = Symbol('actview.router.not-sync')

function normalizeHash(hash: string | undefined): string {
  if (!hash) return ''
  const text = '' + hash
  return text[0] === '#' ? text : '#' + text
}

function encodeParams(
  params?: Record<string, any>,
): Record<string, any> {
  const encoded: Record<string, any> = {}
  if (!params) return encoded

  for (const key in params) {
    const value = params[key]
    if (value == null) continue
    encoded[key] = Array.isArray(value)
      ? value
          .filter((item) => item != null)
          .map((item) => encodeParam(item))
      : encodeParam(value)
  }
  return encoded
}

function decodeParams(
  params?: Record<string, any>,
): RouteParams {
  const decoded: RouteParams = {}
  if (!params) return decoded

  for (const key in params) {
    const value = params[key]
    decoded[key] = Array.isArray(value)
      ? value.map((item) => decode(item))
      : decode(value)
  }
  return decoded
}

function normalizeParams(params: RouteParams): RouteParams {
  const normalized: RouteParams = {}
  for (const key in params) {
    const value = params[key]
    normalized[key] = Array.isArray(value)
      ? value.map((item) => (item == null ? '' : '' + item))
      : value == null
        ? ''
        : '' + value
  }
  return normalized
}

function sameParams(
  a: RouteParams | Record<string, any>,
  b: RouteParams | Record<string, any>,
): boolean {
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

/** 创建 router 实例 */
export function createRouter(options: RouterOptions): Router {
  if (!options || !options.history) {
    throw new Error(
      '[actview/router] createRouter 需要 history 选项',
    )
  }

  const history: RouterHistory = options.history
  const matcher = createRouterMatcher(options.routes ?? [], {
    sensitive: options.sensitive,
    strict: options.strict,
  })
  const parseQueryImpl = options.parseQuery ?? parseQuery
  const stringifyQueryImpl = options.stringifyQuery ?? stringifyQuery
  const usesDefaultStringify = options.stringifyQuery == null

  const beforeGuards: NavigationGuard[] = []
  const beforeResolveGuards: NavigationGuard[] = []
  const afterHooks: RouterAfterEachHook[] = []
  const errorHandlers: Array<
    (
      error: unknown,
      to: RouteLocationNormalizedLoaded,
      from: RouteLocationNormalizedLoaded,
    ) => void
  > = []

  function addToCallbacks<T>(
    list: T[],
    callback: T,
  ): () => void {
    list.push(callback)
    return () => {
      const index = list.indexOf(callback)
      if (index > -1) list.splice(index, 1)
    }
  }

  // 当前路由同时提供 shallowRef（Vue Router 风格）与旧版字段访问。
  const currentRoute = shallowRef(
    START_LOCATION,
  ) as unknown as CurrentRoute
  for (const key of ROUTE_KEYS) {
    Object.defineProperty(currentRoute, key, {
      configurable: true,
      enumerable: false,
      get: () => (currentRoute.value as any)[key],
    })
  }

  // 稳定的响应式路由对象：读取字段时始终追到 currentRoute.value。
  const routeFacade = {} as RouteLocationNormalizedLoaded
  for (const key of ROUTE_KEYS) {
    Object.defineProperty(routeFacade, key, {
      enumerable: true,
      configurable: true,
      get: () => (currentRoute.value as any)[key],
    })
  }

  let started = false
  let pendingToken = 0
  let readyStatus: 'pending' | 'resolved' | 'rejected' = 'pending'
  let readyResolve!: () => void
  let readyReject!: (reason?: any) => void
  const readyPromise = new Promise<void>((resolve, reject) => {
    readyResolve = resolve
    readyReject = reject
  })
  // 防止没有调用 isReady() 时产生未处理的 Promise rejection。
  readyPromise.catch(() => {})

  function markReady(error?: unknown): void {
    if (readyStatus !== 'pending') return
    if (error !== undefined) {
      readyStatus = 'rejected'
      readyReject(error)
    } else {
      readyStatus = 'resolved'
      readyResolve()
    }
  }

  function handleNavigationError(
    error: unknown,
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): void {
    if (readyStatus === 'pending') markReady(error)
    for (const handler of [...errorHandlers]) {
      try {
        handler(error, to, from)
      } catch (handlerError) {
        console.error(handlerError)
      }
    }
  }

  function runAfterHooks(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
    failure?: NavigationFailure,
  ): void {
    for (const hook of [...afterHooks]) {
      try {
        hook(to, from, failure)
      } catch (error) {
        handleNavigationError(error, to, from)
      }
    }
  }

  function createLocation(
    fields: Omit<
      RouteLocationNormalizedLoaded,
      'redirectedFrom' | 'href'
    > & { href?: string },
  ): RouteLocationNormalizedLoaded {
    const href = fields.href ?? history.createHref(fields.fullPath)
    return {
      ...fields,
      href,
      redirectedFrom: undefined,
    }
  }

  function queryForObject(
    rawQuery: RouteOptionsQuery | undefined,
    fallback: RouteLocationNormalizedLoaded['query'],
  ): RouteLocationNormalizedLoaded['query'] {
    if (rawQuery === undefined) return fallback
    return usesDefaultStringify
      ? normalizeQuery(rawQuery)
      : (rawQuery as unknown as RouteLocationNormalizedLoaded['query'])
  }

  function resolveLocation(
    raw: RouteLocationRaw,
    current: RouteLocationNormalizedLoaded,
  ): RouteLocationNormalizedLoaded {
    if (typeof raw === 'string') {
      const parsed = parseURL(parseQueryImpl, raw, current.path)
      const matched = matcher.resolve(
        { path: parsed.path },
        current,
      )
      return createLocation({
        path: matched.path,
        name: matched.name,
        params: normalizeParams(decodeParams(matched.params)),
        query: parsed.query,
        hash: parsed.hash,
        fullPath: parsed.fullPath,
        matched: matched.matched,
        meta: matched.meta,
        href: history.createHref(parsed.fullPath),
      })
    }

    if (!raw || typeof raw !== 'object') {
      throw new Error(
        '[actview/router] 路由位置必须是字符串或对象',
      )
    }
    const location = raw as {
      path?: string
      name?: RouteRecordName
      params?: Record<string, any>
      query?: any
      hash?: string
    }

    let path: string | undefined
    let query: RouteLocationNormalizedLoaded['query']
    let hash: string
    let matched: ReturnType<typeof matcher.resolve>

    if (location.path != null) {
      const parsed = parseURL(
        parseQueryImpl,
        location.path,
        current.path,
      )
      path = parsed.path
      query =
        location.query !== undefined
          ? usesDefaultStringify
            ? normalizeQuery(location.query)
            : (location.query as unknown as RouteLocationNormalizedLoaded['query'])
          : parsed.query
      hash =
        location.hash !== undefined
          ? normalizeHash(location.hash)
          : parsed.hash

      matched = matcher.resolve({ path }, current)
    } else if (location.name != null) {
      const currentForMatcher = {
        name: current.name,
        path: current.path,
        params: encodeParams(current.params),
      }
      matched = matcher.resolve(
        {
          name: location.name,
          params: encodeParams(location.params),
        },
        currentForMatcher,
      )
      query = queryForObject(location.query, {})
      hash = normalizeHash(location.hash)
    } else {
      const currentForMatcher = {
        name: current.name,
        path: current.path,
        params: encodeParams(current.params),
      }
      matched = matcher.resolve(
        { params: encodeParams(location.params) },
        currentForMatcher,
      )
      query = queryForObject(location.query, {})
      hash = normalizeHash(location.hash)
    }

    const fullPath = stringifyURL(stringifyQueryImpl, {
      path: matched.path,
      query,
      hash: encodeHash(hash),
    })

    return createLocation({
      path: matched.path,
      name: matched.name,
      params: normalizeParams(decodeParams(matched.params)),
      query,
      hash,
      fullPath,
      matched: matched.matched,
      meta: matched.meta,
      href: history.createHref(fullPath),
    })
  }

  function defaultCurrent(
    raw: RouteLocationRaw,
  ): RouteLocationNormalizedLoaded {
    if (typeof raw === 'string') {
      return raw.startsWith('/') ? START_LOCATION : currentRoute.value
    }
    if (raw && typeof raw === 'object') {
      const location = raw as { path?: string; name?: RouteRecordName }
      if (location.path != null) {
        return location.path.startsWith('/')
          ? START_LOCATION
          : currentRoute.value
      }
      if (location.name != null) return currentRoute.value
      return currentRoute.value
    }
    return currentRoute.value
  }

  function resolve(
    raw: RouteLocationRaw,
    currentLocation?: RouteLocationNormalizedLoaded,
  ): RouteLocationNormalizedLoaded {
    const current = currentLocation ?? defaultCurrent(raw)
    return resolveLocation(raw, current)
  }

  /** 将重定向配置规范化为一个 location raw；保留目标位置的 query/hash/params */
  function normalizeRedirectTarget(
    rawTarget: any,
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): RouteLocationRaw {
    if (rawTarget == null) {
      throw new Error('[actview/router] 非法的重定向目标')
    }

    let target: any = rawTarget
    if (typeof target === 'string') {
      if (target.includes('?') || target.includes('#')) {
        const parsed = parseURL(
          parseQueryImpl,
          target,
          from.path,
        )
        target = {
          path: parsed.path,
          query: parsed.query,
          hash: parsed.hash,
          params: {},
        }
      } else {
        target = { path: target, params: {} }
      }
    }

    if (!target || typeof target !== 'object') {
      throw new Error('[actview/router] 非法的重定向目标')
    }
    if (target.path == null && target.name == null) {
      throw new Error(
        '[actview/router] 重定向目标必须包含 path 或 name',
      )
    }

    return {
      query: to.query,
      hash: to.hash,
      params: target.path != null ? {} : to.params,
      ...target,
    } as RouteLocationRaw
  }

  /** 读取当前匹配叶子记录的重定向配置，并返回包装后的 Promise（如有） */
  function getRedirectResult(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): RouteLocationRaw | Promise<RouteLocationRaw> | undefined {
    const last = to.matched[to.matched.length - 1]
    if (!last || last.redirect == null) return undefined

    const redirect = last.redirect
    const result =
      typeof redirect === 'function'
        ? redirect(to, from)
        : redirect

    if (isThenable(result)) {
      return result.then((target) =>
        normalizeRedirectTarget(target, to, from),
      )
    }
    return normalizeRedirectTarget(result, to, from)
  }

  function isSameRouteLocation(
    a: RouteLocationNormalizedLoaded,
    b: RouteLocationNormalizedLoaded,
  ): boolean {
    const aLast = a.matched.length - 1
    const bLast = b.matched.length - 1
    if (aLast < 0 || aLast !== bLast) return false
    if (a.matched[aLast] !== b.matched[bLast]) return false
    if (!sameParams(a.params, b.params)) return false
    if (
      stringifyQueryImpl(a.query) !==
      stringifyQueryImpl(b.query)
    ) {
      return false
    }
    return a.hash === b.hash
  }

  function hasAnyGuards(
    to: RouteLocationNormalizedLoaded,
  ): boolean {
    if (beforeGuards.length > 0 || beforeResolveGuards.length > 0) {
      return true
    }
    return to.matched.some((record) => {
      if (!record.beforeEnter) return false
      return Array.isArray(record.beforeEnter)
        ? record.beforeEnter.length > 0
        : true
    })
  }

  function withRedirectedFrom(
    to: RouteLocationNormalizedLoaded,
    redirectedFrom: RouteLocationNormalizedLoaded,
  ): RouteLocationNormalizedLoaded {
    return { ...to, redirectedFrom }
  }

  function collectGuards(
    to: RouteLocationNormalizedLoaded,
  ): NavigationGuard[] {
    const guards = [...beforeGuards]
    for (const record of to.matched) {
      if (!record.beforeEnter) continue
      if (Array.isArray(record.beforeEnter)) {
        guards.push(...record.beforeEnter)
      } else {
        guards.push(record.beforeEnter)
      }
    }
    return guards
  }

  function invokeGuard(
    guard: NavigationGuard,
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): Promise<GuardOutcome> {
    return new Promise<GuardOutcome>((resolve, reject) => {
      let settled = false

      const settle = (value: any): void => {
        if (settled) return
        settled = true
        if (value instanceof Error) {
          reject(value)
        } else if (value === false) {
          resolve({ type: 'abort' })
        } else if (
          typeof value === 'string' ||
          (value != null && typeof value === 'object')
        ) {
          resolve({ type: 'redirect', to: value })
        } else {
          resolve({ type: 'allow' })
        }
      }

      const next: NavigationGuardNext = (value?: any) => {
        if (settled) return
        settle(value === undefined ? true : value)
      }

      let result: NavigationGuardReturn | Promise<NavigationGuardReturn>
      try {
        result = guard(to, from, next) as
          | NavigationGuardReturn
          | Promise<NavigationGuardReturn>
      } catch (error) {
        if (!settled) {
          settled = true
          reject(error)
        }
        return
      }

      if (settled) return

      if (isThenable(result)) {
        result.then(
          (value: NavigationGuardReturn) => {
            if (settled) return
            if (value !== undefined) settle(value)
            else if (guard.length < 3) settle(true)
          },
          (error: unknown) => {
            if (!settled) {
              settled = true
              reject(error)
            }
          },
        )
      } else if (result !== undefined) {
        settle(result)
      } else if (guard.length < 3) {
        // 兼容旧版 ActView：返回 void 的同步 / 异步守卫均视为放行。
        settle(true)
      }
      // 函数声明了第三个 next 参数且尚未调用时，等待 next()。
    })
  }

  async function runGuards(
    to: RouteLocationNormalizedLoaded,
    ctx: NavigationContext,
  ): Promise<GuardOutcome> {
    for (const guard of collectGuards(to)) {
      if (ctx.token !== pendingToken) return { type: 'cancelled' }
      const outcome = await invokeGuard(guard, to, ctx.from)
      if (ctx.token !== pendingToken) return { type: 'cancelled' }
      if (outcome.type !== 'allow') return outcome
    }

    for (const guard of [...beforeResolveGuards]) {
      if (ctx.token !== pendingToken) return { type: 'cancelled' }
      const outcome = await invokeGuard(guard, to, ctx.from)
      if (ctx.token !== pendingToken) return { type: 'cancelled' }
      if (outcome.type !== 'allow') return outcome
    }

    return { type: 'allow' }
  }

  function duplicateFailure(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): NavigationFailure {
    return createNavigationFailure(
      NavigationFailureType.duplicated,
      from,
      to,
      `Avoided redundant navigation to current location: "${to.fullPath}".`,
    )
  }

  function abortedFailure(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): NavigationFailure {
    return createNavigationFailure(
      NavigationFailureType.aborted,
      from,
      to,
      `Navigation aborted from "${from.fullPath}" to "${to.fullPath}" via a navigation guard.`,
    )
  }

  function cancelledFailure(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
  ): NavigationFailure {
    return createNavigationFailure(
      NavigationFailureType.cancelled,
      from,
      to,
      `Navigation cancelled from "${from.fullPath}" to "${to.fullPath}" with a new navigation.`,
    )
  }

  function commitNavigation(
    to: RouteLocationNormalizedLoaded,
    ctx: NavigationContext,
    redirected: boolean,
  ): void {
    if (ctx.mode === 'push') {
      if (ctx.replace) {
        history.replace(to.fullPath, ctx.state)
      } else {
        history.push(to.fullPath, ctx.state)
      }
    } else if (ctx.mode === 'initial') {
      // vue-router 的首次导航使用 replace，避免污染用户历史。
      history.replace(to.fullPath, ctx.state)
    } else if (ctx.mode === 'pop' && redirected) {
      history.replace(to.fullPath, ctx.state)
    }

    currentRoute.value = to
  }

  function finishNavigation(
    to: RouteLocationNormalizedLoaded,
    from: RouteLocationNormalizedLoaded,
    failure?: NavigationFailure,
    mark = true,
  ): NavigationFailure | void {
    if (failure) {
      if (mark) markReady(failure)
      runAfterHooks(to, from, failure)
      return failure
    }

    if (mark) markReady()
    runAfterHooks(to, from)
    return undefined
  }

  function trySyncNavigation(
    initialTarget: RouteLocationNormalizedLoaded,
    ctx: NavigationContext,
  ): NavigationFailure | void | typeof NOT_SYNC {
    const to = initialTarget
    const last = to.matched[to.matched.length - 1]

    // 重定向与守卫都需要异步链路；不要把重定向函数调用两次。
    if (
      (last && last.redirect != null) ||
      hasAnyGuards(to)
    ) {
      return NOT_SYNC
    }

    if (
      !ctx.force &&
      isSameRouteLocation(ctx.from, to)
    ) {
      const failure = duplicateFailure(to, ctx.from)
      return finishNavigation(to, ctx.from, failure)
    }

    if (ctx.token !== pendingToken) {
      return finishNavigation(
        to,
        ctx.from,
        cancelledFailure(to, ctx.from),
        false,
      )
    }

    commitNavigation(to, ctx, false)
    return finishNavigation(to, ctx.from)
  }

  async function runAsyncNavigation(
    initialTarget: RouteLocationNormalizedLoaded,
    ctx: NavigationContext,
  ): Promise<NavigationFailure | void> {
    let to = initialTarget
    let redirectedFrom: RouteLocationNormalizedLoaded | undefined
    let redirectCount = 0
    let redirected = false

    try {
      while (true) {
        if (ctx.token !== pendingToken) {
          return finishNavigation(
            to,
            ctx.from,
            cancelledFailure(to, ctx.from),
            false,
          )
        }

        const redirectResult = getRedirectResult(to, ctx.from)
        if (redirectResult !== undefined) {
          const target = isThenable(redirectResult)
            ? await redirectResult
            : redirectResult

          if (ctx.token !== pendingToken) {
            return finishNavigation(
              to,
              ctx.from,
              cancelledFailure(to, ctx.from),
              false,
            )
          }

          if (!redirectedFrom) redirectedFrom = to
          if (++redirectCount > 30) {
            throw new Error(
              '[actview/router] 检测到无限重定向（超过 30 次）',
            )
          }

          to = resolveLocation(target, ctx.from)
          if (redirectedFrom) {
            to = withRedirectedFrom(to, redirectedFrom)
          }
          redirected = true
          continue
        }

        if (
          !ctx.force &&
          isSameRouteLocation(ctx.from, to)
        ) {
          const failure = duplicateFailure(to, ctx.from)
          return finishNavigation(to, ctx.from, failure)
        }

        const outcome = await runGuards(to, ctx)

        if (outcome.type === 'cancelled') {
          return finishNavigation(
            to,
            ctx.from,
            cancelledFailure(to, ctx.from),
            false,
          )
        }
        if (outcome.type === 'abort') {
          return finishNavigation(
            to,
            ctx.from,
            abortedFailure(to, ctx.from),
          )
        }
        if (outcome.type === 'redirect') {
          const targetRaw = outcome.to
          if (targetRaw && typeof targetRaw === 'object') {
            const raw = targetRaw as {
              replace?: boolean
              state?: HistoryState
            }
            if ('replace' in raw) ctx.replace = raw.replace === true
            if (raw.state && typeof raw.state === 'object') {
              ctx.state = { ...(ctx.state || {}), ...raw.state }
            }
          }

          if (!redirectedFrom) redirectedFrom = to
          if (++redirectCount > 30) {
            throw new Error(
              '[actview/router] 检测到无限重定向（超过 30 次）',
            )
          }
          to = resolveLocation(outcome.to, ctx.from)
          if (redirectedFrom) {
            to = withRedirectedFrom(to, redirectedFrom)
          }
          redirected = true
          continue
        }

        commitNavigation(to, ctx, redirected)
        return finishNavigation(to, ctx.from)
      }
    } catch (error) {
      handleNavigationError(error, to, ctx.from)
      throw error
    }
  }

  function navigateInternal(
    rawTo: RouteLocationRaw,
    ctx: NavigationContext,
  ): Promise<NavigationFailure | void> {
    let target: RouteLocationNormalizedLoaded
    try {
      target = resolveLocation(rawTo, ctx.from)
    } catch (error) {
      handleNavigationError(error, ctx.from, ctx.from)
      return Promise.reject(error)
    }

    try {
      const syncResult = trySyncNavigation(target, ctx)
      if (syncResult !== NOT_SYNC) {
        return Promise.resolve(syncResult)
      }
    } catch (error) {
      handleNavigationError(error, target, ctx.from)
      return Promise.reject(error)
    }

    return runAsyncNavigation(target, ctx)
  }

  function isForceRaw(raw: RouteLocationRaw): boolean {
    return (
      !!raw &&
      typeof raw === 'object' &&
      (raw as { force?: boolean }).force === true
    )
  }

  function isReplaceRaw(raw: RouteLocationRaw): boolean {
    return (
      !!raw &&
      typeof raw === 'object' &&
      (raw as { replace?: boolean }).replace === true
    )
  }

  function stateOfRaw(
    raw: RouteLocationRaw,
  ): HistoryState | undefined {
    if (raw && typeof raw === 'object') {
      return (raw as { state?: HistoryState }).state
    }
    return undefined
  }

  function push(
    to: RouteLocationRaw,
  ): Promise<NavigationFailure | void> {
    if (!started) started = true
    return navigateInternal(to, {
      token: ++pendingToken,
      mode: 'push',
      replace: isReplaceRaw(to),
      force: isForceRaw(to),
      state: stateOfRaw(to),
      from: currentRoute.value,
    })
  }

  function replace(
    to: RouteLocationRaw,
  ): Promise<NavigationFailure | void> {
    if (!started) started = true
    return navigateInternal(to, {
      token: ++pendingToken,
      mode: 'push',
      replace: true,
      force: isForceRaw(to),
      state: stateOfRaw(to),
      from: currentRoute.value,
    })
  }

  function ensureStarted(): void {
    if (started) return
    started = true
    const ctx: NavigationContext = {
      token: ++pendingToken,
      mode: 'initial',
      replace: true,
      force: true,
      from: START_LOCATION,
    }
    navigateInternal(history.location, ctx).catch(() => {})
  }

  function isReady(): Promise<void> {
    ensureStarted()
    if (readyStatus === 'resolved') return Promise.resolve()
    return readyPromise
  }

  function addRoute(
    parentOrRoute: RouteRecordName | RouteRecordRaw,
    route?: RouteRecordRaw,
  ): () => void {
    if (route !== undefined) {
      const parent = matcher.getRecordMatcher(
        parentOrRoute as RouteRecordName,
      )
      if (!parent) {
        console.warn(
          `[actview/router] addRoute: 找不到父路由 "${String(parentOrRoute)}"`,
        )
        return () => {}
      }
      return matcher.addRoute(route, parent)
    }
    return matcher.addRoute(parentOrRoute as RouteRecordRaw)
  }

  function removeRoute(name: RouteRecordName): void {
    matcher.removeRoute(name)
  }

  function clearRoutes(): void {
    matcher.clearRoutes()
  }

  function match(path: string): MatchedRoute[] | null {
    const resolved = matcher.resolve({ path })
    if (resolved.matched.length === 0) return null
    const params = normalizeParams(decodeParams(resolved.params))
    return resolved.matched.map((record) => ({
      record: record.record,
      path: record.path,
      params,
    }))
  }

  // history 的 pop 由浏览器 / 内存栈驱动；push/replace 由 router 在守卫确认后调用。
  history.listen((to, _from, info) => {
    // push / replace 由 router 自身在守卫确认后调用；这里只处理 pop。
    // 但仍向外部 listener 通知 push / replace（旧版 @actview/router 兼容）。
    if (info.type !== 'pop') return
    const from = currentRoute.value
    started = true
    const ctx: NavigationContext = {
      token: ++pendingToken,
      mode: 'pop',
      replace: false,
      force: true,
      delta: info.delta,
      state: history.state,
      from,
    }

    navigateInternal(to, ctx).then(
      (failure) => {
        if (
          failure &&
          failure.type === NavigationFailureType.aborted &&
          info.delta
        ) {
          // 守卫阻止浏览器前进/后退时，把 URL / 历史位置恢复回来。
          history.go(-info.delta, false)
        }
      },
      () => {
        if (ctx.token === pendingToken && info.delta) {
          history.go(-info.delta, false)
        }
      },
    )
  })

  function install(app: App): void {
    app.setContext(routerContext, router)
    app.setContext(routeContext, currentRoute)
    ensureStarted()
  }

  const router: Router = {
    currentRoute,
    options,
    listening: true,

    push,
    replace,
    back: () => history.go(-1),
    forward: () => history.go(1),
    go: (delta: number) => history.go(delta),

    resolve,
    beforeEach: (guard) => addToCallbacks(beforeGuards, guard),
    beforeResolve: (guard) =>
      addToCallbacks(beforeResolveGuards, guard),
    afterEach: (hook) => addToCallbacks(afterHooks, hook),
    onError: (handler) => addToCallbacks(errorHandlers, handler),

    isReady,
    install,

    getRoutes: () => matcher.getRoutes(),
    hasRoute: (name) => !!matcher.getRecordMatcher(name),
    addRoute,
    removeRoute,
    clearRoutes,

    match,

    _route: routeFacade,
    _ensureStarted: ensureStarted,
  } as Router

  currentRouter = router
  return router
}

type RouteOptionsQuery = NonNullable<
  Extract<RouteLocationRaw, { path: string }>['query']
>
