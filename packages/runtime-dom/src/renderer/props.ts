import {
  normalizeClass,
  normalizeStyleValue,
  resolveAttr,
} from '@actview/shared'
import { SVG_NS } from './dom'
import { patchEvent } from './events'
import { trackControlled, setSelectValue, setInputValue } from './forms'
import type { InternalElement } from '../types'

// ============================================================
// DOM 属性 — patchProps / setProp（class/style/表单/aria/data）
// ============================================================

export function patchProps(
  oldProps: any,
  newProps: any,
  el: InternalElement,
  opts?: { skipControlled?: boolean },
) {
  oldProps = oldProps || {}
  newProps = newProps || {}

  // 删除旧 props 中已不存在的属性
  for (const key in oldProps) {
    if (key === 'children' || key === 'ref') continue
    if (!(key in newProps)) {
      setProp(el, key, undefined, opts?.skipControlled)
    }
  }
  // style 键级差异：新 style 中消失的键必须清除旧 DOM 值——patch 只设置
  // 新值不清理会残留旧键（SliderThumb 的 z-index 从 2 → undefined 等场景，
  // golden C5：最终 DOM 多出上一轮的 z-index:2）
  const oldStyle = oldProps.style
  const newStyle = newProps.style
  if (
    oldStyle &&
    newStyle &&
    typeof oldStyle === 'object' &&
    typeof newStyle === 'object'
  ) {
    const elStyle = (el as any).style as CSSStyleDeclaration
    for (const k in oldStyle) {
      if (!(k in newStyle)) {
        if (k.startsWith('--')) elStyle.removeProperty(k)
        else (elStyle as any)[k] = ''
      }
    }
  }

  // 设置/更新新 props：值未变（Object.is）直接跳过，避免无条件写 DOM
  // （选中行高亮等场景：1000 行 props 每次重渲染都相同，只重写真正变化的行）
  for (const key in newProps) {
    if (key === 'children' || key === 'ref') continue
    if (Object.is(oldProps[key], newProps[key])) continue
    setProp(el, key, newProps[key], opts?.skipControlled)
  }
}

