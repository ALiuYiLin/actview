// ============================================================
// 内置组件协议（runtime-core）
//   components 包通过 registerBuiltin 注册具体实现；
//   renderer / hydrate / renderToString 只按协议分发，
//   不反向 import 组件包。
//
//   协议保持平台无关：宿主节点类型使用 any，具体操作由各平台实现。
// ============================================================

import type { InternalVNode } from './vnode'
import type { InternalComponentInstance } from './instance-types'
import type { SsrSerializedNode } from './ssr'

export interface BuiltinHandler {
  mount(
    vnode: InternalVNode,
    container: any,
    parent?: InternalComponentInstance | null,
  ): any
  patch(
    oldVnode: InternalVNode | null,
    newVnode: InternalVNode,
    container: any,
    parent?: InternalComponentInstance | null,
  ): void
  unmount(vnode: InternalVNode, container?: any, index?: number): void
  hydrate?(
    vnode: InternalVNode,
    container: any,
    cursor: any,
    parent: InternalComponentInstance | null,
  ): any
  serialize?(
    vnode: InternalVNode,
    serialize: (node: InternalVNode) => string,
  ): string
  serializeAsync?(
    vnode: InternalVNode,
    serialize: (node: InternalVNode) => Promise<string>,
  ): Promise<string>
  /**
   * 结构化 SSR 序列化（推荐）：返回 HTML 与首尾文本节点边界，
   * 供 SSR 在相邻文本节点之间插入分隔注释。回调返回子节点的结构化结果，
   * 可用 joinSsrSerializedNodes 拼接。
   *
   * 未实现时 SSR 回退到 serialize / serializeAsync，并把输出视为非文本边界
   * （内部相邻文本无法自动判定）。
   */
  serializeResult?(
    vnode: InternalVNode,
    serialize: (node: InternalVNode) => SsrSerializedNode,
  ): SsrSerializedNode
  serializeResultAsync?(
    vnode: InternalVNode,
    serialize: (node: InternalVNode) => Promise<SsrSerializedNode>,
  ): Promise<SsrSerializedNode>
  /** 为 true 时，该内置组件不参与父容器的 nextSibling 锚点搜索（Teleport） */
  passthroughHost?: boolean
}

const registry = new Map<string, BuiltinHandler>()

export function registerBuiltin(name: string, handler: BuiltinHandler): void {
  registry.set(name, handler)
}

export function getBuiltin(type: any): BuiltinHandler | undefined {
  const name = type?.__builtin
  return typeof name === 'string' ? registry.get(name) : undefined
}
