// ============================================================
// 渲染器核心 — VNode → 真实 DOM
//   patch(oldVnode, newVnode, container)
//   oldVnode 为 null → 挂载；type/key 相同 → 更新；否则替换
// ============================================================

import {
  mountComponent,
  updateProps,
  queuePostHooks,
  isComponentVNode,
  resolveDynamicVNode,
  getBuiltin,
  resolveVNodeKind,
} from '@actview/runtime-core'
import type {
  InternalVNode,
  InternalComponentInstance,
  RendererDeps,
} from '@actview/runtime-core'
import { createElement, applyRef, collectDomEls, getNextHostNode } from './dom'
import { patchProps } from './props'
import { setSelectValue, setInputValue } from './forms'
import { createChildren } from './children'
import { unmount } from './unmount'
import type { HydrateContext } from '../types'
import { hydrateTextNode, matchHydrateElement } from './hydrate-strategy'

// ------------------------------------------------------------
// patch 入口
// ------------------------------------------------------------

/**
 * patch 入口。parent 为父组件实例（Context 继承来源）；
 * 由组件 update() 传入自身实例，沿挂载链传递到子组件 mountComponent。
 */
export function patch(
  oldVnode: InternalVNode | null,
  newVnode: InternalVNode | null,
  container: Element,
  index?: number,
  parent?: InternalComponentInstance | null,
  anchor?: Node | null,
) {
  newVnode = resolveDynamicVNode(newVnode)
  if (oldVnode == null) {
    // 通用挂载（默认 append 末尾）；同索引 diff 的精确插入见 patchChildren
    // （sameIndexAnchor——childNodes[index] 在 Fragment 递归挂载下索引错位）；
    // 组件更新（lazy 加载完成 subtree null→实节点）传显式 anchor
    mountVNode(newVnode, container, parent, anchor)
    return
  }
  if (newVnode == null) {
    unmount(oldVnode)
    return
  }
  // 同一对象短路：组件未重渲染时缓存 subTree 被当 newVnode 继续 patch（自我
  // patch）。若不短路，keyed diff 会对同一 vnode 执行 mount+unmount，
  // mountVNode 无条件重建覆盖 vnode.el =》 旧 DOM 残留累积（语言切换 .title +1）
  if (oldVnode === newVnode) return
  // type 与 key 都相同 → 走更新；否则整体替换
  if (oldVnode.type === newVnode.type && oldVnode.key === newVnode.key) {
    patchVNode(oldVnode, newVnode, container, index, parent, anchor)
    // ref 在 patch 之后同步：组件实例 / DOM 已经就绪
    updateRef(oldVnode, newVnode)
  } else if (newVnode.component?.isActive?.()) {
    // keep-alive 缓存命中：旧组件先卸载（走缓存分支，DOM 移入隐藏容器），
    // 再复用缓存实例更新；实例已失效（如 Suspense 的 fallback 替换后）则重建
    unmount(oldVnode, container, index)
    patchComponent(oldVnode, newVnode, container, parent)
    // unmount 已清旧 ref；缓存实例复用后为新 ref 重新绑定组件实例
    if (newVnode.ref) applyRef(newVnode.ref, newVnode.component)
  } else {
    replace(oldVnode, newVnode, container, index, parent, anchor)
  }
}

export function render(vnode: InternalVNode, container: Element) {
  patch(null, vnode, container)
}

/** ref 对应的绑定值：组件 → 实例，原生元素 → DOM；其它 VNode 暂不支持 ref */
function resolveRefValue(vnode: InternalVNode | null): any {
  if (vnode == null) return null
  if (isComponentVNode(vnode)) return vnode.component ?? null
  if (typeof vnode.type === 'string') return vnode.el ?? null
  return null
}

/** 同一 VNode 更新时同步 ref：切换时旧 ref 置 null，新 ref 绑定新值 */
function updateRef(oldVnode: InternalVNode, newVnode: InternalVNode) {
  const oldValue = resolveRefValue(oldVnode)
  const newValue = resolveRefValue(newVnode)
  // Text / Fragment / 内置组件暂不支持模板引用：不触发用户回调
  if (oldValue == null && newValue == null) return

  const oldRef = oldVnode.ref
  const newRef = newVnode.ref
  if (oldRef === newRef) {
    // 同一个 ref 对象，但组件实例 / DOM 节点被替换时也要重新绑定
    if (newRef && newValue != null && newValue !== oldValue) {
      applyRef(newRef, newValue)
    }
    return
  }
  if (oldRef && oldValue != null) applyRef(oldRef, null)
  if (!newRef || newValue == null) return
  applyRef(newRef, newValue)
}