function setProp(
  el: InternalElement,
  key: string,
  value: any,
  skipControlled?: boolean,
) {
  // 事件：addEventListener + capture + invoker 统一解绑（参考 Vue 3 patchEvent）
  if (key.startsWith('on')) {
    patchEvent(el, key, value)
    return
  }
  // dangerouslySetInnerHTML：注入 HTML 字符串
  if (key === 'dangerouslySetInnerHTML') {
    el.innerHTML = value && value.__html != null ? String(value.__html) : ''
    return
  }
  // class / style / value / checked 走 property
  // 注意：SVGElement.prototype.className 是只读的 SVGAnimatedString（getter-only），
  // 直接赋值在真实浏览器的严格模式下会抛
  // TypeError: Cannot set property className of #<SVGElement> which has only a getter
  // （happy-dom / jsdom 未实现该 getter-only 行为，单测环境不会复现）。
  // 因此 SVG 元素的 class 必须走 setAttribute。
  if (key === 'class' || key === 'className') {
    const cls = normalizeClass(value)
    if (el.namespaceURI === SVG_NS) {
      if (cls) el.setAttribute('class', cls)
      else el.removeAttribute('class')
    } else {
      el.className = cls
    }
    return
  }
  if (key === 'style') {
    const style = (el as HTMLElement).style
    if (typeof value === 'string') style.cssText = value
    else if (value) {
      // CSS 变量（--*）走 setProperty（Object.assign 对 CSSStyleDeclaration
      // 的自定义属性键无效）；其余 camelCase 键直接赋值。
      // null/undefined/false 跳过——与 SSR stringifyStyle 同一规则，
      // 不依赖 CSSOM 对 undefined 赋值的静默忽略（C7 两端一致）。
      // 注意：键显式 null/undefined/false 时清除旧值（对齐"不输出即移除"，
      // 避免上一轮的样式键残留——如 z-index 2 → undefined）。
      for (const k in value) {
        const v = normalizeStyleValue(k, value[k])
        if (v == null) {
          if (k.startsWith('--')) style.removeProperty(k)
          else (style as any)[k] = ''
          continue
        }
        if (k.startsWith('--')) style.setProperty(k, v)
        else (style as any)[k] = v
      }
    } else el.removeAttribute('style')
    return
  }
  if (
    key === 'value' ||
    key === 'checked' ||
    key === 'disabled' ||
    key === 'readonly' ||
    // defaultValue/defaultChecked 走 property（对齐 React：设置默认值属性，
    // 不影响当前 value；当普通 attribute 会渲染成无效的 defaultvalue 属性）
    key === 'defaultValue' ||
    key === 'defaultChecked'
  ) {
    // 受控标记（React 受控语义）：value/checked 由渲染值驱动 → 事件后 DOM
    // 被用户交互改动时在微任务里拉回（restoreControlledState，见 patchEvent）。
    // value/checked 为 null/undefined = 非受控（删标记）；checked=false 仍是
    // 受控（还原用 false）；default* 不参与受控还原。
    if (key === 'value' || key === 'checked') {
      // 受控语义仅限表单控件（React：input/select/textarea）；
      // <option value> 等是普通属性语义，不参与受控标记/还原
      const isForm =
        el.tagName === 'INPUT' ||
        el.tagName === 'SELECT' ||
        el.tagName === 'TEXTAREA'
      if (!isForm) {
        if (key === 'value') {
          if (value == null) el.removeAttribute('value')
          else el.setAttribute('value', String(value))
        } else {
          ;(el as any)[key] = value
        }
        return
      }
      // 受控登记/撤销统一由 forms.ts 管理（全模块单一注册表）
      trackControlled(el, key, value)
    }
    // hydrate：仅记录受控标记、不写 DOM——SSR 输出已是受控值，
    // 覆盖会丢失用户在 hydrate 前的输入（React trackHydrated 语义）
    if (skipControlled) return
    if (value == null || value === false) {
      // 行为布尔（checked/disabled/readonly）：property 重置 + attribute
      // 移除（C11——只 removeAttribute 不重置 property 会让 checked 状态
      // 残留）。value/default* 保持原语义（property 不动，仅清属性）。
      if (key === 'checked' || key === 'disabled' || key === 'readonly') {
        ;(el as any)[key] = false
      }
      el.removeAttribute(key)
    } else if (key === 'value') {
      if (el.tagName === 'SELECT') {
        // select 受控值：value → option selected（multiple 支持数组）
        setSelectValue(el as HTMLSelectElement, value)
      } else {
        // 受控 input：仅在值变化时写入；选区由浏览器或组件自身处理
        setInputValue(el, value)
        // 对齐 SSR/React 契约：INPUT 的 value 渲染 attribute（serializeAttrs
        // 经 resolveAttr 的 enumerated 分支已输出 value 属性；客户端补上——
        // 双端一致 + React 对受控/非受控 input 都渲染 value attribute）。
        // textarea 保持 React 语义（value 走 children，不输出 attribute）。
        if (el.tagName === 'INPUT') {
          el.setAttribute('value', String(value))
        }
      }
    } else {
      // 布尔/checked 属性：property 保行为 + attribute 保快照（SSR
      // serializeAttrs 输出裸属性，客户端补 attribute 两端一致）。
      // ⚠️ 注意：checked 的 attribute 会同步 defaultChecked（form reset
      // 语义），此为对齐 SSR/golden 的刻意取舍。
      // default* 不设 attribute（对齐 React：会渲染成无效的 defaultvalue 属性）
      ;(el as any)[key] = value
      if (key !== 'defaultValue' && key !== 'defaultChecked') {
        el.setAttribute(key, '')
      }
    }
    return
  }
  // aria-* / data-*：布尔值字符串化（true→"true"、false→"false" 不移除，
  // 对齐 React/ARIA 规范——ARIA 要求 "true"/"false" 字符串；data-* 同 React 行为）
  if (/^(aria|data)-/.test(key)) {
    if (value == null) el.removeAttribute(key)
    else
      el.setAttribute(
        key,
        value === true ? 'true' : value === false ? 'false' : String(value),
      )
    return
  }
  // 其余走 attribute：React 分组决策（resolveAttr，SSR serializeAttrs 同一套——
  //   enumerated/布尔/overloaded/数值/URL 清洗/xlink-xml 命名空间全部由它产出）
  const resolved = resolveAttr(key, value, el.tagName)
  if (resolved.op === 'remove') {
    el.removeAttribute(resolved.name)
  } else if (resolved.op === 'boolean') {
    el.setAttribute(resolved.name, '')
  } else if (resolved.op === 'set') {
    el.setAttribute(resolved.name, resolved.value!)
  } else if (resolved.op === 'setNS') {
    el.setAttributeNS(resolved.ns!, resolved.name, resolved.value!)
  }
}
