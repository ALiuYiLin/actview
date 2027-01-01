// ============================================================
// 路由匹配器
//   规范化嵌套路由记录，按路径分数匹配，支持命名路由、动态参数、
//   可选 / 重复参数、catch-all、meta 合并与动态增删路由。
// ============================================================

import {
  comparePathParserScore,
  parsePath,
  type PathParser,
} from './pathParser'
import type {
  RouteComponent,
  RouteLocationNormalizedLoaded,
  RouteMeta,
  RouteRecordName,
  RouteRecordNormalized,
  RouteRecordRaw,
  RouterOptions,
} from './types'

export interface RouteRecordMatcher extends RouteRecordNormalized {
  parser: PathParser
  childrenMatchers: RouteRecordMatcher[]
  parent?: RouteRecordMatcher
}

export interface MatcherLocation {
  name?: RouteRecordName
  path: string
  params: Record<string, any>
  matched: RouteRecordNormalized[]
  meta: RouteMeta
}

export interface MatcherLocationRaw {
  name?: RouteRecordName
  path?: string
  params?: Record<string, any>
}

export interface RouterMatcher {
  addRoute(
    record: RouteRecordRaw,
    parent?: RouteRecordMatcher,
  ): () => void
  removeRoute(
    nameOrMatcher: RouteRecordName | RouteRecordMatcher,
  ): void
  getRoutes(): RouteRecordNormalized[]
  getRecordMatcher(
    name: RouteRecordName,
  ): RouteRecordMatcher | undefined
  resolve(
    location: MatcherLocationRaw,
    currentLocation?: Pick<
      RouteLocationNormalizedLoaded,
      'name' | 'path' | 'params'
    >,
  ): MatcherLocation
  clearRoutes(): void
}

type MatcherOptions = Pick<RouterOptions, 'sensitive' | 'strict'>

interface NormalizeContext {
  sensitive: boolean
  strict: boolean
}

function joinPaths(parent: string, child: string): string {
  if (!child) return parent || '/'
  if (child.startsWith('/')) return child
  const left = parent.endsWith('/') ? parent.slice(0, -1) : parent
  const right = child.replace(/^\/+/, '')
  return (left || '') + '/' + right
}

function normalizePath(path: string, parent?: RouteRecordMatcher): string {
  if (path === '*') {
    const catchAll = ':pathMatch(.*)*'
    return parent ? joinPaths(parent.path, catchAll) : '/' + catchAll
  }
  if (parent) return joinPaths(parent.path, path)
  if (!path) return '/'
  if (!path.startsWith('/')) return '/' + path
  return path
}

function isMatchable(record: RouteRecordMatcher): boolean {
  return (
    record.name != null ||
    Object.keys(record.components).length > 0 ||
    record.redirect != null
  )
}

function pickParams(
  params: Record<string, any>,
  keys: string[],
): Record<string, any> {
  const picked: Record<string, any> = {}
  for (const key of keys) {
    if (key in params) picked[key] = params[key]
  }
  return picked
}

