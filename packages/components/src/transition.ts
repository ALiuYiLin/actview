// ============================================================
// Transition / Teleport — 内置组件
//   Teleport：DOM 传送（完整）
//   Transition：单子节点进入/离开过渡（增强：mode / appear / JS 钩子）
//
// 识别方式：vnode.type 为标记对象（带 __builtin + __setup 形状，
//   满足 isComponentVNode 的组件判定，但 renderer 在组件分支之前优先
//   走 __builtin 内置分支）
//
// 本模块建立在 @actview/runtime-core 的协议与 @actview/runtime-dom 的 DOM 能力之上。
// ============================================================

import { defineComponent } from '@actview/runtime-core'
import {
  getChildren,
  joinSsrSerializedNodes,
  registerBuiltin,
  toVNode,
} from '@actview/runtime-core'
import type {
  InternalVNode,
  InternalComponentInstance,
  SsrSerializedNode,
} from '@actview/runtime-core'
import {
  hydrateChildren,
  hydrateRoot,
  patchChildren,
  registerTransitionLeave,
  unmountChildren,
} from '@actview/runtime-dom'

// ------------------------------------------------------------
// Teleport：把 children 渲染到指定容器（to 选择器/元素/null=内联）
// ------------------------------------------------------------

export const Teleport = /* @__PURE__ */ {
  __builtin: 'teleport',
  __setup: () => () => null, // 仅满足组件形状；实际渲染走内置分支
} as any

/** 解析 to：选择器 =》 元素；Element =》 原样；null/未定义 =》 当前容器（内联） */
export function resolveTeleportTarget(
  to: any,
  fallback: Element | null,
): Element | null {
  if (to == null) return fallback
  if (typeof to === 'string') return document.querySelector(to)
  if (to instanceof Element || (to && to.nodeType === 1)) return to
  return fallback
}

/** 挂载 Teleport：children 挂到目标容器，记录挂载节点以便卸载/迁移 */
export function mountTeleport(
  vnode: InternalVNode,
  container: Element | null,
  parent?: InternalComponentInstance | null,
) {
  const target = resolveTeleportTarget(vnode.props?.to, container)
  vnode.el = null
  if (!target) {
    console.warn('[actview] Teleport: 目标容器不存在，跳过渲染')
    return null
  }
  vnode.__avChildren = patchChildrenSafe(
    null,
    getChildren(vnode),
    target,
    undefined,
    parent,
  )
  return null
}

/** 更新 Teleport：to 变化 =》 迁移 DOM；children 变化 =》 目标容器上 patch */
export function patchTeleport(
  oldVnode: InternalVNode,
  newVnode: InternalVNode,
  container: Element | null,
  parent?: InternalComponentInstance | null,
) {
  const oldTarget = resolveTeleportTarget(oldVnode.props?.to, container)
  const newTarget = resolveTeleportTarget(newVnode.props?.to, container)
  if (oldTarget && newTarget && oldTarget !== newTarget) {
    // 目标变化：把旧 DOM 迁移到新目标（先移动再继续 patch）
    const nodes = oldVnode.__avChildren ?? []
    for (const n of nodes) if (n?.el?.parentNode) newTarget.appendChild(n.el)
  }
  newVnode.el = null
  const base = newTarget ?? oldTarget ?? container
  if (base) {
    newVnode.__avChildren = patchChildrenSafe(
      getChildren(oldVnode),
      getChildren(newVnode),
      base,
      oldVnode,
      parent,
    )
  }
}

/** 卸载 Teleport：从目标容器移除挂载的 DOM */
export function unmountTeleport(vnode: InternalVNode) {
  const nodes = vnode.__avChildren ?? []
  for (const n of nodes) {
    if (n && n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el)
  }
  vnode.__avChildren = []
}

// ------------------------------------------------------------
// Transition：单子节点进入/离开过渡
//   - CSS 类模式：+enter-from/-active → rAF×2 → +enter-to → 清理
//   - JS 钩子模式：onBeforeEnter/onEnter(done)/onAfterEnter（替代 CSS 类）
//   - mode="out-in"：旧节点离开动画完成后新节点再进入
//   - appear：首次挂载也播放进入动画（默认不播放，对齐 Vue）
// ------------------------------------------------------------

