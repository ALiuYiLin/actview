// ============================================================
// inheritAttrs — 组件根节点属性透传（平台无关）
//   全局白名单中的属性仍然保留在组件 props 中；
//   渲染/序列化时再镜像合并到组件的唯一根节点。
// ============================================================

import { normalizeClass, normalizeStyleValue } from '@actview/shared'
import type { AppConfig, InheritAttrs } from './instance-types'
import type { InternalVNode } from './vnode'
import { getChildren, normalizeChildren } from './vnode'
import { resolveVNodeKind } from './vnodeKind'

/** 默认自动继承的属性：class、style 与所有 data-v-* 作用域标记 */
export const DEFAULT_INHERIT_ATTRS: readonly string[] = Object.freeze([
  'class',
  'style',
  'data-v-*',
])

/** 读取应用级配置；未显式配置时默认开启 */
export function resolveInheritAttrs(
  config: AppConfig | null | undefined,
): InheritAttrs {
  return config?.inheritAttrs === undefined
    ? DEFAULT_INHERIT_ATTRS
    : config.inheritAttrs
}

const RESERVED_ATTRS = new Set(['key', 'ref', 'children'])

function canonicalAttrName(name: string): string {
  return name === 'className' ? 'class' : name
}

function matchesAttrName(name: string, allowList: readonly string[]): boolean {
  const canonical = canonicalAttrName(name)
  for (const pattern of allowList) {
    const normalized = canonicalAttrName(pattern)
    if (normalized === '*') return true
    if (normalized.endsWith('*')) {
      if (canonical.startsWith(normalized.slice(0, -1))) return true
    } else if (canonical === normalized) {
      return true
    }
  }
  return false
}

interface SelectedInheritedAttrs {
  classValues: unknown[]
  styleValue: unknown
  hasStyle: boolean
  other: Record<string, any>
}

/**
 * 从组件入参 props 中筛选需要透传的属性。
 * 只做一次浅层读取，不修改原始 props。
 */
function selectInheritedAttrs(
  props: Record<string, any> | null | undefined,
  allowList: readonly string[],
): SelectedInheritedAttrs | null {
  if (!props || allowList.length === 0) return null

  const selected: SelectedInheritedAttrs = {
    classValues: [],
    styleValue: undefined,
    hasStyle: false,
    other: {},
  }
  let hasAny = false

  for (const key of Object.keys(props)) {
    if (RESERVED_ATTRS.has(key)) continue
    const value = props[key]
    if (value === undefined) continue
    if (!matchesAttrName(key, allowList)) continue

    if (key === 'class' || key === 'className') {
      selected.classValues.push(value)
      hasAny = true
    } else if (key === 'style') {
      selected.styleValue = value
      selected.hasStyle = true
      hasAny = true
    } else {
      selected.other[key] = value
      hasAny = true
    }
  }

  return hasAny ? selected : null
}

function mergeClassValues(values: unknown[]): string {
  const tokens: string[] = []
  const seen = new Set<string>()

  for (const value of values) {
    const normalized = normalizeClass(value)
    if (!normalized) continue
    for (const token of normalized.split(/\s+/)) {
      if (!token || seen.has(token)) continue
      seen.add(token)
      tokens.push(token)
    }
  }

  return tokens.join(' ')
}

function isStyleObject(value: unknown): value is Record<string, any> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isEmptyStyle(value: unknown): boolean {
  return (
    value == null ||
    value === false ||
    value === true ||
    value === '' ||
    (isStyleObject(value) && Object.keys(value).length === 0)
  )
}

const hyphenateRE = /\B([A-Z])/g

function styleKeyToCss(key: string): string {
  if (key.startsWith('--')) return key
  return key.replace(hyphenateRE, '-$1').toLowerCase()
}

function styleToCssText(style: unknown): string {
  if (isEmptyStyle(style)) return ''
  if (typeof style === 'string') return style.trim()
  if (Array.isArray(style)) {
    return style
      .map((item) => styleToCssText(item))
      .filter(Boolean)
      .join(';')
  }
  if (isStyleObject(style)) {
    const parts: string[] = []
    for (const key of Object.keys(style)) {
      const value = normalizeStyleValue(key, style[key])
      if (value == null) continue
      parts.push(`${styleKeyToCss(key)}:${value}`)
    }
    return parts.join(';')
  }
  return String(style)
}

function appendStyleText(rootText: string, inheritedText: string): string {
  if (!rootText) return inheritedText
  if (!inheritedText) return rootText
  return rootText.endsWith(';')
    ? `${rootText}${inheritedText}`
    : `${rootText};${inheritedText}`
}

/**
 * 合并根节点自身 style 与传入 style。
 * 同为对象时直接浅合并（传入值优先）；任一为字符串/数组时降级为
 * CSS 文本拼接，保证属性仍然是一个可被客户端和 SSR 共同消费的值。
 */
