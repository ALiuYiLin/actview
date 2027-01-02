import type { VNode, VNodeChild } from '@actview/runtime-core'
import type {
  ComponentContextValues,
  ComponentSetupState,
  InheritAttrs,
  SsrSerializedNode,
} from '@actview/runtime-core'
import {
  createComponentProps,
  createComponentSetupState,
  runComponentSetup,
  runComponentRender,
  getBuiltin,
  isComponentVNode,
  joinSsrSerializedNodes,
  resolveDynamicVNode,
  resolveVNodeKind,
  SSR_TEXT_SEPARATOR,
  applyInheritAttrsToRoot,
  resolveInheritAttrs,
} from '@actview/runtime-core'
import {
  normalizeClass,
  normalizeStyleValue,
  resolveAttr,
} from '@actview/shared'

// ============================================================
// renderToString — 构建期/SSR 前置：VNode 树 → HTML 字符串
//   纯函数序列化，无 DOM 依赖，可在 Node 端（构建脚本/SSR）使用
//
// 能力范围（静态生成语义）：
//   - 字符串标签    =》 <div class="..." style="...">children</div>
//   - Fragment      =》 子节点拼接
//   - 文本/数字     =》 HTML 转义
//   - 组件          =》 调用 __setup(props) 拿 render，再 render() 递归
//                      （构建期要求组件无副作用；响应式/事件在静态输出中不生效）
//   - 事件属性 on*  =》 跳过（静态 HTML 无事件）
//   - class/style/value/checked 等 =》 对齐运行时 setProp 语义输出属性
//   - void 元素（input/br/img/hr/meta/link 等）=》 不输出闭合标签
// ============================================================

/** void 元素：HTML 规范中无内容、不闭合 */
const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

/**
 * raw text / RCDATA 元素：其内容中的 HTML 注释不会成为 DOM Comment，
 * 因此不能插入文本节点分隔注释（否则注释会变成元素文本内容）。
 */
const RAW_TEXT_ELEMENTS = new Set([
  'script',
  'style',
  'textarea',
  'title',
  'iframe',
  'xmp',
  'noembed',
  'noframes',
  'plaintext',
  'noscript',
])

const EMPTY_SSR_NODE: SsrSerializedNode = {
  html: '',
  startsWithText: false,
  endsWithText: false,
}

/** SSR 渲染上下文状态：每次 renderToString 调用新建（无模块级共享 →
 *  并发请求安全）。uid 按树遍历序分配（与客户端 mountComponent 遍历序一致，
 *  hydrate 前重置 uid → 两端 useId 相同）；inheritAttrs 为本次渲染的
 *  根节点透传白名单（调用方 VNode 带 appContext 时读取其配置，否则用默认值）。 */
interface SsrState {
  uid: number
  inheritAttrs: InheritAttrs
}

function createSsrState(root: any): SsrState {
  const appContext =
    root && typeof root === 'object' && !Array.isArray(root)
      ? (root as any).appContext
      : undefined
  return {
    uid: 0,
    inheritAttrs: resolveInheritAttrs(appContext?.config),
  }
}

/** 同步 / 异步 SSR 共用的组件准备：props 过滤 + 伪实例状态 + setup 执行 */
function prepareSsrComponent(
  type: any,
  props: Record<string, any> | null | undefined,
  parentContextValues: ComponentContextValues | undefined,
  idState: SsrState,
): { state: ComponentSetupState; render: any } {
  const setup = typeof type === 'function' ? type : (type as any).__setup
  const name =
    (typeof type === 'function' ? type.name : (type as any)?.name) ||
    'Anonymous'
  const ssrProps = createComponentProps(props)
  const state = createComponentSetupState({
    id: ++idState.uid,
    name,
    props: ssrProps,
    parent: null,
    contextValues: parentContextValues ?? new Map(),
    scope: null,
  })
  const render = runComponentSetup(state, setup, ssrProps, { ssr: true })
  return { state, render }
}

