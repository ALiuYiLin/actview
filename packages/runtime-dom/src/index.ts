// ============================================================
// @actview/runtime-dom
//   DOM 平台运行时包：createApp、hydrate，并 re-export @actview/runtime-core。
//   同时从包根提供 renderer / hydrate / transition 底层能力，供内部包共享；
//   最终用户只通过 actview 聚合入口使用公共 API。
// ============================================================

// 对齐 Vue runtime-dom：把 DOM 类型加入 reactivity 的 Ref 解包豁免，
// 避免 ref<HTMLElement | null>() 被 UnwrapRef 递归展开成映射类型。
type DomType<T> = typeof globalThis extends { window: unknown } ? T : never

declare module '@actview/reactivity' {
  export interface RefUnwrapBailTypes {
    runtimeDOMBailTypes: DomType<Node | Window>
  }
}

export * from '@actview/runtime-core'
export {
  createApp,
  type App,
  type MountOptions,
  type Plugin,
} from './createApp'
export { hydrate } from './hydrate'

// 兄弟运行时包共享的内部能力（不由 actview 聚合导出）
export {
  patch,
  render,
  mountVNode,
  patchChildren,
  patchProps,
  applyRef,
  unmount,
  unmountChildren,
} from './renderer'
export {
  hydrateRoot,
  hydrateChildren,
} from './hydrate'
export type {
  EventInvoker,
  ControlledState,
  InternalElement,
  HydrateCursor,
  HydrateContext,
} from './types'
export {
  registerTransitionLeave,
  playTransitionLeave,
} from './transition'
