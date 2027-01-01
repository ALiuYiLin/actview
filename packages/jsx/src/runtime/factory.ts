// ============================================================
// 最简 JSX 工厂
// jsx(type, config, key) → VNode 对象
// ============================================================

export const ACTVIEW_ELEMENT_TYPE = Symbol.for('actview.element')
export const ACTVIEW_FRAGMENT_TYPE = Symbol.for('actview.fragment')

import type {
  VNode,
  VNodeChildren,
  ComponentFunction
} from '../types/index.js'

/**
 * 创建 VNode（返回 any：运行时附加字段可由扩展写入）。
 * key / ref 是保留字段：key 用于协调，ref 存 VNode 顶层（不进入 props）。
 */
function createVNode(type: any, key: any, props: any, ref: any = null): any {
  return {
    $$typeof: ACTVIEW_ELEMENT_TYPE,
    type,
    key,
    ref,
    props
  }
}

// 类型签名（JSX 检查）：
//   字符串标签 → JSX.IntrinsicElements（div → HtmlProps，input → InputProps）
//   组件（用户函数 / defineComponent 产物）→ 通过调用签名推导 props（含事件类型）
//   Fragment（symbol）→ 仅 children
//   Ref 不再自动解包：props/children 原样传入，与 Vue render 函数语义一致
//   ref 单独抽出到 VNode 顶层：元素 ref → DOM，组件 ref → 组件实例
function jsxImpl<K extends keyof JSX.IntrinsicElements>(
  type: K,
  config: JSX.IntrinsicElements[K] & { children?: VNodeChildren },
  maybeKey?: any
): VNode
function jsxImpl<P>(
  type: ComponentFunction<P>,
  config: P & { children?: VNodeChildren },
  maybeKey?: any
): VNode
function jsxImpl(
  type: symbol,
  config: { children?: VNodeChildren },
  maybeKey?: any
): VNode

/** jsx / jsxs / jsxDEV 统一逻辑：分离 key，生成 VNode */
function jsxImpl(type: any, config: any, maybeKey?: any) {
  let key: any = null
  let ref: any = null

  if (maybeKey !== undefined) {
    key = '' + maybeKey
  } else if (config && config.key !== undefined) {
    key = '' + config.key
  }

  let props: any
  if (config && ('key' in config || 'ref' in config)) {
    props = {}
    for (const k in config) {
      if (k === 'key') continue
      if (k === 'ref') {
        ref = config[k] ?? null
        continue
      }
      props[k] = config[k]
    }
  } else {
    props = config || {}
  }

  return createVNode(type, key, props, ref)
}

// 自动 JSX 转换目标
export const jsx = jsxImpl
export const jsxs = jsxImpl

/** 开发运行时：兼容自动运行时的 jsxDEV(type, props, key, isStaticChildren, source, self) */
function jsxDEVImpl(
  type: any,
  config: any,
  maybeKey?: any,
  _isStaticChildren?: boolean,
  _source?: any,
  _self?: any
): VNode {
  return jsxImpl(type, config, maybeKey)
}
export const jsxDEV = jsxDEVImpl

/** 经典 createElement(type, props, ...children) */
export function createElement(type: any, config: any, ...children: any[]) {
  const props = config ? { ...config } : {}
  const key = props.key ?? null
  const ref = props.ref ?? null
  delete props.key
  delete props.ref

  if (children.length === 1) props.children = children[0]
  else if (children.length > 1) props.children = children

  return createVNode(type, key, props, ref)
}

/** 校验是否为 VNode */
export function isValidElement(obj: any) {
  return !!obj && obj.$$typeof === ACTVIEW_ELEMENT_TYPE
}

/** Fragment 标记 */
export const Fragment = ACTVIEW_FRAGMENT_TYPE