/** HTML 文本/属性转义 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** style 对象 → "k:v;k2:v2" 字符串（camelCase 键原样输出；
 *  undefined/null/false 跳过、数字非 unitless 补 px——与客户端 CSSOM 一致） */
function stringifyStyle(
  style: string | Record<string, string | number | undefined | null | boolean>,
): string {
  if (typeof style === 'string') return style
  if (!style) return ''
  const parts: string[] = []
  for (const k of Object.keys(style)) {
    const v = normalizeStyleValue(k, style[k])
    if (v != null) parts.push(`${k}:${v}`)
  }
  return parts.join(';')
}

/** 归一化 children：单值 → 数组 */
function toChildrenArray(children: any): any[] {
  if (children == null || typeof children === 'boolean') return []
  return Array.isArray(children) ? children : [children]
}

/** 是否为合法 VNode */
function isVNode(node: any): node is VNode {
  return !!node && typeof node === 'object' && typeof node.$$typeof === 'symbol'
}

/** 文本节点 → 结构化序列化结果；空文本不产生 DOM 节点，也不参与边界判断 */
function createTextSsrNode(text: string): SsrSerializedNode {
  if (text === '') return EMPTY_SSR_NODE
  return {
    html: escapeHtml(text),
    startsWithText: true,
    endsWithText: true,
  }
}

/** raw text / RCDATA 元素中的分隔注释会被解析为文本，序列化完成后移除 */
function stripTextSeparators(html: string): string {
  return html.split(SSR_TEXT_SEPARATOR).join('')
}

/** 同一 DOM 父级下的 children：相邻文本节点之间插入分隔注释 */
function serializeChildren(
  children: any,
  parentContextValues: ComponentContextValues | undefined,
  idState: SsrState,
): SsrSerializedNode {
  return joinSsrSerializedNodes(
    toChildrenArray(children).map((n) =>
      serializeNode(n, parentContextValues, idState),
    ),
  )
}

/** 递归序列化单个节点；parentContextValues 沿树向下传递（子组件共享父 Context 表，对齐运行时） */
function serializeNode(
  node: any,
  parentContextValues: ComponentContextValues | undefined,
  idState: SsrState,
): SsrSerializedNode {
  if (node == null || typeof node === 'boolean') return EMPTY_SSR_NODE
  if (typeof node === 'string' || typeof node === 'number') {
    return createTextSsrNode(String(node))
  }
  if (Array.isArray(node)) {
    return serializeChildren(node, parentContextValues, idState)
  }
  if (!isVNode(node)) return EMPTY_SSR_NODE

  // 动态组件在序列化前解析；使用非变异模式保持 renderToString 的纯序列化语义。
  node = resolveDynamicVNode(node, { clone: true })

  const { type, props } = node
  const kind = resolveVNodeKind(node)

  // Fragment：拼接子节点
  if (kind === 'fragment') {
    return serializeChildren(props?.children, parentContextValues, idState)
  }
  if (kind === 'text') {
    return createTextSsrNode(String(node.props?.text ?? ''))
  }

  // 内置组件：按注册协议序列化
  if (kind === 'builtin') {
    const builtin = getBuiltin(type)
    if (builtin?.serializeResult) {
      return builtin.serializeResult(node, (n) =>
        serializeNode(n, parentContextValues, idState),
      )
    }
    if (builtin?.serialize) {
      return {
        html: builtin.serialize(
          node,
          (n) => serializeNode(n, parentContextValues, idState).html,
        ),
        // 旧协议只返回字符串，无法可靠判断首尾节点类型；官方内置组件使用
        // serializeResult 保留边界信息。
        startsWithText: false,
        endsWithText: false,
      }
    }
    if (!isComponentVNode(node)) return EMPTY_SSR_NODE
  }

  // 组件：__setup(props) 拿 render =》 render() 递归（构建期静态，无响应式上下文）
  //   type 形态：Babel 转换 =》 defineComponent 产物（对象 { __setup }）；
  //   也兼容函数形态（__setup 属性或直接调用）
  const isComponent =
    kind === 'component' || (kind === 'builtin' && isComponentVNode(node))
  if (isComponent) {
    const { state, render } = prepareSsrComponent(
      type,
      props,
      parentContextValues,
      idState,
    )
    // onServerPrefetch：SSR 阶段同步执行预取钩子（异步 Promise 无法等待，尽力而为）
    for (const hook of state.serverPrefetch) hook()
    // render 求值窗口（对齐运行时渲染期实例上下文）：
    // getCurrentInstance 等运行时取例能力在 SSR 下同样成立
    return runComponentRender(state, () => {
      if (typeof render === 'function') {
        return serializeNode(
          applyInheritAttrsToRoot(render(), props, idState.inheritAttrs),
          state.contextValues,
          idState,
        )
      }
      // setup 直接返回 vnode / 数组（兼容简写）
      return serializeNode(
        applyInheritAttrsToRoot(render, props, idState.inheritAttrs),
        state.contextValues,
        idState,
      )
    })
  }

  // 原生标签
  if (kind !== 'element') return EMPTY_SSR_NODE
  const tag = type as string
  const attrs = serializeAttrs(props, tag)
  const children = serializeChildren(
    props?.children,
    parentContextValues,
    idState,
  ).html
  const body = RAW_TEXT_ELEMENTS.has(tag.toLowerCase())
    ? stripTextSeparators(children)
    : children
  const html = VOID_ELEMENTS.has(tag)
    ? `<${tag}${attrs}>`
    : `<${tag}${attrs}>${body}</${tag}>`
  return {
    html,
    startsWithText: false,
    endsWithText: false,
  }
}

