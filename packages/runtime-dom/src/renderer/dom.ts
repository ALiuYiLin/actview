import { getBuiltin, isComponentVNode } from '@actview/runtime-core/internal'
import type { InternalVNode } from '@actview/runtime-core/internal'

// ============================================================
// DOM 主机操作 — SVG 元素创建、ref 回调、vnode ↔ DOM 定位
// ============================================================

// ------------------------------------------------------------
// SVG 命名空间 — createElementNS 渲染 SVG 元素
// ------------------------------------------------------------

export const SVG_NS = 'http://www.w3.org/2000/svg'

const SVG_TAGS = new Set(
  (
    'svg,animate,animateMotion,animateTransform,circle,clipPath,defs,desc,' +
    'ellipse,feBlend,feColorMatrix,feComponentTransfer,feComposite,feConvolveMatrix,' +
    'feDiffuseLighting,feDisplacementMap,feDistantLight,feDropShadow,feFlood,feFuncA,' +
    'feFuncB,feFuncG,feFuncR,feGaussianBlur,feImage,feMerge,feMergeNode,feMorphology,' +
    'feOffset,fePointLight,feSpecularLighting,feSpotLight,feTile,feTurbulence,filter,' +
    'foreignObject,g,image,line,linearGradient,marker,mask,metadata,mpath,path,pattern,' +
    'polygon,polyline,radialGradient,rect,set,stop,symbol,switch,text,textPath,tspan,' +
    'use,view'
  ).split(',')
)

/** 按标签创建元素：SVG 元素走 createElementNS，其余 createElement */
export function createElement(tag: string): Element {
  return SVG_TAGS.has(tag)
    ? document.createElementNS(SVG_NS, tag)
    : document.createElement(tag)
}

/**
 * 模板引用：vnode.ref（函数或 { value }）在挂载/更新/卸载时回调。
 * 元素 ref → DOM；组件 ref → 组件实例（由 mountComponent 调用）。
 */
export function applyRef(ref: any, value: any) {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else if (ref && typeof ref === 'object') ref.value = value
}

/**
 * 收集 vnode 子树中所有真实 DOM 元素（文档顺序）。
 * 普通节点 =》 [el]；组件/Fragment 递归（__avChildren 为 patchChildren 缓存的
 * vnode 列表，文本节点 el 持久化，可精确定位）。用于 keyed diff 插入/移动：
 * Fragment 根组件可能贡献多个 DOM 节点，需全部插入。
 */
export function collectDomEls(
  vnode: InternalVNode | null,
  out: Node[] = [],
): Node[] {
  if (vnode == null) return out
  if (vnode.el != null) {
    out.push(vnode.el)
    return out
  }
  // 组件：取子树（subTree 更新后 el 已刷新）
  if (vnode.component?.subTree) {
    collectDomEls(vnode.component.subTree, out)
    return out
  }
  // Fragment：children 列表
  if (Array.isArray(vnode.__avChildren)) {
    for (const child of vnode.__avChildren) collectDomEls(child, out)
  }
  return out
}

/** 取 vnode 子树中第一个真实 DOM 元素（锚点计算用） */
export function firstDomEl(vnode: InternalVNode | null): Node | null {
  const els = collectDomEls(vnode)
  return els.length > 0 ? els[0] : null
}

/**
 * 子树结束后的下一个兄弟（对齐 Vue getNextHostNode，renderer.ts:2403）：
 *   - 组件 → 递归 subTree
 *   - 元素/文本 → el.nextSibling
 *   - Fragment → 末尾子 DOM 的 nextSibling
 *   - Teleport → null（内容在 target 容器，不参与本容器的 nextSibling 搜索，
 *     对齐 Vue #9071/#9313）
 * 用于「替换/挂载锚点」：新节点应插到旧子树之后（保持兄弟顺序）。
 */
export function getNextHostNode(vnode: InternalVNode | null): Node | null {
  if (vnode == null) return null
  if (getBuiltin(vnode.type)?.passthroughHost) return null
  if (isComponentVNode(vnode)) {
    return vnode.component?.subTree
      ? getNextHostNode(vnode.component.subTree)
      : null
  }
  if (vnode.el != null) {
    return (vnode.el.nextSibling as Node | null) ?? null
  }
  if (Array.isArray(vnode.__avChildren)) {
    let last: Node | null = null
    for (const child of vnode.__avChildren) {
      // Teleport 内容在 target 容器，不参与本容器的 nextSibling 搜索
      // （对齐 Vue teleportEnd 跳过 #9071/#9313）——否则取到 target 里的
      // 节点作 anchor，jsdom/真实浏览器 insertBefore 抛 NotFoundError，
      // 组件更新中断（props 不响应 / provide 断链）
      if (getBuiltin(child?.type)?.passthroughHost) continue
      const els = collectDomEls(child)
      if (els.length) last = els[els.length - 1]
    }
    return last ? (last.nextSibling as Node | null) : null
  }
  return null
}
