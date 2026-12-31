// ============================================================
// @actview/jsx 类型汇总
//   - 公共类型：VNode / Component / ComponentFunction / VNodeTypes / PropsOf / 属性类型
//   - Component 是编译产物与 defineComponent 的唯一组件视图
// ============================================================

export * from './vnode.js'
export type {
  Component,
  ComponentFunction,
  PropsOf,
  VNodeTypes,
} from './component.js'
export * from './attributes/events.js'
export * from './attributes/html.js'
export * from './attributes/svg.js'