export const Transition = /* @__PURE__ */ {
  __builtin: 'transition',
  __setup: () => () => null, // 仅满足组件形状；实际渲染走内置分支
} as any

/** 获取元素生效的过渡时长（秒）；0 = 无过渡 =》 立即完成 */
function getTransitionDuration(el: Element): number {
  const s = window.getComputedStyle(el)
  const d = parseFloat(s.transitionDuration || '0')
  return isNaN(d) ? 0 : d
}

/** 双 rAF（Vue 同款：确保 enter-from 类生效后再切到 enter-to） */
function doubleRaf(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

/** 等待 transitionend 或时长兜底 */
function waitForEnd(el: Element, ms: number, onDone: () => void) {
  if (ms <= 0) {
    onDone() // 无过渡：立即完成（同步）
    return
  }
  let done = false
  const finish = () => {
    if (done) return
    done = true
    el.removeEventListener('transitionend', finish)
    onDone()
  }
  el.addEventListener('transitionend', finish)
  // 兜底：时长 + 100ms，防 transitionend 不触发
  setTimeout(finish, ms + 100)
}

function addClass(el: Element, ...names: string[]) {
  for (const n of names) el.classList.add(n)
}
function removeClass(el: Element, ...names: string[]) {
  for (const n of names) el.classList.remove(n)
}

/** 播放进入动画：JS 钩子优先，否则 CSS 类 */
function playEnter(el: Element, props: any) {
  const p = props || {}
  if (p.onEnter) {
    p.onBeforeEnter?.(el)
    p.onEnter(el, () => p.onAfterEnter?.(el))
    return
  }
  const base = p.name || 'v'
  addClass(el, `${base}-enter-from`, `${base}-enter-active`)
  doubleRaf().then(() => {
    removeClass(el, `${base}-enter-from`)
    addClass(el, `${base}-enter-to`)
    const ms = p.duration ?? getTransitionDuration(el) * 1000
    waitForEnd(el, ms, () => {
      removeClass(el, `${base}-enter-to`, `${base}-enter-active`)
    })
  })
}

/** 播放离开动画，结束后回调（onDone 里执行真实卸载） */
export function playLeave(el: Element, props: any, onDone: () => void) {
  const p = props || {}
  if (p.onLeave) {
    p.onBeforeLeave?.(el)
    p.onLeave(el, () => {
      p.onAfterLeave?.(el)
      onDone()
    })
    return
  }
  const base = p.name || 'v'
  const ms = p.duration ?? getTransitionDuration(el) * 1000
  addClass(el, `${base}-leave-from`, `${base}-leave-active`)
  doubleRaf().then(() => {
    removeClass(el, `${base}-leave-from`)
    addClass(el, `${base}-leave-to`)
    waitForEnd(el, ms, onDone)
  })
}

/** 让全部旧子节点播放离开动画，全部结束后回调（out-in 模式用） */
function leaveAll(oldChildren: any[], props: any, onAllDone: () => void) {
  const pending: Element[] = []
  for (const oc of oldChildren) {
    const el = oc?.el
    if (el && el.parentNode) {
      pending.push(el)
      playLeave(el, props, () => {
        if (el.parentNode) el.parentNode.removeChild(el)
        const i = pending.indexOf(el)
        if (i >= 0) pending.splice(i, 1)
        if (pending.length === 0) onAllDone()
      })
    }
  }
  if (pending.length === 0) onAllDone()
}

/**
 * 挂载 Transition：挂载单子节点；appear 才播放进入动画（Vue 语义）
 */
export function mountTransition(
  vnode: InternalVNode,
  container: Element | null,
  parent?: InternalComponentInstance | null,
) {
  const children = normalizeSingle(getChildren(vnode))
  vnode.el = null
  if (!children) return null
  const child = toVNodeSafe(children)
  patchChildrenSafe(null, [child], container, undefined, parent)
  const el = child?.el
  if (el && vnode.props?.appear) playEnter(el, vnode.props)
  vnode.__avChildren = [child]
  return null
}

/**
 * 更新 Transition：子节点变化时旧节点播 leave（延迟卸载）+ 新节点进入。
 * mode="out-in"：旧节点离开动画完成后新节点再进入。
 */
export function patchTransition(
  oldVnode: InternalVNode,
  newVnode: InternalVNode,
  container: Element | null,
  parent?: InternalComponentInstance | null,
) {
  const props = newVnode.props
  const oldChildren = oldVnode.__avChildren ?? []
  const newChildren = normalizeSingle(getChildren(newVnode))
  newVnode.el = null
  newVnode.__avChildren = []

  if (newChildren == null) {
    // 子节点被移除：旧节点播 leave 后卸载
    leaveAll(oldChildren, props, () => {})
    return
  }

  const newChild = toVNodeSafe(newChildren)

  const mountNew = () => {
    patchChildrenSafe(null, [newChild], container, undefined, parent)
    const newEl = newChild?.el
    if (newEl) playEnter(newEl, props)
    newVnode.__avChildren = [newChild]
  }

  if (props?.mode === 'out-in') {
    // 先离开旧，全部完成后进入新
    leaveAll(oldChildren, props, mountNew)
    return
  }

  // 默认 / in-out：先进入新，同时离开旧
  mountNew()
  leaveAll(oldChildren, props, () => {})
}

/** 卸载 Transition（组件树整体拆除）：直接卸载子节点，无动画 */
export function unmountTransition(vnode: InternalVNode) {
  const nodes = vnode.__avChildren ?? []
  for (const n of nodes) {
    if (n && n.el && n.el.parentNode) n.el.parentNode.removeChild(n.el)
  }
  vnode.__avChildren = []
}

// ------------------------------------------------------------
// 工具（避免与 renderer 内部函数耦合：renderer 只传普通 children）
// ------------------------------------------------------------

/** 单子节点归一化：取第一个子节点（Transition 只支持单子节点） */
function normalizeSingle(children: any): any {
  if (children == null || typeof children === 'boolean') return null
  const arr = Array.isArray(children) ? children : [children]
  const real = arr.filter((c) => c != null && c !== false && c !== true)
  if (real.length > 1) {
    console.warn('[actview] Transition 只支持单个子节点，取第一个')
  }
  return real[0] ?? null
}

/** 把 children 包装为 vnode（字符串 =》 文本 vnode） */
function toVNodeSafe(child: any): any {
  if (child != null && typeof child === 'object' && child.$$typeof) return child
  if (typeof child === 'string' || typeof child === 'number') {
    return {
      $$typeof: Symbol.for('actview.element'),
      type: Symbol.for('actview.text'),
      key: null,
      ref: null,
      props: { text: String(child) },
    }
  }
  return child
}

/** 简化 children patch：挂载/更新到目标容器，返回 vnode 列表（带 el） */
function patchChildrenSafe(
  oldChildren: any,
  newChildren: any,
  container: Element | null,
  oldVnode?: InternalVNode,
  parent?: InternalComponentInstance | null,
): (InternalVNode | null)[] {
  if (!container) return []
  return patchChildren(oldChildren, newChildren, container, oldVnode, parent)
}

// ------------------------------------------------------------
// TransitionGroup：列表增删过渡
//   给列表每一项打 __transitionGroup 标记；renderer 的 unmount 检测到
//   标记后播放 leave 动画再延迟移除 DOM（列表项删除动画）。
// ------------------------------------------------------------

const Fragment = Symbol.for('actview.fragment')

export const TransitionGroup = defineComponent(function (props: any) {
  return () => {
    const children = props.children
    const list: (InternalVNode | null)[] = Array.isArray(children)
      ? children
      : children != null && children !== false && children !== true
        ? [children]
        : []
    for (const c of list) {
      if (c) {
        c.__transitionGroup = { name: props.name }
      }
    }
    return {
      $$typeof: Symbol.for('actview.element'),
      type: Fragment,
      key: null,
      ref: null,
      props: { children: list },
    }
  }
})

// ------------------------------------------------------------
// 水合 / SSR / 协议注册
// ------------------------------------------------------------

/** Transition 水合：单子节点子树配对（SSR 已输出其渲染结果），跳过 appear 动画 */
function hydrateTransition(
  vnode: InternalVNode,
  container: Element,
  cursor: any,
  parent: InternalComponentInstance | null,
): any {
  const children = getChildren(vnode)
  const child = Array.isArray(children) ? children[0] : children
  const cv = toVNode(child)
  const out = hydrateRoot(cv, container, cursor, parent)
  vnode.el = null
  vnode.__avChildren = cv ? [cv] : []
  return out
}

/** 递归收集 vnode 列表中的真实 DOM（组件/Fragment 多根嵌套，vnode.el） */
function collectEls(list: any[], out: Node[]) {
  for (const n of list) {
    if (!n) continue
    if (Array.isArray(n)) collectEls(n, out)
    else if (n.el) out.push(n.el)
  }
}

/** Teleport 水合：SSR 内联输出 → 当前位置配对后移动 DOM 到目标 */
function hydrateTeleport(
  vnode: InternalVNode,
  container: Element,
  cursor: any,
  parent: InternalComponentInstance | null,
): any {
  vnode.el = null
  const out = hydrateChildren(getChildren(vnode), container, cursor, parent)
  vnode.__avChildren = out
  const to = vnode.props?.to
  if (to != null) {
    const target = resolveTeleportTarget(to, container)
    if (target) {
      const els: Node[] = []
      collectEls(out, els)
      for (const el of els) {
        if (el.parentNode && el.parentNode !== target) target.appendChild(el)
      }
    } else {
      console.warn(
        `[actview] hydrate 不匹配（客户端优先重建）: Teleport 目标容器不存在（${String(to)}），内容留在原位`,
      )
    }
  }
  return null
}

function toChildrenArray(children: any): any[] {
  if (children == null || typeof children === 'boolean') return []
  return Array.isArray(children) ? children.flat(Infinity) : [children]
}

function serializeBuiltinChildren(
  vnode: InternalVNode,
  serialize: (node: InternalVNode) => string,
): string {
  return toChildrenArray(getChildren(vnode)).map(serialize).join('')
}

function serializeBuiltinChildrenAsync(
  vnode: InternalVNode,
  serialize: (node: InternalVNode) => Promise<string>,
): Promise<string> {
  return Promise.all(toChildrenArray(getChildren(vnode)).map(serialize)).then(
    (parts) => parts.join(''),
  )
}

function serializeBuiltinResult(
  vnode: InternalVNode,
  serialize: (node: InternalVNode) => SsrSerializedNode,
): SsrSerializedNode {
  return joinSsrSerializedNodes(
    toChildrenArray(getChildren(vnode)).map(serialize),
  )
}

function serializeBuiltinResultAsync(
  vnode: InternalVNode,
  serialize: (node: InternalVNode) => Promise<SsrSerializedNode>,
): Promise<SsrSerializedNode> {
  return Promise.all(toChildrenArray(getChildren(vnode)).map(serialize)).then(
    joinSsrSerializedNodes,
  )
}

registerBuiltin('teleport', {
  mount: mountTeleport,
  patch: patchTeleport,
  unmount(vnode: InternalVNode) {
    unmountChildren(vnode)
    unmountTeleport(vnode)
  },
  hydrate: hydrateTeleport,
  serialize: serializeBuiltinChildren,
  serializeAsync: serializeBuiltinChildrenAsync,
  serializeResult: serializeBuiltinResult,
  serializeResultAsync: serializeBuiltinResultAsync,
  passthroughHost: true,
})

registerBuiltin('transition', {
  mount: mountTransition,
  patch: patchTransition,
  unmount(vnode: InternalVNode) {
    unmountChildren(vnode)
    unmountTransition(vnode)
  },
  hydrate: hydrateTransition,
  serialize: serializeBuiltinChildren,
  serializeAsync: serializeBuiltinChildrenAsync,
  serializeResult: serializeBuiltinResult,
  serializeResultAsync: serializeBuiltinResultAsync,
})

registerTransitionLeave(playLeave)
