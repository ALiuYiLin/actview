// ============================================================
// @actview/jsx 类型汇总
//   - 公共类型：VNode / ComponentFunction / VNodeTypes / PropsOf / 属性类型
//   - ComponentObject / ComponentType 仅 jsx 包内部使用，不从本入口导出
// ============================================================

export * from './vnode.js'
export type { ComponentFunction, PropsOf, VNodeTypes } from './component.js'
export * from './attributes/events.js'
export * from './attributes/html.js'
export * from './attributes/svg.js'
