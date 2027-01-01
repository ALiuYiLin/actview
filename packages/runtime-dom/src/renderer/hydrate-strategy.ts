import { applyRef } from './dom'
import { patchProps } from './props'
import { SSR_TEXT_SEPARATOR_DATA } from '@actview/runtime-core'
import type { InternalVNode } from '@actview/runtime-core'
import type { HydrateCursor } from '../types'

/** 水合不匹配：客户端优先重建 */
export function warnMismatch(msg: string) {
  console.warn('[actview] hydrate 不匹配（客户端优先重建）:', msg)
}

/** SSR 在相邻文本节点之间插入的专用注释节点 */
function isSsrTextSeparator(node: ChildNode | null): boolean {
  return (
    !!node &&
    node.nodeType === 8 &&
    (node as Comment).data === SSR_TEXT_SEPARATOR_DATA
  )
}

/**
 * 跳过并移除 SSR 文本分隔注释。它们只用于保留相邻文本边界，
 * hydration 匹配完成后不应残留在 DOM 中。
 */
function skipSsrTextSeparators(cursor: HydrateCursor): void {
  while (isSsrTextSeparator(cursor.node)) {
    const separator = cursor.node!
    cursor.node = separator.nextSibling
    separator.remove()
  }
}

/** class 差异检测（调试辅助）：SSR 输出与客户端 props 不一致时告警 */
function warnClassDiff(
  el: Element,
  props: Record<string, any> | null | undefined,
) {
  if (!props) return
  const key = 'class' in props ? 'class' : 'className' in props ? 'className' : null
  if (!key) return
  const client = typeof props[key] === 'string' ? props[key] : ''
  const ssr = el.getAttribute('class')
  if (ssr !== client && ssr !== null) {
    warnMismatch(`class 不一致：SSR「${ssr}」vs 客户端「${client}」`)
  }
}

/**
 * 尝试复用 cursor 指向的元素。
 * 匹配：写入 vnode.el，应用属性（skipControlled）与 ref，返回元素；
 * 不匹配：删除当前节点并推进 cursor，返回 null（调用方按客户端优先重建）。
 */
export function matchHydrateElement(
  vnode: InternalVNode,
  cursor: HydrateCursor,
): Element | null {
  const dom = cursor.node
  const tag = vnode.type as string
  if (
    !dom ||
    dom.nodeType !== 1 ||
    (dom as Element).tagName.toLowerCase() !== tag
  ) {
    warnMismatch(`期望 <${tag}>，实际 ${dom ? dom.nodeName : '无节点'}`)
    const next = dom?.nextSibling ?? null
    if (dom) dom.remove()
    cursor.node = next
    return null
  }
  const el = dom as Element
  vnode.el = el
  warnClassDiff(el, vnode.props)
  // 全量 setProp：事件绑定 + 属性修正；受控表单只记录标记、不覆盖 SSR 值
  patchProps(null, vnode.props, el, { skipControlled: true })
  applyRef(vnode.ref, el)
  return el
}

/** 水合文本节点：匹配复用，不匹配/缺失则原位重建；推进 cursor */
export function hydrateTextNode(
  vnode: InternalVNode,
  text: string,
  container: Element,
  cursor: HydrateCursor,
): Text {
  skipSsrTextSeparators(cursor)
  const dom = cursor.node
  if (!dom || dom.nodeType !== 3) {
    warnMismatch(`期望文本「${text}」`)
    const next = dom?.nextSibling ?? null
    if (dom) dom.remove()
    cursor.node = next
    skipSsrTextSeparators(cursor)
    const el = document.createTextNode(text)
    if (cursor.node) container.insertBefore(el, cursor.node)
    else container.appendChild(el)
    vnode.el = el
    return el
  }
  if (dom.textContent !== text) {
    warnMismatch(
      `文本不一致：SSR「${dom.textContent}」vs 客户端「${text}」`,
    )
    dom.textContent = text
  }
  vnode.el = dom
  cursor.node = dom.nextSibling
  skipSsrTextSeparators(cursor)
  return dom as Text
}

/** 删除容器内 cursor 之后的剩余节点（服务端多输出的） */
export function cleanupRemaining(container: Element, cursor: HydrateCursor) {
  let n = cursor.node
  while (n) {
    const next = n.nextSibling
    n.remove()
    n = next
  }
  void container
}
