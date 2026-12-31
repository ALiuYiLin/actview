// ============================================================
// @actview/runtime-core
//   平台无关的组件运行时公共入口：组件定义、生命周期、provide/inject、
//   props 工具、公共 VNode 类型与创建工具。
//   内部挂载/内置协议/VNode 低层工具见 ./internal；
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
  provide,
  useInjects,
  type ErrorCapturedHook,
} from './lifecycle'
export { createContext, type Context } from './context'
export { useProp, useProps } from './useProps'
export type { ComponentInstance } from './instance-types'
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
} from './vnode'