export function mountVNode(
  vnode: InternalVNode | null,
  container: Element | null,
  parent?: InternalComponentInstance | null,
  anchor?: Node | null,
  ctx?: HydrateContext,
): any {
  vnode = resolveDynamicVNode(vnode)
  if (vnode == null || typeof vnode === 'boolean') return null

  const kind = resolveVNodeKind(vnode)

  // 内置组件：按 components 注册的协议分发
  if (kind === 'builtin') {
    const builtin = getBuiltin(vnode.type)!
    if (ctx) {
      if (builtin.hydrate) {
        return builtin.hydrate(
          vnode,
          container as Element,
          ctx.cursor,
          parent ?? null,
        )
      }
      if (!isComponentVNode(vnode)) return null
    } else {
      return builtin.mount(vnode, container, parent)
    }
  }

  // 组件（含 hydrate 模式下缺少 hydrate 协议、但仍是组件形状的内置类型）
  if (
    kind === 'component' ||
    (kind === 'builtin' && ctx && isComponentVNode(vnode))
  ) {
    // 注入渲染依赖（patch/applyRef）→ 组件挂载不反向 import 本模块。
    // anchor：组件首次渲染 subtree 的插入位置；getNextHostNode：组件更新
    // 时 subtree 挂载/重挂的锚点重算（对齐 Vue）
    const deps: RendererDeps = {
      patch,
      applyRef,
      anchor,
      getNextHostNode,
      unmount,
    }
    if (ctx) {
      deps.hydrate = { cursor: ctx.cursor, container }
      deps.hydrateVNode = (v, c, _cursor, p) => ctx.hydrateNode(v, c, p)
    }
    mountComponent(vnode, container, parent, deps)
    // KeepAlive 内首次挂载：activated 同样走 post-render 队列（对齐 Vue）
    if (!ctx && vnode.__keepAlive && vnode.component) {
      queuePostHooks(vnode.component.activated)
    }
    return vnode.el
  }

  // Fragment：自身无 DOM，children 直接挂父容器（挂载锚点 = 传入 anchor，
  // 即 Fragment 应插入的位置——父 diff 上下文提供；不引入额外锚点节点，
  // 避免打破 childNodes[index] 定位假设）
  if (kind === 'fragment') {
    vnode.el = null
    if (ctx) {
      vnode.__avChildren = ctx.hydrateChildren(
        vnode.props?.children,
        container as Element,
        parent ?? null,
      )
      return vnode.__avChildren
    }
    vnode.__avChildren = patchChildren(
      null,
      vnode.props?.children,
      container as Element,
      undefined,
      parent,
      anchor,
    )
    return null
  }
  // 文本
  if (kind === 'text') {
    // 空文本不创建节点（避免残留空文本节点），下次非空时在 patch 中创建
    const text = vnode.props?.text ?? ''
    if (text === '') {
      vnode.el = null
      return null
    }
    if (ctx) {
      return hydrateTextNode(vnode, text, container as Element, ctx.cursor)
    }
    const el = document.createTextNode(text)
    vnode.el = el
    if (anchor) container?.insertBefore(el, anchor)
    else container?.appendChild(el)
    return el
  }

  // 未知 VNode 类型：水合时与旧 hydrateRoot 保持一致返回 null
  if (kind === 'unknown' && ctx) return null

  // 原生元素：水合模式先尝试复用 cursor 指向的节点
  if (ctx) {
    const hydrated = matchHydrateElement(vnode, ctx.cursor)
    if (hydrated) {
      // 属性/ref 已由 matchHydrateElement 处理；children 使用元素内部游标
      const hasDanger = vnode.props?.dangerouslySetInnerHTML != null
      vnode.__avChildren = hasDanger
        ? []
        : ctx.hydrateElementChildren(
            hydrated,
            vnode.props?.children,
            parent ?? null,
          )
      ctx.cursor.node = hydrated.nextSibling
      return hydrated
    }
    // mismatch：当前节点已移除、cursor 已推进；以 cursor 为锚点按客户端重建
    anchor = ctx.cursor.node
  }

  // 原生元素（普通挂载 / 水合 mismatch 重建）
  const el = createElement(vnode.type as string)
  vnode.el = el
  patchProps(null, vnode.props, el)
  // textarea 特例（React 语义）：children 是 value 的声明形态，不渲染为文本
  // 节点；无 value prop 时 children 文本作为初始 value
  let children = vnode.props?.children
  if (vnode.type === 'textarea') {
    if (vnode.props?.value == null && children != null) {
      const text = Array.isArray(children)
        ? children.map((c: any) => (c == null ? '' : String(c))).join('')
        : children
      if (text != null) setInputValue(el, String(text))
    }
    children = undefined
  }
  const isSelect = vnode.type === 'select'
  // 前序插入（AI-002）：先接入容器再挂载子元素——子元素 ref 回调触发时，
  // 当前宿主元素及整条祖先链已连接（isConnected === true，对齐 React 的
  // mutation 阶段先 placement 后挂子）。
  // 注意语义：ref 仍 inline 触发，触发时该元素的后续兄弟/后代尚未挂载，
  // 子树部分可见（与 React/Vue 的"整树完成后设 ref"不同，见 docs/issues/AI-002.md）。
  if (anchor) container?.insertBefore(el, anchor)
  else container?.appendChild(el)
  // dangerouslySetInnerHTML：直接注入 HTML，忽略 children（React 语义）
  const hasDanger = vnode.props?.dangerouslySetInnerHTML != null
  vnode.__avChildren = hasDanger
    ? []
    : patchChildren(null, children, el, undefined, parent)
  // select 受控值在 children（options）挂载后再应用——patchProps 时 options
  // 未就绪，value → selected 无法匹配
  if (isSelect && vnode.props?.value != null) {
    setSelectValue(el as HTMLSelectElement, vnode.props.value)
  }
  // 模板引用：元素 ref 指向挂载后的 DOM
  applyRef(vnode.ref, el)
  return el
}

