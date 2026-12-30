import {
  queuePostHooks,
  getBuiltin,
  isComponentVNode,
  normalizeChildren,
  toVNode,
} from '@actview/runtime-core/internal'
import type { InternalVNode } from '@actview/runtime-core/internal'
import { collectDomEls, applyRef } from './dom'
import { untrackControlled } from './forms'
import { playTransitionLeave } from '../transition'

// ============================================================
// 卸载 — 递归 children、组件/内置/keep-alive/过渡分支
// ============================================================

/**
 * 递归卸载 vnode 的 children：触发嵌套组件 onUnmounted（DOM 移除由各层
 * collectDomEls 幂等完成）。__avChildren 是 patchChildren 缓存的真实 vnode
 * 列表（含文本包装）；缺失时（如手动构造的 vnode）从 props.children 归一化兜底。
 * 组件 vnode 不在此处理（其 subTree 由 unmount 组件分支递归）。
 */
export function unmountChildren(vnode: InternalVNode) {
  const children: (InternalVNode | null)[] = vnode.__avChildren?.length
    ? vnode.__avChildren
    : normalizeChildren(vnode.props?.children).map(toVNode)
  for (const child of children) {
    if (child != null) unmount(child)
  }
}

export function unmount(
  vnode: InternalVNode | null,
  container?: Element,
  index?: number,
) {
  if (vnode == null) return
  // keep-alive 缓存：DOM 移入隐藏容器、实例保留（不销毁、不停 effect），
  // 重新激活时从缓存恢复；失活触发 deactivated；超出 max 淘汰最旧
  const keepAlive = vnode.__keepAlive
  if (keepAlive) {
    const { cache, storage, key, max } = keepAlive
    const el = vnode.component?.subTree?.el ?? vnode.el
    if (el && el.parentNode) (storage as Element).appendChild(el)
    cache.set(key, vnode)
    queuePostHooks(vnode.component?.deactivated)
    // max LRU 淘汰：超出上限时卸载最旧缓存项
    if (max != null) {
      while (cache.size > max) {
        const oldestKey = cache.keys().next().value
        const oldest = cache.get(oldestKey)
        oldest?.component?.unmount?.()
        cache.delete(oldestKey)
      }
    }
    delete vnode.__keepAlive
    // 失活后组件不在树中：模板 ref 置 null（重新激活时由 patch 重新绑定实例）
    applyRef(vnode.ref, null)
    return
  }
  // TransitionGroup：列表项删除动画 —— 播放 leave 后延迟卸载
  const transitionGroup = vnode.__transitionGroup
  if (transitionGroup) {
    const el = (vnode.component?.subTree?.el ?? vnode.el) as Element | null
    if (el && el.parentNode) {
      playTransitionLeave(el, transitionGroup, () => {
        if (el.parentNode) el.parentNode.removeChild(el)
        vnode.component?.unmount?.()
      })
    } else {
      vnode.component?.unmount?.()
    }
    // 延迟卸载期间组件已离开树：ref 立即置 null
    applyRef(vnode.ref, null)
    return
  }
  // 内置组件：按注册协议卸载
  const builtin = getBuiltin(vnode.type)
  if (builtin) {
    builtin.unmount(vnode, container, index)
    return
  }
  // 组件：先停止其更新 effect，防止响应式变化操作已移除的 DOM
  if (isComponentVNode(vnode)) {
    vnode.component?.unmount?.()
  } else {
    // 原生元素 / Fragment / 文本：递归 children——嵌套在元素/Fragment 里的
    // 组件同样要触发 onUnmounted。此前只递归组件 subTree 一层，会漏掉更深层
    // 组件（例如 Teleport 到 body 的浮层内容无法执行清理）。
    if (vnode.el) untrackControlled(vnode.el as Element) // 受控元素移出还原表（幂等）
    unmountChildren(vnode)
  }
  // 移除 vnode 子树的所有真实 DOM：组件 render 返回 Fragment 时组件 vnode.el
  // 为 null（Fragment 无自身 DOM），必须沿子树收集全部 DOM 逐一移除。
  // 不做 childNodes[index] 兜底——vnode 索引 ≠ DOM 索引（Fragment 无 DOM /
  // 文本混排时 childNodes[index] 会误删后续兄弟，如 [frag(null), b] 替换
  // frag 时 index=0 删掉 b）。文本 vnode 有持久 el（patchVNode 继承），
  // collectDomEls 已覆盖；空文本无 DOM 本就不该删。
  const domEls = collectDomEls(vnode)
  if (domEls.length > 0) {
    for (const el of domEls) {
      if (el && el.parentNode) el.parentNode.removeChild(el)
    }
  }
  // 模板引用：卸载时置 null
  applyRef(vnode.ref, null)
}