/** 属性 → 属性字符串（事件跳过、React 分组决策 resolveAttr 双端同源） */
function serializeAttrs(
  props: Record<string, any> | null | undefined,
  tag: string,
): string {
  if (!props) return ''
  let out = ''
  for (const key of Object.keys(props)) {
    if (key === 'children' || key === 'key' || key === 'ref') continue
    if (key.startsWith('on')) continue // 事件不输出
    const value = props[key]
    // aria-* / data-*：布尔值字符串化（对齐运行时 setProp：true→"true"、
    // false→"false" 不移除；null/undefined 不输出）
    if (/^(aria|data)-/.test(key)) {
      if (value == null) continue
      out += ` ${key}="${escapeHtml(
        value === true ? 'true' : value === false ? 'false' : String(value),
      )}"`
      continue
    }
    if (key === 'style') {
      const s = stringifyStyle(value)
      if (s) out += ` style="${escapeHtml(s)}"`
      continue
    }
    if (key === 'className' || key === 'class') {
      // class 数组/对象合并（对齐运行时 normalizeClass）
      const cls = normalizeClass(value)
      if (cls) out += ` class="${escapeHtml(cls)}"`
      continue
    }
    // React 分组决策（与客户端 setProp 同一套：resolveAttr）
    const resolved = resolveAttr(key, value, tag)
    if (resolved.op === 'remove') continue
    if (resolved.op === 'boolean') {
      out += ` ${resolved.name}` // 布尔裸属性
      continue
    }
    out += ` ${resolved.name}="${escapeHtml(resolved.value!)}"`
  }
  return out
}

/** VNode 树 → HTML 字符串 */
export function renderToString(vnode: VNode | VNodeChild): string {
  return serializeNode(vnode, undefined, createSsrState(vnode)).html
}

// ============================================================
// renderToStringAsync — 异步 SSR：await onServerPrefetch 数据预取
//   async serializeNodeAsync：与同步版同构，仅组件分支 await 预取钩子。
//   lazy 组件仍输出 Suspense fallback（loader 异步加载不阻塞，第一版边界，
//   客户端水合后 resolve 重建真实内容）。
//   渲染状态按调用隔离（SsrState 参数传递，无模块级共享）→ 并发请求安全。
// ============================================================

