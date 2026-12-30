// ============================================================
// VNode 与 children 类型
// ============================================================

import type { VNodeTypes } from './component.js'

/** VNode key */
export type VNodeKey = string | number | null

/** VNode 描述对象 */
export interface VNode<Type = VNodeTypes> {
  $$typeof: symbol
  type: Type
  key: VNodeKey
  ref: any
  props: Record<string, any> | null
  /** 指向真实 DOM（渲染后挂载） */
  el?: Node | null
}

/** children 原子节点（不含数组） */
export type VNodeChildLeaf =
  | VNode
  | string
  | number
  | boolean
  | null
  | undefined
  | void

/** 单个子节点 */
export type VNodeChild = VNodeChildLeaf

/** children：原子节点 | 递归数组 */
export type VNodeChildren = VNodeChildLeaf | VNodeArrayChildren

/** 数组子节点：元素为原子节点或嵌套数组 */
export type VNodeArrayChildren = Array<VNodeChildLeaf | VNodeArrayChildren>

/** 组件 setup 返回的 render 函数类型 */
export type LazyVNode = () => VNode
