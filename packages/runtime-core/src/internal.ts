// ============================================================
// @actview/runtime-core/internal
//   兄弟运行时包使用的内部能力与内部类型（不保证稳定）。
// ============================================================

export {
  mountComponent,
  resetComponentUid,
  invokeHooks,
  getSuspenseContext,
  type RendererDeps,
} from './mountComponent'
export { updateProps } from './props'
export {
  createComponentProps,
  createComponentSetupState,
  runComponentSetup,
  runComponentRender,
} from './componentSetup'
export type { ComponentSetupState } from './instance-types'
export {
  setCurrentInstance,
  setCurrentRenderingInstance,
  setInSSRSetupState,
  resetIdState,
  injectHook,
  queuePostHooks,
} from './lifecycle'
export {
  handleError,
  callWithErrorHandling,
  callWithAsyncErrorHandling,
  type ErrorType,
} from './errorHandling'
export {
  registerBuiltin,
  getBuiltin,
  type BuiltinHandler,
} from './builtins'
export {
  Fragment,
  Text,
  createTextVNode,
  createFragmentVNode,
  isComponentVNode,
  toVNode,
  normalizeChildren,
  resolveDynamicVNode,
  getChildren,
} from './vnode'
export { resolveVNodeKind, type VNodeKind } from './vnodeKind'
export type {
  InternalVNode,
  InternalComponentInstance,
  KeepAliveMeta,
  TransitionGroupMeta,
  SuspenseContext,
} from './internal-types'
