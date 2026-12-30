import { normalizeChildren, toVNode } from '@actview/runtime-core/internal'
import type {
  InternalVNode,
  InternalComponentInstance,
} from '@actview/runtime-core/internal'
import { collectDomEls, firstDomEl } from './dom'

// ============================================================
// children diff — 同索引 diff 与 keyed diff（LIS 最小移动）
// ============================================================

export interface ChildrenDeps {
  patch: (
    oldVnode: InternalVNode | null,
    newVnode: InternalVNode | null,
    container: Element,
    index?: number,
    parent?: InternalComponentInstance | null,
    anchor?: Node | null,
  ) => void
  mountVNode: (
    vnode: InternalVNode | null,
    container: Element | null,
    parent?: InternalComponentInstance | null,
    anchor?: Node | null,
  ) => any
  unmount: (vnode: InternalVNode, container?: Element, index?: number) => void
}

export function createChildren(deps: ChildrenDeps) {
  function patchChildren(
    oldChildren: any,
    newChildren: any,
    container: Element,
    oldVnode?: InternalVNode,
    parent?: InternalComponentInstance | null,
    anchor?: Node | null
  ): (InternalVNode | null)[] {
    // 旧 vnode 列表：优先用上次 diff 缓存的 vnode（带 el，文本节点可精确定位），
    // 否则对旧 children 重新包装（首次/异常兜底）
    const oldList: (InternalVNode | null)[] =
      oldVnode?.__avChildren ?? normalizeChildren(oldChildren).map(toVNode)

    // 引用相同短路：children 数组未重建（编译期 hoist 的静态 children），
    // 子树结构必然未变 → 跳过整个 diff，直接复用上次缓存的 vnode 列表
    if (oldChildren === newChildren && oldVnode?.__avChildren) {
      return oldVnode.__avChildren
    }

    const newList: (InternalVNode | null)[] =
      normalizeChildren(newChildren).map(toVNode)

    // 新列表中出现 key → 走 keyed diff；否则保持同索引 diff
    if (newList.some((v) => v && v.key != null)) {
      patchKeyedChildren(oldList, newList, container, parent, anchor)
      return newList
    }

    const len = Math.max(oldList.length, newList.length)
    for (let i = 0; i < len; i++) {
      const oldV = oldList[i] ?? null
      const newV = newList[i] ?? null
      if (oldV == null && newV != null) {
        // 同索引挂载：插到「旧列表 i 之后第一个仍在本容器的 DOM」前（原位置），
        // 否则 append 到末尾会破坏兄弟顺序（旧列表含 null 空位，
        // 如 [null, btn, null] → 新 [g, btn, g] 时 g 会堆到末尾）。
        // 不能用 container.childNodes[index]：Fragment 递归挂载/文本混排时
        // childNodes 索引与 vnode 索引不对齐（Bug 3 回归）。
        // sameIndexAnchor 带归属校验（container.contains）：旧节点可能已卸载/
        // 跨容器（Teleport/keep-alive），取容器外 DOM 作 anchor 会抛 NotFoundError。
        // fallback anchor：Fragment 内部 children 的结束锚点（防止越过后续兄弟）
        deps.mountVNode(
          newV,
          container,
          parent,
          sameIndexAnchor(oldList, i, container) ?? anchor
        )
      } else {
        // anchor：该项之后的位置（Fragment 等无自身 DOM 的平级容器，
        // 其 children 追加/挂载用它定位——不引入额外锚点节点，避免打破
        // childNodes[index] 定位假设）；普通元素/文本忽略该参数
        deps.patch(
          oldV,
          newV,
          container,
          i,
          parent,
          sameIndexAnchor(oldList, i, container) ?? anchor
        )
      }
    }
    return newList
  }

  /**
   * 同索引 diff 的挂载锚点：旧列表第 i 项（null，无 DOM）原本应占据的位置 =
   * 旧列表 i 之后第一个「仍在本容器内」的真实 DOM 节点前。
   * **归属校验（container.contains）**：旧节点可能已卸载/跨容器
   * （Teleport 内容在 target、keep-alive 失活在 storage、过滤列表旧项已移除），
   * 取到容器外的 DOM 作 anchor 会让 insertBefore 抛 NotFoundError。
   * 校验不通过继续向后找；i 之后无可用 DOM → append 末尾。
   */
  function sameIndexAnchor(
    oldList: (InternalVNode | null)[],
    i: number,
    container: Element,
  ): Node | null {
    for (let j = i + 1; j < oldList.length; j++) {
      if (oldList[j] == null) continue
      const el = firstDomEl(oldList[j])
      if (el && container.contains(el)) return el
    }
    return null
  }

  // ------------------------------------------------------------
  // keyed diff — 按 key 复用，LIS 最小移动（参考 Vue 3 思路）
  //   1. 建旧 key → index 映射
  //   2. 遍历新列表：key 命中 → patch 复用并记录旧 index（source，+1 偏移）；
  //      未命中 → 创建（暂不挂载），source 记 0
  //   3. 卸载未被复用的旧节点（此时 DOM 仍是旧顺序，文本可按索引恢复）
  //   4. 对 source 求最长递增子序列（LIS）—— 这些节点保持原位，不移动
  //   5. 从后往前：新节点与非 LIS 节点 insertBefore 到 anchor 前，LIS 节点不动
  // ------------------------------------------------------------

  function patchKeyedChildren(
    oldList: (InternalVNode | null)[],
    newList: (InternalVNode | null)[],
    container: Element,
    parent?: InternalComponentInstance | null,
    anchor?: Node | null
  ) {
    const oldKeyToIndex = new Map<any, number>()
    oldList.forEach((vnode, i) => {
      if (vnode && vnode.key != null) oldKeyToIndex.set(vnode.key, i)
    })
    // 无 key 旧节点按相对顺序索引（对齐 React：keyed/unkeyed 混用时，
    // 无 key 新节点按序复用无 key 旧节点——否则带 key 兄弟触发 keyed diff
    // 时无 key 子节点每次都被重新挂载，DOM 元素被替换（RadioGroup + Legend
    // key 的测试场景）
    const oldUnkeyed: number[] = []
    oldList.forEach((vnode, i) => {
      if (vnode && vnode.key == null) oldUnkeyed.push(i)
    })
    let nextOldUnkeyed = 0

    const newLen = newList.length
    // source[i]：新列表第 i 项对应旧列表下标 +1；0 = 新创建节点
    const source = new Array(newLen).fill(0)

    // 2. 复用或创建
    for (let i = 0; i < newLen; i++) {
      const newVNode = newList[i]
      if (newVNode == null) continue
      if (newVNode.key != null && oldKeyToIndex.has(newVNode.key)) {
        const oldIndex = oldKeyToIndex.get(newVNode.key)!
        deps.patch(oldList[oldIndex], newVNode, container, undefined, parent)
        source[i] = oldIndex + 1
      } else if (newVNode.key == null && nextOldUnkeyed < oldUnkeyed.length) {
        // 无 key 新节点 → 按序复用无 key 旧节点（React 语义：位置匹配）
        const oldIndex = oldUnkeyed[nextOldUnkeyed++]
        deps.patch(oldList[oldIndex], newVNode, container, undefined, parent)
        source[i] = oldIndex + 1
      } else {
        // 无 key 或未命中：直接挂到真实容器（非 null！）
        // 挂到 null 容器时，若新节点是「render 返回 Fragment 的组件」且其 children
        // 又含 keyed 节点，内层 patchKeyedChildren 的 insertBefore(container=null)
        // 会 TypeError（子树丢失）。挂到 container 后元素已在容器内，第 5 步
        // insertBefore 仅调整顺序（参照 Vue：新增节点直接 patch 到真实 container）
        //
        // 同一对象短路（缓存 subTree 自我 patch）：newVNode 已在 oldList 中（同一
        // 对象），DOM 已挂载——若 mountVNode 会无条件重建覆盖 vnode.el =》 旧 DOM
        // 残留累积。跳过 mount，位置由第 5 步 insertBefore 调整。
        if (oldList.includes(newVNode)) continue
        // keyed 挂载：位置由第 5 步统一 insertBefore 调整（lazy 占位是文本节点，
        // collectDomEls 可定位，无需额外锚点）
        deps.mountVNode(newVNode, container, parent)
      }
    }

    // 3. 卸载未被复用的旧节点（同一对象已在 newList 中 =》 不卸载，防自我 patch 误删）
    oldList.forEach((oldVNode, i) => {
      if (oldVNode && !source.includes(i + 1) && !newList.includes(oldVNode)) {
        deps.unmount(oldVNode, container, i)
      }
    })

    // 4. LIS：source 上求最长递增子序列（对应旧节点保持原位，不移动）
    const seq = getSequence(source)
    let j = seq.length - 1

    // 5. 从后往前插入/移动：anchor 为 i+1 项（已处理，位置正确）
    for (let i = newLen - 1; i >= 0; i--) {
      const newVNode = newList[i]
      if (newVNode == null) continue
      // 收集子树所有真实 DOM 元素：组件 render 返回 Fragment 时组件 vnode.el 为
      // null（Fragment 无自身 DOM），若跳过整棵子树永不插入 DOM（keyed diff bug）；
      // 多个子节点（Fragment 多根）需全部按序插入
      const els = collectDomEls(newVNode)
      if (els.length === 0) continue
      // 锚点：i+1 项（已处理）首个 DOM；列表尾部 fallback 传入 anchor
      // （Fragment 内部 keyed children 的结束锚点——防止尾部挂载越过后续兄弟）
      const anchorNode =
        i + 1 < newLen ? firstDomEl(newList[i + 1]) : anchor ?? null
      if (source[i] === 0) {
        // 新节点：插入到 anchor 前
        for (const el of els) container.insertBefore(el, anchorNode)
      } else if (j < 0 || i !== seq[j]) {
        // 复用节点但不在 LIS 上 → 需要移动
        for (const el of els) container.insertBefore(el, anchorNode)
      } else {
        j-- // 在 LIS 上，保持原位
      }
    }
  }

  // 最长递增子序列（返回下标数组；贪心 + 二分 + 前驱链回溯，值 0 表示新节点不参与）
  function getSequence(arr: number[]): number[] {
    const p = arr.slice() // 前驱索引链
    const result: number[] = [] // tails：按末尾值递增的 LIS 末端下标
    for (let i = 0; i < arr.length; i++) {
      const val = arr[i]
      if (val === 0) continue
      // 二分：找第一个末尾值 >= val 的位置
      let lo = 0
      let hi = result.length
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        if (arr[result[mid]] < val) lo = mid + 1
        else hi = mid
      }
      if (lo > 0) p[i] = result[lo - 1]
      result[lo] = i
    }
    // 回溯前驱链，得到真实 LIS 下标
    let len = result.length
    let k = result[len - 1]
    while (len-- > 0) {
      result[len] = k
      k = p[k]
    }
    return result
  }

  return { patchChildren }
}
