// ============================================================
// vnode.ts — render 侧 VNode 类型与读取工具
// VNode 类型直接复用 @actview/jsx（jsx 保持零依赖底座）。
// ============================================================

import type { VNode } from '@actview/jsx'

export type {
  VNode,
  VNodeTypes,
  VNodeKey,
  ComponentType,
  PropsOf,
} from '@actview/jsx'

export type VNodeChild = VNode | string | number | boolean | null | undefined
export type VNodeChildren = VNodeChild | VNodeChild[]

/** 组件 setup 返回的 render 函数类型 */
export type LazyVNode = () => VNode

/** 读取 VNode children：优先 __children（babel 编译产物，children 与静态 props 分离），
 * 否则回退 props.children（手写 _jsx / esbuild 产物 / 运行时包装）。
 * renderer 与内置组件（KeepAlive/Teleport/Transition/Suspense）共用，
 * 放本文件避免 renderer ↔ transition 循环依赖。 */
export function getChildren(vnode: any): any {
  return vnode && vnode.__children !== undefined
    ? vnode.__children
    : vnode?.props?.children
}
