import type { Ref } from '@actview/reactivity'
import type { ComponentInstance } from './instance-types'
import type { VNode } from './vnode'

/**
 * 组件运行时内部类型（由 @actview/runtime-core 根入口导出，供兄弟运行时包使用）。
 * 公开 VNode / ComponentInstance 不包含这里的扩展字段。
 */

export interface SuspenseContext {
  register(): void
  resolve(): void
}

export interface KeepAliveMeta {
  cache: Map<unknown, InternalVNode>
  /** 隐藏容器：平台无关层暂用 unknown，DOM 实现在 runtime-dom 收窄 */
  storage: unknown
  key: unknown
  max?: number
}

export interface TransitionGroupMeta {
  name?: string
}

export interface InternalVNode extends VNode {
  component?: InternalComponentInstance
  /** patchChildren 缓存的 vnode 列表（含条件渲染产生的 null 占位） */
  __avChildren?: (InternalVNode | null)[]
  __keepAlive?: KeepAliveMeta
  __transitionGroup?: TransitionGroupMeta
}

export interface InternalComponentInstance extends ComponentInstance {
  subTree: InternalVNode | null
  parent: InternalComponentInstance | null
  props: Record<string, any>
  /** ErrorBoundary 注册的错误 ref */
  errorRef?: Ref<unknown>
  /** Suspense 注册的上下文 */
  suspenseCtx?: SuspenseContext
}
