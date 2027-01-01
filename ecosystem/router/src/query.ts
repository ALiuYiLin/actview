// ============================================================
// URL / query 编码与解析
//   行为对齐 vue-router：数组 query、null、+ 与编码边界。
// ============================================================

import type {
  LocationQuery,
  LocationQueryRaw,
  LocationQueryValueRaw,
} from './types'

const HASH_RE = /#/g
const AMPERSAND_RE = /&/g
const SLASH_RE = /\//g
const EQUAL_RE = /=/g
const IM_RE = /\?/g
const PLUS_RE = /\+/g
const ENC_BRACKET_OPEN_RE = /%5B/g
const ENC_BRACKET_CLOSE_RE = /%5D/g
const ENC_CARET_RE = /%5E/g
const ENC_BACKTICK_RE = /%60/g
const ENC_CURLY_OPEN_RE = /%7B/g
const ENC_PIPE_RE = /%7C/g
const ENC_CURLY_CLOSE_RE = /%7D/g
const ENC_SPACE_RE = /%20/g

const isArray = Array.isArray

function commonEncode(text: any): string {
  return text == null
    ? ''
    : encodeURI('' + text)
        .replace(ENC_PIPE_RE, '|')
        .replace(ENC_BRACKET_OPEN_RE, '[')
        .replace(ENC_BRACKET_CLOSE_RE, ']')
}

/** query value 编码：空格为 +，保留 Vue Router 的兼容字符集合 */
export function encodeQueryValue(text: any): string {
  return commonEncode(text)
    .replace(PLUS_RE, '%2B')
    .replace(ENC_SPACE_RE, '+')
    .replace(HASH_RE, '%23')
    .replace(AMPERSAND_RE, '%26')
    .replace(ENC_BACKTICK_RE, '`')
    .replace(ENC_CURLY_OPEN_RE, '{')
    .replace(ENC_CURLY_CLOSE_RE, '}')
    .replace(ENC_CARET_RE, '^')
}

/** query key 编码 */
export function encodeQueryKey(text: any): string {
  return encodeQueryValue(text).replace(EQUAL_RE, '%3D')
}

/** path 编码 */
export function encodePath(text: any): string {
  return commonEncode(text).replace(HASH_RE, '%23').replace(IM_RE, '%3F')
}

/** 单个路由参数编码（连 / 也编码） */
export function encodeParam(text: any): string {
  return encodePath(text).replace(SLASH_RE, '%2F')
}

/** hash 编码 */
export function encodeHash(text: any): string {
  return commonEncode(text)
    .replace(ENC_CURLY_OPEN_RE, '{')
    .replace(ENC_CURLY_CLOSE_RE, '}')
    .replace(ENC_CARET_RE, '^')
}

/** 安全 decodeURIComponent（失败时返回原值） */
export function decode(text: any): any {
  if (text == null) return null
  try {
    return decodeURIComponent('' + text)
  } catch {
    return '' + text
  }
}

/**
 * 解析 query 字符串。重复 key 合并为数组；无 `=` 的 value 为 null。
 * 既可以传 `?a=1`，也可以传 `a=1`。
 */
export function parseQuery(search: string): LocationQuery {
  const query: LocationQuery = {}
  if (search === '' || search === '?') return query

  const searchParams = (search[0] === '?' ? search.slice(1) : search).split('&')
  for (let i = 0; i < searchParams.length; ++i) {
    const searchParam = searchParams[i].replace(PLUS_RE, ' ')
    const eqPos = searchParam.indexOf('=')
    const key = decode(eqPos < 0 ? searchParam : searchParam.slice(0, eqPos))
    const value = eqPos < 0 ? null : decode(searchParam.slice(eqPos + 1))

    if (key in query) {
      let currentValue = query[key]
      if (!isArray(currentValue)) {
        currentValue = query[key] = [currentValue]
      }
      currentValue.push(value)
    } else {
      query[key] = value
    }
  }
  return query
}