// ------------------------------------------------------------
// 更新
// ------------------------------------------------------------

function patchVNode(
  oldVnode: InternalVNode,
  newVnode: InternalVNode,
  container: Element,
  index?: number,
  parent?: InternalComponentInstance | null,
  anchor?: Node | null,
) {
  const kind = resolveVNodeKind(newVnode)
  // 内置组件：按注册协议更新
  if (kind === 'builtin') {
    getBuiltin(newVnode.type)!.patch(oldVnode, newVnode, container, parent)
    return
  }
  // 组件
  if (kind === 'component') {
    patchComponent(oldVnode, newVnode, container, parent)
    return
  }
  // 文本：每次 render 生成的文本 VNode 是新的（无 el），
  // 优先用旧 vnode 的 el（vnode 级缓存），否则按索引从 container.childNodes 恢复
  if (kind === 'text') {
    // 空文本：移除旧节点（若存在）并置 el=null，下次非空时重建 —— 不残留空文本节点
    const text = newVnode.props?.text ?? ''
    if (text === '') {
      if (oldVnode.el && oldVnode.el.parentNode) {
        oldVnode.el.parentNode.removeChild(oldVnode.el)
      }
      newVnode.el = null
      return
    }
    let el = oldVnode.el
    if (!el) {
      // 上次是空文本（已移除）或新增：创建文本节点，插入到 index 位置（childNodes[index] 前）
      el = document.createTextNode(text)
      newVnode.el = el
      const anchor =
        index != null ? (container.childNodes[index] ?? null) : null
      container.insertBefore(el, anchor)
    } else {
      newVnode.el = el
    }
    if (el.textContent !== text) {
      el.textContent = text
    }
    return
  }
  // Fragment
  if (kind === 'fragment') {
    newVnode.el = oldVnode.el
    newVnode.__avChildren = patchChildren(
      oldVnode.props?.children,
      newVnode.props?.children,
      container,
      oldVnode,
      parent,
      anchor,
    )
    return
  }
  // 原生元素：更新 props 与 children
  const el = (newVnode.el = oldVnode.el as Element)
  // props 引用相同（编译期 hoist 的静态 props）→ 整体跳过属性 patch
  if (oldVnode.props !== newVnode.props) {
    patchProps(oldVnode.props, newVnode.props, el)
  }
  // dangerouslySetInnerHTML：忽略 children
  const hasDanger = newVnode.props?.dangerouslySetInnerHTML != null
  // 元素内部 children：**不传 anchor**——anchor 是父容器（平级）的定位节点，
  // 元素内部挂载应 append（内部无平级兄弟）；错传父容器 anchor 会让
  // insertBefore 用不在本元素下的 referenceNode，jsdom/真实浏览器抛
  // NotFoundError → 组件更新中断（props 不响应 / Context 断链）
  newVnode.__avChildren = patchChildren(
    hasDanger ? undefined : oldVnode.props?.children,
    hasDanger ? undefined : newVnode.props?.children,
    el,
    oldVnode,
    parent,
  )
}

