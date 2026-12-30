// ============================================================
// @actview/runtime-core
//   平台无关的组件运行时：组件定义、生命周期、provide/inject、
//   props 工具、组件挂载与响应式 effect、内置组件协议、VNode 工具。
//   不包含 DOM 操作；DOM 实现见 @actview/runtime-dom。
// ============================================================

export {
  defineComponent,
  type ComponentObject,
  type SetupContext,
  type ComponentOptions,
} from './component'
export {
  getCurrentInstance,
  setCurrentInstance,
  setCurrentRenderingInstance,
  setInSSRSetupState,
  resetIdState,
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
  provide,
  useInjects,
  injectHook,
  queuePostHooks,
  type LifecycleHookType,
  type ErrorCapturedHook,
} from './lifecycle'
export { createContext, type Context } from './context'
export { useProp, useProps } from './useProps'
export { updateProps } from './props'
export {
  mountComponent,
  resetComponentUid,
  invokeHooks,
  getSuspenseContext,
  type RendererDeps,
  type ComponentInstance,
} from './mountComponent'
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
  type VNode,
  type VNodeTypes,
  type VNodeKey,
  type PropsOf,
  type VNodeChild,
  type VNodeChildren,
  type LazyVNode,
} from './vnode'
