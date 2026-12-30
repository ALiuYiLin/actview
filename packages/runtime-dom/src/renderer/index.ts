// ============================================================
// DOM 渲染器公共出口
//   对外暴露的 8 个函数与拆分前保持一致；内部模块不通过 export * 泄漏。
// ============================================================

export { patch, render, mountVNode, patchChildren } from './patch'
export { patchProps } from './props'
export { applyRef } from './dom'
export { unmount, unmountChildren } from './unmount'
