// ============================================================
// DOM 渲染器内部聚合出口
//   仅由 @actview/runtime-dom/internal 使用；不通过公共入口导出。
// ============================================================

export { patch, render, mountVNode, patchChildren } from './patch'
export { patchProps } from './props'
export { applyRef } from './dom'
export { unmount, unmountChildren } from './unmount'
