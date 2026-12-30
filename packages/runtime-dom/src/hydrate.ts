// ============================================================
// hydrate — 服务端渲染 HTML 的客户端水合
//   复用服务端输出的 DOM：只绑定事件/修正属性/建立组件实例，
//   不重建元素（首屏无 FOUC、保留 SSR 内容）。
//
//   水合现在是共享 mountVNode 的一种挂载模式：
//   - 游标、匹配/mismatch、skipControlled 属于 runtime-dom 的 hydrate 策略
//   - VNode 分派、组件挂载、children 递归与普通挂载共用一套实现
//   - 组件首帧经 deps.hydrateVNode 进入同一条挂载路径
//
// useId 一致性：hydrate 入口重置组件 uid + useId 计数，
//   SSR（renderToString 遍历序 id）与客户端（mount 遍历序 uid）对齐。
// ============================================================

import { mountVNode } from './renderer'
import {
  normalizeChildren,
  resetComponentUid,
  toVNode,
} from '@actview/runtime-core/internal'
import type {
  InternalVNode,
  InternalComponentInstance,
} from '@actview/runtime-core/internal'
import type {
  HydrateContext,
  HydrateCursor,
} from './renderer/internal-types'
import { cleanupRemaining } from './renderer/hydrate-strategy'

export type { HydrateCursor } from './renderer/internal-types'

/** 客户端水合入口：容器已有 SSR 输出的 DOM */
export function hydrate(vnode: InternalVNode, container: Element) {
  resetComponentUid()
  const cursor: HydrateCursor = { node: container.firstChild as ChildNode | null }
  hydrateRoot(vnode, container, cursor, null)
  cleanupRemaining(container, cursor)
}

/** 容器 children 按序水合（与 renderer patchChildren 同构的归一化）。
 * 返回 vnode 数组（每项 el 已配对，供后续 patch 精确 diff 复用）。 */
function hydrateChildrenWith(
  cursor: HydrateCursor,
  children: any,
  container: Element,
  parent: InternalComponentInstance | null,
): (InternalVNode | null)[] {
  const list = normalizeChildren(children)
  const out: (InternalVNode | null)[] = []
  for (const child of list) {
    const vnode = toVNode(child)
    hydrateRoot(vnode, container, cursor, parent)
    out.push(vnode)
  }
  return out
}

/**
 * 子树水合入口（组件首帧经 mountComponent deps.hydrateVNode 注入调用）。
 * 共享 mountVNode 的 hydrate 模式；cursor/mismatch 细节由 HydrateContext 提供。
 */
export function hydrateRoot(
  vnode: InternalVNode | InternalVNode[] | null,
  container: Element,
  cursor: HydrateCursor,
  parent: InternalComponentInstance | null,
): any {
  if (vnode == null || typeof vnode === 'boolean') return null
  if (Array.isArray(vnode)) {
    return hydrateChildrenWith(cursor, vnode, container, parent)
  }

  const ctx: HydrateContext = {
    cursor,
    hydrateNode: (v, c, p) => hydrateRoot(v, c, cursor, p),
    hydrateChildren: (children, c, p) =>
      hydrateChildrenWith(cursor, children, c, p),
    hydrateElementChildren: (el, children, p) => {
      const childCursor: HydrateCursor = {
        node: el.firstChild as ChildNode | null,
      }
      const out = hydrateChildrenWith(childCursor, children, el, p)
      cleanupRemaining(el, childCursor)
      return out
    },
  }
  return mountVNode(vnode, container, parent, null, ctx)
}

/** 容器 children 按序水合（供内置组件 hydrate 协议复用） */
export function hydrateChildren(
  children: any,
  container: Element,
  cursor: HydrateCursor,
  parent: InternalComponentInstance | null,
): (InternalVNode | null)[] {
  return hydrateChildrenWith(cursor, children, container, parent)
}
