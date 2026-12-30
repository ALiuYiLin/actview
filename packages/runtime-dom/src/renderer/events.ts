import { nextTick } from '@actview/reactivity'
import { restoreControlledState } from './forms'

// ------------------------------------------------------------
// 事件系统：addEventListener + capture + invoker 统一解绑（参考 Vue 3 patchEvent）
//   - onClick → 'click'；onClickCapture → 'click' + capture
//   - 同一元素同一事件的 handler 更新时只换 invoker.value，不重新 addEventListener
//   - handler 为 null/undefined 时解绑并移除 invoker
// ------------------------------------------------------------

interface Invoker extends Function {
  value: any
  attached: number
}

/** 事件 props 名 → 事件名 + 修饰符：onClick → click；onClickCapture → click + capture；onScrollPassive → scroll + passive */
function parseEventKey(
  key: string
): { eventName: string; capture: boolean; passive: boolean } | null {
  let name = key.slice(2) // 去掉 'on'
  if (!name) return null
  let capture = false
  let passive = false
  if (name.endsWith('CapturePassive')) {
    capture = true
    passive = true
    name = name.slice(0, -15)
  } else if (name.endsWith('Passive')) {
    passive = true
    name = name.slice(0, -7)
  } else if (name.endsWith('Capture')) {
    capture = true
    name = name.slice(0, -7)
  }
  // DOM 标准事件名均为小写（onMouseDown → mousedown）
  return { eventName: name.toLowerCase(), capture, passive }
}

export function patchEvent(el: any, key: string, value: any) {
  const parsed = parseEventKey(key)
  if (!parsed) return
  let { eventName, capture, passive } = parsed
  // React 兼容：受控 input/textarea 的 onChange 监听 'input' 事件
  // （React 的 onChange 合成事件对 input/textarea 绑定 input，select 用 change；
  // 用户交互（userEvent/浏览器）只派发 input，若统一监听 change 则回调不触发）。
  if (
    key === 'onChange' &&
    (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
  ) {
    eventName = 'input'
  }
  const vei = (el._vei ??= {}) as Record<string, Invoker>
  let invoker = vei[key]

  if (value) {
    if (invoker) {
      // handler 更新：仅替换 value，无需重新绑定
      invoker.value = value
      return
    }
    invoker = vei[key] = ((e: Event) => {
      invoker.value(e)
      // React 受控还原（value tracker 语义）：受控元素（渲染时带 value/checked
      // prop）事件后，DOM 被用户交互改动会拉回渲染时的受控值。
      //
      // ⚠️ 两个时序约束（缺一不可）：
      // 1) 只挂在 input/change 事件后（真正可能改 value/checked 的事件）。
      //    pointerdown/mousedown/focus/keydown 等 handler（浮层/列表导航等
      //    交互库绑定的 onPointerDown/onFocus/onKeyDown…）不还原：它们不改值，但会在
      //    「用户输入（input 事件）→ 渲染」之前把 restore 微任务排入队列，
      //    拿到旧受控值把用户刚输入的内容拉回、光标重置（逐字符错乱）。
      // 2) 延迟到渲染提交之后（nextTick = 当前渲染 flush 完成后，对齐 React
      //    commit 阶段 restore）：比较的是「最新受控值」，用户输入与 state
      //    一致时不拉回（光标不受影响）；仅当 DOM 真的偏离受控值才拉回。
      // ⚠️ click 不还原：checkbox/radio 的激活由 click 表达（激活后 change 才
      // 携带新值）——click 阶段还原会先于 change 把 checked 拉回旧受控值，
      // 导致 onChange 读到的 DOM 值与激活状态不一致（校验读到 false）。
      if (
        el.__avControlled &&
        (eventName === 'input' || eventName === 'change')
      ) {
        nextTick(() => restoreControlledState(el))
      }
    }) as unknown as Invoker
    invoker.value = value
    invoker.attached = Date.now()
    el.addEventListener(eventName, invoker, { capture, passive })
  } else if (invoker) {
    // 解绑（removeEventListener 只需 capture 匹配，passive 忽略）
    el.removeEventListener(eventName, invoker, capture)
    delete vei[key]
  }
}
