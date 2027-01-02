// ============================================================
// Transition 的 DOM 钩子桥接（runtime-dom）
//   Transition 组件注册离开动画实现，renderer 在 TransitionGroup
//   卸载时调用 playTransitionLeave。核心协议本身留在 runtime-core。
// ============================================================

let transitionLeave:
  ((el: Element, props: any, onDone: () => void) => void) | null = null

/** 由 Transition 组件注册离开动画实现 */
export function registerTransitionLeave(
  fn: (el: Element, props: any, onDone: () => void) => void,
): void {
  transitionLeave = fn
}

export function playTransitionLeave(
  el: Element,
  props: any,
  onDone: () => void,
): void {
  if (transitionLeave) transitionLeave(el, props, onDone)
  else onDone()
}
