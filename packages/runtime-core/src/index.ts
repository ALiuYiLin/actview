// ============================================================
// @actview/runtime-core
//   平台无关的运行时包：组件定义、生命周期、Context、props 工具、
//   VNode 工具，以及兄弟包共享的挂载/内置协议/内部类型。
//   最终用户只通过 actview 聚合入口使用公共 API；
//   本包根入口同时承载运行时包之间的内部共享能力。
//   DOM 实现见 @actview/runtime-dom。
// ============================================================

export {
  defineComponent,
  type SetupContext,
  type ComponentOptions,
} from './component'
export type { Component } from '@actview/jsx'
export {
  getCurrentInstance,
  useId,
  onBeforeMount,
  onMounted,
  onBeforeUpdate,
  onUpdated,
  onBeforeUnmount,
  onUnmounted,
  onActivated,
  onDeactivated,
  onErrorCaptured,
  onServerPrefetch,
  onRenderTracked,
  onRenderTriggered,
  type ErrorCapturedHook,
} from './lifecycle'
export {
  createContext,
  useContext,
  type Context,
} from './context'
export { useProp, useProps } from './useProps'
export type {
  AppConfig,
  AppContext,
  InheritAttrs,
  ComponentInstance,
  ComponentContextValues,
  ComponentSetupState,
  InternalComponentInstance,
  SuspenseContext,
} from './instance-types'
export {
  Fragment,
  Text,
  createTextVNode,
  createFragmentVNode,
  type VNode,
  type VNodeTypes,
  type VNodeKey,
  type PropsOf,
  type VNodeChild,
  type VNodeChildren,
  type LazyVNode,
  type InternalVNode,
  type KeepAliveMeta,
  type TransitionGroupMeta,
  isComponentVNode,
  toVNode,
  normalizeChildren,
  resolveDynamicVNode,
  type ResolveDynamicVNodeOptions,
  getChildren,
} from './vnode'
export { resolveVNodeKind, type VNodeKind } from './vnodeKind'

// 兄弟运行时包共享的内部能力（不由 actview 聚合导出）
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
  joinSsrSerializedNodes,
  SSR_TEXT_SEPARATOR,
  SSR_TEXT_SEPARATOR_DATA,
  type SsrSerializedNode,
} from './ssr'
export {
  DEFAULT_INHERIT_ATTRS,
  resolveInheritAttrs,
  applyInheritAttrsToRoot,
} from './inheritAttrs'