/** 序列化 query（不带前导 ?） */
export function stringifyQuery(query?: LocationQueryRaw): string {
  let search = ''
  if (!query) return search

  for (const rawKey in query) {
    const value = query[rawKey]
    const key = encodeQueryKey(rawKey)

    if (value == null) {
      if (value !== undefined) search += (search.length ? '&' : '') + key
      continue
    }

    const values = isArray(value) ? value : [value]
    values.forEach((rawValue) => {
      const encoded =
        rawValue == null ? rawValue : encodeQueryValue(rawValue)
      if (encoded === undefined) return
      search += (search.length ? '&' : '') + key
      if (encoded != null) search += '=' + encoded
    })
  }
  return search
}

/** 将 query 原始值规范化为路由位置上的字符串 / null / 数组 */
export function normalizeQuery(query?: LocationQueryRaw): LocationQuery {
  const normalized: LocationQuery = {}
  if (!query) return normalized

  for (const key in query) {
    const value = query[key]
    if (value === undefined) continue
    normalized[key] = isArray(value)
      ? value.map((item) => (item == null ? null : '' + item))
      : value == null
        ? null
        : '' + value
  }
  return normalized
}

/** 解析相对路径（支持 . 与 ..），from 必须是绝对路径 */
export function resolveRelativePath(to: string, from: string): string {
  if (to.startsWith('/')) return to
  if (!from.startsWith('/')) return to
  if (!to) return from

  const fromSegments = from.split('/')
  const toSegments = to.split('/')
  const lastToSegment = toSegments[toSegments.length - 1]

  if (lastToSegment === '..' || lastToSegment === '.') {
    toSegments.push('')
  }

  let position = fromSegments.length - 1
  let toPosition: number
  let segment: string

  for (toPosition = 0; toPosition < toSegments.length; toPosition++) {
    segment = toSegments[toPosition]
    if (segment === '.') continue
    if (segment === '..') position--
    else break
  }

  for (; toPosition < toSegments.length; toPosition++) {
    fromSegments[position++] = toSegments[toPosition]
  }

  let result = fromSegments.slice(0, position).join('/')
  if (result[0] !== '/') result = '/' + result
  return result
}

export interface ParsedURL {
  fullPath: string
  path: string
  query: LocationQuery
  hash: string
}

/** 把字符串位置解析为 path / query / hash（支持相对路径） */
export function parseURL(
  parse: (search: string) => LocationQuery,
  location: string,
  currentLocation = '/',
): ParsedURL {
  let path: string | undefined
  let query: LocationQuery = {}
  let searchString = ''
  let hash = ''

  const hashPos = location.indexOf('#')
  let searchPos = location.indexOf('?')
  searchPos = hashPos >= 0 && searchPos > hashPos ? -1 : searchPos

  if (searchPos >= 0) {
    path = location.slice(0, searchPos)
    searchString = location.slice(
      searchPos,
      hashPos > 0 ? hashPos : location.length,
    )
    query = parse(searchString.slice(1))
  }

  if (hashPos >= 0) {
    path = path || location.slice(0, hashPos)
    hash = location.slice(hashPos, location.length)
  }

  path = resolveRelativePath(
    path != null ? path : location,
    currentLocation,
  )

  return {
    fullPath: path + searchString + hash,
    path,
    query,
    hash: decode(hash),
  }
}

/** 将 path / query / hash 拼为 fullPath */
export function stringifyURL(
  stringify: (query: LocationQueryRaw) => string,
  location: {
    path: string
    query?: LocationQueryRaw
    hash?: string
  },
): string {
  const query = location.query ? stringify(location.query) : ''
  return (
    location.path +
    (query ? '?' : '') +
    query +
    (location.hash || '')
  )
}

/** 供测试 / 高级匹配器使用：把 raw query 中的 number / boolean 转为字符串 */
export function normalizeQueryValue(
  value: LocationQueryValueRaw,
): string | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  return '' + value
}
