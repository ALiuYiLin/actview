// ============================================================
// @actview/runtime-dom/internal
//   renderer / hydrate / transition 底层能力（不保证稳定）。
// ============================================================

export {
  patch,
  render,
  mountVNode,
  patchChildren,
  patchProps,
  applyRef,
  unmount,
  unmountChildren,
} from './renderer'
export {
  hydrateRoot,
  hydrateChildren,
  type HydrateCursor,
} from './hydrate'
export {
  registerTransitionLeave,
  playTransitionLeave,
} from './transition'