export function createRouterMatcher(
  routes: readonly RouteRecordRaw[],
  globalOptions: MatcherOptions = {},
): RouterMatcher {
  const options: NormalizeContext = {
    sensitive: globalOptions.sensitive ?? false,
    strict: globalOptions.strict ?? false,
  }

  let matchers: RouteRecordMatcher[] = []
  const matcherMap = new Map<RouteRecordName, RouteRecordMatcher>()

  function removeMatcher(matcher: RouteRecordMatcher): void {
    const index = matchers.indexOf(matcher)
    if (index > -1) matchers.splice(index, 1)

    if (matcher.name != null && matcherMap.get(matcher.name) === matcher) {
      matcherMap.delete(matcher.name)
    }

    if (matcher.parent) {
      const childIndex = matcher.parent.childrenMatchers.indexOf(matcher)
      if (childIndex > -1) {
        matcher.parent.childrenMatchers.splice(childIndex, 1)
      }
    }

    for (const child of [...matcher.childrenMatchers]) {
      removeMatcher(child)
    }
    matcher.childrenMatchers.length = 0
  }

  function normalizeRecord(
    record: RouteRecordRaw,
    parent?: RouteRecordMatcher,
  ): RouteRecordMatcher {
    const path = normalizePath(record.path, parent)
    const components: Record<string, RouteComponent> = record.components
      ? { ...record.components }
      : record.component
        ? { default: record.component }
        : {}

    const matcher: RouteRecordMatcher = {
      path,
      name: record.name,
      component: record.component,
      components,
      redirect: record.redirect,
      children: record.children || [],
      meta: {
        ...(parent?.meta ?? {}),
        ...(record.meta ?? {}),
      },
      beforeEnter: record.beforeEnter,
      props: record.props,
      record,
      parent,
      parser: parsePath(path, options),
      childrenMatchers: [],
    }

    if (record.name != null) {
      const existing = matcherMap.get(record.name)
      if (existing && existing !== matcher) {
        removeMatcher(existing)
      }
      matcherMap.set(record.name, matcher)
    }

    if (parent) parent.childrenMatchers.push(matcher)
    if (isMatchable(matcher)) matchers.push(matcher)

    for (const child of record.children || []) {
      normalizeRecord(child, matcher)
    }

    return matcher
  }

  function addRoute(
    record: RouteRecordRaw,
    parent?: RouteRecordMatcher,
  ): () => void {
    const matcher = normalizeRecord(record, parent)
    return () => removeMatcher(matcher)
  }

  function removeRoute(
    nameOrMatcher: RouteRecordName | RouteRecordMatcher,
  ): void {
    const matcher =
      typeof nameOrMatcher === 'string' ||
      typeof nameOrMatcher === 'symbol'
        ? matcherMap.get(nameOrMatcher)
        : nameOrMatcher
    if (matcher) removeMatcher(matcher)
  }

  function getRoutes(): RouteRecordNormalized[] {
    return [...matchers]
  }

  function getRecordMatcher(
    name: RouteRecordName,
  ): RouteRecordMatcher | undefined {
    return matcherMap.get(name)
  }

  function resolve(
    location: MatcherLocationRaw,
    currentLocation?: Pick<
      RouteLocationNormalizedLoaded,
      'name' | 'path' | 'params'
    >,
  ): MatcherLocation {
    let matcher: RouteRecordMatcher | undefined
    let params: Record<string, any> = {}
    let path: string
    let name: RouteRecordName | undefined

    if (location.name != null) {
      matcher = matcherMap.get(location.name)
      if (!matcher) {
        throw new Error(
          `[actview/router] 找不到命名路由 "${String(location.name)}"`,
        )
      }

      name = matcher.name
      const currentParams = currentLocation?.params ?? {}
      const requiredKeys = matcher.parser.keys
        .filter((key) => !key.optional)
        .map((key) => key.name)
      params = pickParams(currentParams, requiredKeys)

      if (location.params) {
        const targetKeys = matcher.parser.keys.map((key) => key.name)
        Object.assign(
          params,
          pickParams(location.params, targetKeys),
        )
      }

      path = matcher.parser.stringify(params)
    } else if (location.path != null) {
      path = location.path
      if (!path.startsWith('/')) path = '/' + path

      const ordered = [...matchers].sort((a, b) =>
        comparePathParserScore(a.parser, b.parser),
      )
      for (const candidate of ordered) {
        const parsed = candidate.parser.parse(path)
        if (!parsed) continue
        matcher = candidate
        params = parsed
        name = candidate.name
        for (const key of candidate.parser.keys) {
          if (key.optional && !params[key.name]) {
            delete params[key.name]
          }
        }
        break
      }
    } else {
      matcher = currentLocation?.name != null
        ? matcherMap.get(currentLocation.name)
        : [...matchers]
            .sort((a, b) =>
              comparePathParserScore(a.parser, b.parser),
            )
            .find((candidate) =>
              candidate.parser.parse(currentLocation?.path || ''),
            )

      if (!matcher) {
        throw new Error(
          '[actview/router] 无法解析当前路由位置',
        )
      }

      name = matcher.name
      params = {
        ...(currentLocation?.params ?? {}),
        ...(location.params ?? {}),
      }
      path = matcher.parser.stringify(params)
    }

    if (!matcher) {
      return {
        name: undefined,
        path,
        params: {},
        matched: [],
        meta: {},
      }
    }

    const matched: RouteRecordNormalized[] = []
    let cursor: RouteRecordMatcher | undefined = matcher
    while (cursor) {
      matched.unshift(cursor)
      cursor = cursor.parent
    }

    const meta: RouteMeta = {}
    for (const record of matched) {
      Object.assign(meta, record.meta)
    }

    return {
      name,
      path,
      params,
      matched,
      meta,
    }
  }

  function clearRoutes(): void {
    matchers = []
    matcherMap.clear()
  }

  for (const route of routes) {
    normalizeRecord(route)
  }

  return {
    addRoute,
    removeRoute,
    getRoutes,
    getRecordMatcher,
    resolve,
    clearRoutes,
  }
}
