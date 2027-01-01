// ============================================================
// vnode.ts — VNode 类型与平台无关的读取/创建工具
// VNode 类型直接复用 @actview/jsx（jsx 保持零依赖底座）。
// ============================================================

import type { VNode } from '@actview/jsx'
import type {
  AppContext,
  InternalComponentInstance,
} from './instance-types'

export type {
  VNode,
  VNodeTypes,
  VNodeKey,
  PropsOf,
} from '@actview/jsx'

export type VNodeChild = VNode | string | number | boolean | null | undefined
export type VNodeChildren = VNodeChild | VNodeChild[]
/** 组件 setup 返回的 render 函数类型 */
export type LazyVNode = () => VNode

/** KeepAlive 挂在 VNode 上的缓存元数据 */
export interface KeepAliveMeta {
  cache: Map<unknown, InternalVNode>
  /** 隐藏容器：平台无关层暂用 unknown，DOM 实现在 runtime-dom 收窄 */
  storage: unknown
  key: unknown
  max?: number
}

/** TransitionGroup 挂在 VNode 上的元数据 */
export interface TransitionGroupMeta {
  name?: string
}

/** 运行时 VNode：在公共 VNode 形状上补充组件与渲染器内部字段 */
export interface InternalVNode extends VNode {
  /** 根组件 VNode 携带的应用上下文；后代组件经父实例继承 */
  appContext?: AppContext
  component?: InternalComponentInstance
  /** patchChildren 缓存的 vnode 列表（含条件渲染产生的 null 占位） */
  __avChildren?: (InternalVNode | null)[]
  __keepAlive?: KeepAliveMeta
  __transitionGroup?: TransitionGroupMeta
}

const ACTVIEW_ELEMENT_TYPE = Symbol.for('actview.element')

/** Fragment 标记（与 @actview/jsx/jsx-runtime 使用同一 Symbol.for 键） */
export const Fragment = Symbol.for('actview.fragment')
/** 文本 VNode 标记 */
export const Text = Symbol.for('actview.text')

export function createTextVNode(text: string) {
  return {
    $$typeof: ACTVIEW_ELEMENT_TYPE,
    type: Text,
    key: null,
    ref: null,
    props: { text },
  }
}

/** 创建一个无自身宿主节点的 Fragment VNode */
export function createFragmentVNode(children: any) {
  return {
    $$typeof: ACTVIEW_ELEMENT_TYPE,
    type: Fragment,
    key: null,
    ref: null,
    props: { children },
  }
}

/** 组件 VNode：type 是 { __setup } 对象，或裸函数（未经 Babel 转换——运行时兜底） */
export function isComponentVNode(vnode: any): boolean {
  return (
    vnode != null &&
    typeof vnode === 'object' &&
    vnode.type != null &&
    (typeof vnode.type === 'function' ||
      (typeof vnode.type === 'object' && '__setup' in vnode.type))
  )
}

/** 将文本/数字子节点包装为文本 VNode，其余原样返回 */
export function toVNode(child: any): VNode | null {
  if (child == null || typeof child === 'boolean') return null
  if (typeof child === 'string' || typeof child === 'number') {
    return createTextVNode(String(child))
  }
  return child
}

export function normalizeChildren(children: any): VNodeChild[] {
  if (children == null || children === false || children === true) return []
  // 扁平化嵌套数组：JSX children 可以是 `[el, arr.map(...)]`（数组含数组），
  // 不扁平化会把子数组当成单个 child → 渲染出 <undefined> 元素
  return Array.isArray(children) ? children.flat(Infinity) : [children]
}

export interface ResolveDynamicVNodeOptions {
  /**
   * 非变异模式：返回浅克隆，不修改传入 VNode 及其 props。
   * 仅动态组件节点需要克隆，其他节点原样返回。SSR 等纯序列化场景使用。
   */
  clone?: boolean
}

function resolveDynamicVNodeType(is: any): any {
  if (typeof is === 'string' || typeof is === 'function') return is
  if (is && typeof is === 'object') return is
  return 'div'
}

/**
 * 动态组件：type === 'component'（`<component is={...} />`）时解析 props.is 为真实类型。
 *
 * 默认原地修改（客户端 patch 需要在 VNode 上记录解析结果）；
 * `{ clone: true }` 返回浅克隆，保持调用方 VNode 不被修改。
 */
export function resolveDynamicVNode(
  vnode: any,
  options: ResolveDynamicVNodeOptions = {},
): any {
  if (!vnode || vnode.type !== 'component') return vnode

  const is = vnode.props?.is
  const type = resolveDynamicVNodeType(is)

  if (!options.clone) {
    vnode.type = type
    // 剥离 is 元键：避免残留进目标组件 props（对齐 React 动态组件语义）。
    // keepAlive 在 render 期（本函数之前）读 props.is，每次渲染新 vnode，先读后删安全
    if (vnode.props) delete vnode.props.is
    return vnode
  }

  const props = vnode.props ? { ...vnode.props } : vnode.props
  if (props) delete props.is

  return {
    ...vnode,
    type,
    props,
  }
}

/** 读取 VNode children：优先 __children（babel 编译产物，children 与静态 props 分离），
 * 否则回退 props.children（手写 _jsx / esbuild 产物 / 运行时包装）。 */
export function getChildren(vnode: any): any {
  return vnode && vnode.__children !== undefined
    ? vnode.__children
    : vnode?.props?.children
}
