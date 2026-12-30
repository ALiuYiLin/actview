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
