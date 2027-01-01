import { getBuiltin } from './builtins'
import { Fragment, Text, isComponentVNode } from './vnode'
import type { VNode } from './vnode'

export type VNodeKind =
  | 'fragment'
  | 'text'
  | 'builtin'
  | 'component'
  | 'element'
  | 'unknown'

/**
 * 统一的 VNode 分派顺序：Fragment > Text > 内置组件 > 普通组件 > 原生元素。
 * 内置组件先于普通组件（内置类型通常也带 __setup 组件形状）。
 */
export function resolveVNodeKind(vnode: VNode): VNodeKind {
  const type = vnode.type
  if (type === Fragment) return 'fragment'
  if (type === Text) return 'text'
  if (getBuiltin(type)) return 'builtin'
  if (isComponentVNode(vnode)) return 'component'
  if (typeof type === 'string') return 'element'
  return 'unknown'
}