/** 组件更新：props 未变则复用旧实例；变了则更新 props（shallowReactive 代理，
 *  写入自动触发读取该 prop 的 computed/watch/render effect），并手动触发
 *  子组件 update() 作为双保险（jobQueue Set 去重，不会双渲染），
 *  完成精确更新（不再整组件卸载重挂）。 */
function patchComponent(
  oldVnode: InternalVNode,
  newVnode: InternalVNode,
  container: Element,
  parent?: InternalComponentInstance | null,
) {
  // keep-alive 缓存复用：newVnode 已带自己的实例（缓存实例）→ 优先使用；
  // 普通组件更新：newVnode 无实例 → 沿用旧 vnode 的实例
  const instance = newVnode.component ?? oldVnode.component
  if (!instance) {
    // 异常情况：旧节点没有实例，直接重挂
    mountComponent(newVnode, container, parent, { patch, applyRef, unmount })
    return
  }

  if (!isSameProps(oldVnode.props, newVnode.props)) {
    // 增量更新 props（key/ref 除外），有变化触发子组件更新
    if (updateProps(instance.props, newVnode.props)) {
      instance.update()
    }
  }

  newVnode.component = instance
  newVnode.el = instance.subTree ? instance.subTree.el : oldVnode.el
}

function isSameProps(a: any, b: any): boolean {
  a = a || {}
  b = b || {}
  const aKeys = Object.keys(a)
  const bKeys = Object.keys(b)
  if (aKeys.length !== bKeys.length) return false
  return aKeys.every((k) => Object.is(a[k], b[k]))
}

// ------------------------------------------------------------
// 替换与卸载
// ------------------------------------------------------------

function replace(
  oldVnode: InternalVNode,
  newVnode: InternalVNode,
  container: Element,
  index?: number,
  parent?: InternalComponentInstance | null,
  anchor?: Node | null,
) {
  // 锚点 = 旧子树结束后的下一个兄弟（getNextHostNode 按类型递归：
  // 组件→subTree、Fragment→末尾子 DOM、Teleport→跳过——比手写 collectDomEls
  // 更稳，覆盖 Fragment 根组件等 el 为 null 的形态）。
  // fallback：旧子树无 DOM（空 Fragment 等）时 getNextHostNode 返回 null，
  // 用 patch 链传入的同列表位置锚点（sameIndexAnchor = 该项之后兄弟的 DOM），
  // 否则 append 到末尾破坏兄弟顺序（[frag(null), b] 替换 frag 时 a 会跑到 b 后）
  const target = getNextHostNode(oldVnode) ?? anchor ?? null
  // 先卸载旧节点：keep-alive 缓存的组件走缓存分支（DOM 移入隐藏容器、实例保留），
  // 否则组件停止 effect 并触发 beforeUnmount、元素移除 DOM
  unmount(oldVnode, container, index)
  // 挂载新节点，再移动到旧节点的原位置（保持兄弟顺序）。
  // 新节点可能是 Fragment 根组件（组件 vnode.el 为 null），取全部真实 DOM
  // 逐一插到 anchor 前——否则 Fragment 新根会留在容器末尾（兄弟顺序错乱）
  mountVNode(newVnode, container, parent)
  const newEls = collectDomEls(newVnode)
  if (target && newEls.length > 0 && newEls[0].parentNode === container) {
    newEls.forEach((el) => container.insertBefore(el, target))
  }
}

// children diff 需要回调 patch / mountVNode / unmount：通过工厂注入，
// 避免 patch.ts 与 children.ts 互相 import（对齐 runtime-core 的依赖注入方式）
const { patchChildren } = createChildren({ patch, mountVNode, unmount })
export { patchChildren }
