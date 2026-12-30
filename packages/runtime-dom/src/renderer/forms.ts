// ============================================================
// 受控表单 — 受控标记、渲染提交后的统一还原、input/select 赋值
// ============================================================

import { registerPostFlushHook } from '@actview/reactivity/internal'
import type { InternalElement } from './internal-types'

/** 受控元素注册表：渲染提交后统一还原（对齐 React commit 阶段 updateInput——
 *  覆盖自动填充/脚本改 DOM 等非事件场景；事件后检查见 patchEvent，两者互补） */
const controlledEls = new Set<InternalElement>()

/**
 * 登记/更新受控标记（value/checked 由渲染值驱动）。
 * null/undefined = 非受控：删除标记，无其他受控键时移出还原表。
 */
export function trackControlled(
  el: InternalElement,
  key: 'value' | 'checked',
  value: any,
) {
  const controlled = (el.__avControlled ??= {})
  if (value == null) {
    delete controlled[key]
    if (Object.keys(controlled).length === 0) {
      delete el.__avControlled
      controlledEls.delete(el)
    }
  } else {
    controlled[key] = value
    controlledEls.add(el)
  }
}

/** 卸载时移出还原表（幂等） */
export function untrackControlled(el: Element) {
  controlledEls.delete(el as InternalElement)
}

export function restoreControlledState(el: InternalElement) {
  const controlled = el.__avControlled
  if (!controlled) return
  if ('checked' in controlled) {
    const input = el as HTMLInputElement
    if (input.checked !== controlled.checked) {
      input.checked = controlled.checked
    }
  }
  if ('value' in controlled) {
    if (el.tagName === 'SELECT') {
      // select：直接按受控值重设 selected（el.value 对 multiple 语义不完整；
      // 重设 selected 不触发 change，幂等）
      setSelectValue(el as HTMLSelectElement, controlled.value)
    } else {
      const input = el as HTMLInputElement
      if (input.value !== String(controlled.value)) {
        // toString 归一后再比较（value={5} 时 el.value("5") === "5" 不拉回，
        // 消除 number/boolean 造成的多余 DOM 写与光标重置）
        setInputValue(input, controlled.value)
      }
    }
  }
}

/** 渲染 flush 完成后统一还原全部受控元素（常驻 post-flush 钩子，
 *  每次渲染提交都执行——覆盖自动填充/脚本改 DOM 等非事件场景） */
function restoreAllControlled() {
  for (const el of controlledEls) {
    try {
      restoreControlledState(el)
    } catch (e) {
      // 单个元素还原失败不中断其余（防御：元素可能已被外部移除）
      console.warn('[actview] 受控还原失败', el, e)
    }
  }
}
registerPostFlushHook(restoreAllControlled)

/**
 * select 受控值应用：value → option selected（单值 / multiple + 数组）。
 * 单值未匹配任何 option → 清空选中（对齐 select.value 赋未知值表现）。
 */
export function setSelectValue(el: HTMLSelectElement, value: any) {
  const multiple = el.multiple
  const values =
    multiple && Array.isArray(value) ? value.map((v) => String(v)) : null
  let matched = false
  for (const opt of Array.from(el.options)) {
    const sel = multiple ? values!.includes(opt.value) : String(value) === opt.value
    if (sel) matched = true
    opt.selected = sel
  }
  if (!multiple && !matched) el.selectedIndex = -1
}

/**
 * 受控 input 赋值：浏览器对 value 赋值会把光标移到末尾，
 * 赋值前记录 selectionStart/End，赋值后恢复（截断到新值长度内）。
 * 仅当元素聚焦且值确实变化时处理，避免无谓操作。
 */
export function setInputValue(el: any, value: any) {
  const str = String(value)
  if (el.value === str) return

  const active =
    typeof document !== 'undefined' && document.activeElement === el
  const start = active ? el.selectionStart : null
  const end = active ? el.selectionEnd : null

  el.value = str

  if (
    active &&
    typeof start === 'number' &&
    typeof el.selectionStart === 'number'
  ) {
    el.selectionStart = Math.min(start, str.length)
    el.selectionEnd = Math.min(end ?? start, str.length)
  }
}
