// ============================================================
// 内置组件协议（render 侧）
//   components 包通过 registerBuiltin 注册具体实现；
//   renderer / hydrate / renderToString 只按协议分发，
//   不反向 import 组件包。
// ============================================================

export interface BuiltinHandler {
  mount(vnode: any, container: Element | null, parent?: any): any
  patch(oldVnode: any, newVnode: any, container: Element | null, parent?: any): void
  unmount(vnode: any, container?: Element, index?: number): void
  hydrate?(vnode: any, container: Element, cursor: any, parent: any): any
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

let transitionLeave: ((el: Element, props: any, onDone: () => void) => void) | null = null

/** 由 Transition 组件注册离开动画实现，renderer 在 TransitionGroup 卸载时调用 */
export function registerTransitionLeave(
  fn: (el: Element, props: any, onDone: () => void) => void,
): void {
  transitionLeave = fn
}

export function playTransitionLeave(
  el: Element,
  props: any,
  onDone: () => void,
): void {
  if (transitionLeave) transitionLeave(el, props, onDone)
  else onDone()
}
