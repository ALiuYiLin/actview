// ============================================================
// @actview/shared — 跨包通用工具
//
// 首批函数按 @vue/shared (Vue 3.5.39) 的实现移植，
// Copyright (c) 2018-present, Yuxi (Evan) You and Vue contributors.
// Licensed under the MIT License.
// ============================================================

/** 空对象（只读） */
export const EMPTY_OBJ: { readonly [key: string]: any } = Object.freeze({})

/** 空操作 */
export const NOOP = (): void => {}

export const extend: typeof Object.assign = Object.assign

export const remove = <T>(arr: T[], el: T): void => {
  const i = arr.indexOf(el)
  if (i > -1) {
    arr.splice(i, 1)
  }
}

const hasOwnProperty = Object.prototype.hasOwnProperty
export const hasOwn = (
  val: object,
  key: string | symbol,
): key is keyof typeof val => hasOwnProperty.call(val, key)

export const isArray: typeof Array.isArray = Array.isArray

const objectToString: typeof Object.prototype.toString =
  Object.prototype.toString
const toTypeString = (value: unknown): string => objectToString.call(value)

/** 提取 "[object RawType]" 中的 RawType */
export const toRawType = (value: unknown): string => {
  return toTypeString(value).slice(8, -1)
}

export const isMap = (val: unknown): val is Map<any, any> =>
  toTypeString(val) === '[object Map]'
export const isSet = (val: unknown): val is Set<any> =>
  toTypeString(val) === '[object Set]'

export const isFunction = (val: unknown): val is Function =>
  typeof val === 'function'
export const isString = (val: unknown): val is string => typeof val === 'string'
export const isSymbol = (val: unknown): val is symbol => typeof val === 'symbol'
export const isObject = (val: unknown): val is Record<any, any> =>
  val !== null && typeof val === 'object'

export const isPlainObject = (val: unknown): val is object =>
  toTypeString(val) === '[object Object]'

export const isIntegerKey = (key: unknown): boolean =>
  isString(key) &&
  key !== 'NaN' &&
  key[0] !== '-' &&
  '' + parseInt(key, 10) === key

const cacheStringFunction = <T extends (str: string) => string>(fn: T): T => {
  const cache: Record<string, string> = Object.create(null)
  return ((str: string) => {
    const hit = cache[str]
    return hit || (cache[str] = fn(str))
  }) as T
}

export const capitalize: <T extends string>(str: T) => Capitalize<T> =
  cacheStringFunction(<T extends string>(str: T) => {
    return (str.charAt(0).toUpperCase() + str.slice(1)) as Capitalize<T>
  })

export const hasChanged = (value: any, oldValue: any): boolean =>
  !Object.is(value, oldValue)

export const def = (
  obj: object,
  key: string | symbol,
  value: any,
  writable = false,
): void => {
  Object.defineProperty(obj, key, {
    configurable: true,
    enumerable: false,
    writable,
    value,
  })
}

/**
 * 生成一份字符串集合的判定函数。
 * 所有调用点应加 /*@__PURE__*\/ 注释，方便 tree-shaking。
 */
/*@__NO_SIDE_EFFECTS__*/
export function makeMap(str: string): (key: string) => boolean {
  const map = Object.create(null)
  for (const key of str.split(',')) map[key] = 1
  return (val) => val in map
}

export type IfAny<T, Y, N> = 0 extends 1 & T ? Y : N

// ---- HTML/DOM 属性规范化（客户端与 SSR 共享） ----
export * from './attr-map'
export * from './attr-utils'
