import type {
  InternalVNode,
  InternalComponentInstance,
} from '@actview/runtime-core/internal'

/**
 * DOM 元素上的框架内部扩展字段（只在 runtime-dom 内部使用）。
 * 额外字段均为可选，普通 Element 可直接传入。
 */

export interface EventInvoker {
  (event: Event): void
  value: ((event: Event) => void) | null
  attached: number
}

export interface ControlledState {
  value?: any
  checked?: any
}

export interface InternalElement extends Element {
  /** 事件 invoker 缓存 */
  _vei?: Record<string, EventInvoker>
  /** 受控表单当前渲染值 */
  __avControlled?: ControlledState
}

/** 水合游标：指向容器内下一个待消费的 DOM 节点 */
export interface HydrateCursor {
  node: ChildNode | null
}

/**
 * 水合挂载上下文：由 hydrate 入口创建，传给共享的 mountVNode。
 * 游标和 mismatch 策略属于 DOM hydrate 宿主策略。
 */
export interface HydrateContext {
  cursor: HydrateCursor
  hydrateNode(
    vnode: InternalVNode,
    container: Element,
    parent: InternalComponentInstance | null,
  ): any
  hydrateChildren(
    children: any,
    container: Element,
    parent: InternalComponentInstance | null,
  ): (InternalVNode | null)[]
  hydrateElementChildren(
    el: Element,
    children: any,
    parent: InternalComponentInstance | null,
  ): (InternalVNode | null)[]
}