/** 异步同一 DOM 父级下的 children：相邻文本节点之间插入分隔注释 */
async function serializeChildrenAsync(
  children: any,
  parentContextValues: ComponentContextValues | undefined,
  idState: SsrState,
): Promise<SsrSerializedNode> {
  const parts = await Promise.all(
    toChildrenArray(children).map((n) =>
      serializeNodeAsync(n, parentContextValues, idState),
    ),
  )
  return joinSsrSerializedNodes(parts)
}

/** 递归异步序列化（与 serializeNode 同构；组件分支 await serverPrefetch） */
async function serializeNodeAsync(
  node: any,
  parentContextValues: ComponentContextValues | undefined,
  idState: SsrState,
): Promise<SsrSerializedNode> {
  if (node == null || typeof node === 'boolean') return EMPTY_SSR_NODE
  if (typeof node === 'string' || typeof node === 'number') {
    return createTextSsrNode(String(node))
  }
  if (Array.isArray(node)) {
    return serializeChildrenAsync(node, parentContextValues, idState)
  }
  if (!isVNode(node)) return EMPTY_SSR_NODE

  // 动态组件在序列化前解析；使用非变异模式保持 renderToStringAsync 的纯序列化语义。
  node = resolveDynamicVNode(node, { clone: true })

  const { type, props } = node
  const kind = resolveVNodeKind(node)

  if (kind === 'fragment') {
    return serializeChildrenAsync(props?.children, parentContextValues, idState)
  }
  if (kind === 'text') {
    return createTextSsrNode(String(node.props?.text ?? ''))
  }

  // 内置组件：按注册协议序列化
  if (kind === 'builtin') {
    const builtin = getBuiltin(type)
    if (builtin?.serializeResultAsync) {
      return builtin.serializeResultAsync(node, (n) =>
        serializeNodeAsync(n, parentContextValues, idState),
      )
    }
    if (builtin?.serializeAsync) {
      return {
        html: await builtin.serializeAsync(
          node,
          async (n) =>
            (await serializeNodeAsync(n, parentContextValues, idState)).html,
        ),
        // 旧协议只返回字符串，无法可靠判断首尾节点类型。
        startsWithText: false,
        endsWithText: false,
      }
    }
    if (!isComponentVNode(node)) return EMPTY_SSR_NODE
  }

  const isComponent =
    kind === 'component' || (kind === 'builtin' && isComponentVNode(node))
  if (isComponent) {
    const { state, render } = prepareSsrComponent(
      type,
      props,
      parentContextValues,
      idState,
    )
    // 异步数据预取：await 全部 serverPrefetch（同步返回值同样支持）
    await Promise.all(state.serverPrefetch.map((hook) => hook()))
    // render 求值窗口（对齐运行时渲染期实例上下文）：
    // getCurrentInstance 等运行时取例能力在 SSR 下同样成立
    return runComponentRender(state, () => {
      if (typeof render === 'function') {
        return serializeNodeAsync(
          applyInheritAttrsToRoot(render(), props, idState.inheritAttrs),
          state.contextValues,
          idState,
        )
      }
      return serializeNodeAsync(
        applyInheritAttrsToRoot(render, props, idState.inheritAttrs),
        state.contextValues,
        idState,
      )
    })
  }

  if (kind !== 'element') return EMPTY_SSR_NODE
  const tag = type as string
  const attrs = serializeAttrs(props, tag)
  const children = await serializeChildrenAsync(
    props?.children,
    parentContextValues,
    idState,
  )
  const body = RAW_TEXT_ELEMENTS.has(tag.toLowerCase())
    ? stripTextSeparators(children.html)
    : children.html
  const html = VOID_ELEMENTS.has(tag)
    ? `<${tag}${attrs}>`
    : `<${tag}${attrs}>${body}</${tag}>`
  return {
    html,
    startsWithText: false,
    endsWithText: false,
  }
}

/** VNode 树 → HTML 字符串（异步：await onServerPrefetch 数据预取） */
export async function renderToStringAsync(
  vnode: VNode | VNodeChild,
): Promise<string> {
  return (await serializeNodeAsync(vnode, undefined, createSsrState(vnode)))
    .html
}