function mergeStyleValues(
  rootStyle: unknown,
  inheritedStyle: unknown,
): unknown {
  if (isEmptyStyle(inheritedStyle)) return rootStyle
  if (isEmptyStyle(rootStyle)) return inheritedStyle
  if (isStyleObject(rootStyle) && isStyleObject(inheritedStyle)) {
    return { ...rootStyle, ...inheritedStyle }
  }
  return appendStyleText(
    styleToCssText(rootStyle),
    styleToCssText(inheritedStyle),
  )
}

function mergePropsForTarget(
  target: InternalVNode,
  selected: SelectedInheritedAttrs,
): InternalVNode {
  const rootProps: Record<string, any> = target.props ? { ...target.props } : {}

  if (selected.classValues.length > 0) {
    const mergedClass = mergeClassValues([
      rootProps.class,
      rootProps.className,
      ...selected.classValues,
    ])
    delete rootProps.className
    if (mergedClass) rootProps.class = mergedClass
    else delete rootProps.class
  }

  if (selected.hasStyle) {
    rootProps.style = mergeStyleValues(rootProps.style, selected.styleValue)
  }

  Object.assign(rootProps, selected.other)

  return { ...target, props: rootProps }
}

function isVNodeLike(value: unknown): value is InternalVNode {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as any).$$typeof === 'symbol' &&
    'type' in (value as any)
  )
}

function isRenderableChild(value: unknown): boolean {
  return value != null && typeof value !== 'boolean' && value !== ''
}

function replaceChildReference(
  children: any,
  target: any,
  replacement: any,
): any {
  if (Array.isArray(children)) {
    return children.map((child) =>
      replaceChildReference(child, target, replacement),
    )
  }
  return children === target ? replacement : children
}

function cloneFragmentWithChildren(
  vnode: InternalVNode,
  children: any,
): InternalVNode {
  const next: any = { ...vnode }
  const oldProps = vnode.props ?? {}

  // getChildren 优先读取 __children（兼容历史编译产物）；存在时同步替换，
  // 否则 children 仍会被旧值遮蔽。
  if ((vnode as any).__children !== undefined) {
    next.__children = children
    next.props = oldProps
  } else {
    next.props = { ...oldProps, children }
  }
  return next
}

/**
 * 把属性合并到唯一根节点：
 *  - element / component：合并 props 后返回浅克隆；
 *  - Fragment / 根数组：仅当展平后恰好一个可渲染节点时继续向下；
 *  - 多根、Text、Builtin、Unknown：不自动透传。
 */
function mergeIntoUniqueRoot(
  root: any,
  selected: SelectedInheritedAttrs,
): { node: any; applied: boolean } {
  if (Array.isArray(root)) {
    const meaningful = normalizeChildren(root).filter(isRenderableChild)
    if (meaningful.length !== 1) return { node: root, applied: false }
    const target = meaningful[0]
    if (Array.isArray(target)) {
      const nested = mergeIntoUniqueRoot(target, selected)
      if (!nested.applied) return { node: root, applied: false }
      return {
        node: replaceChildReference(root, target, nested.node),
        applied: true,
      }
    }
    if (!isVNodeLike(target)) return { node: root, applied: false }
    const transformed = mergeIntoUniqueRoot(target, selected)
    if (!transformed.applied) return { node: root, applied: false }
    return {
      node: replaceChildReference(root, target, transformed.node),
      applied: true,
    }
  }

  if (!isVNodeLike(root)) return { node: root, applied: false }

  const kind = resolveVNodeKind(root)
  if (kind === 'element' || kind === 'component') {
    return { node: mergePropsForTarget(root, selected), applied: true }
  }

  if (kind === 'fragment') {
    const children = getChildren(root)
    const meaningful = normalizeChildren(children).filter(isRenderableChild)
    if (meaningful.length !== 1) return { node: root, applied: false }
    const target = meaningful[0]
    const transformed = mergeIntoUniqueRoot(target, selected)
    if (!transformed.applied) return { node: root, applied: false }
    return {
      node: cloneFragmentWithChildren(
        root,
        replaceChildReference(children, target, transformed.node),
      ),
      applied: true,
    }
  }

  return { node: root, applied: false }
}

/**
 * 按应用白名单把属性合并到组件根 VNode。
 * 无匹配属性、关闭透传或根不唯一时原样返回，不做额外分配。
 */
export function applyInheritAttrsToRoot<T>(
  root: T,
  props: Record<string, any> | null | undefined,
  inheritAttrs: InheritAttrs,
): T {
  if (inheritAttrs === false) return root
  const selected = selectInheritedAttrs(props, inheritAttrs)
  if (!selected) return root
  const result = mergeIntoUniqueRoot(root, selected)
  return (result.applied ? result.node : root) as T
}
