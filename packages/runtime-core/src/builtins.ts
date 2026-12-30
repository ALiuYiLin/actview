// ============================================================
// 内置组件协议（runtime-core）
//   components 包通过 registerBuiltin 注册具体实现；
//   renderer / hydrate / renderToString 只按协议分发，
//   不反向 import 组件包。
//
//   协议保持平台无关：宿主节点类型使用 any，具体操作由各平台实现。
// ============================================================

export interface BuiltinHandler {
  mount(vnode: any, container: any, parent?: any): any
  patch(oldVnode: any, newVnode: any, container: any, parent?: any): void
  unmount(vnode: any, container?: any, index?: number): void
  hydrate?(vnode: any, container: any, cursor: any, parent: any): any
  serialize?(vnode: any, serialize: (node: any) => string): string
  serializeAsync?(vnode: any, serialize: (node: any) => Promise<string>): Promise<string>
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
