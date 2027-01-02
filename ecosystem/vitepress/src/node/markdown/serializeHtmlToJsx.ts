// 编译期把 markdown-it 产出的静态 HTML 转成 ActView JSX 子节点。
//
// 与 React 参考实现共享同一套解析/容错结构:
//   - 完整 HTML 实体解码;
//   - 树形解析、隐式结束标签容错与 <pre> 空白保留;
//   - script 解析出的组件名集合决定大写标签是否可作为组件引用;
//   - 未知大写组件降级为转义文本并产生 warning;
//   - data-vp-jsx 哨兵还原作者显式写的 JSX 原文。
//
// ActView 直接接受 class、字符串 style 与 HTML 属性名,因此不移植 React 的
// className/style 对象映射。正文文本一律输出为字符串 child,Markdown 中的
// {…} 仍是字面量;只有显式组件标签 / Fragment / :::actview 才进入 raw JSX。

import { decodeEntities } from './entities'
import { VOID_HTML_TAGS as VOID_TAGS } from './jsx/scan'
import { DATA_VP_JSX_ATTR, parseJsxPlaceholder } from './placeholders'

interface JsxNode {
  tag: string
  attrs: [string, string | boolean][]
  children: (JsxNode | string)[]
}

/** 具名组件导出名的判定(首字母大写 + 标识符字符) */
const COMPONENT_TAG_RE = /^[A-Z][A-Za-z0-9_$]*$/

// Attributes whose SVG spelling is case-sensitive. Markdown HTML parsers emit
// them lowercased, but ActView sets JSX props directly on SVG DOM and does not
// get the browser HTML parser's automatic SVG attribute adjustment. A wrong
// `viewbox` drops the SVG coordinate system (for example MathJax glyphs then
// render at huge raw coordinates).
const SVG_ATTR_ALIASES: Record<string, string> = {
  attributename: 'attributeName',
  attributetype: 'attributeType',
  basefrequency: 'baseFrequency',
  baseprofile: 'baseProfile',
  calcmode: 'calcMode',
  clippathunits: 'clipPathUnits',
  diffuseconstant: 'diffuseConstant',
  edgemode: 'edgeMode',
  filterunits: 'filterUnits',
  glyphref: 'glyphRef',
  gradienttransform: 'gradientTransform',
  gradientunits: 'gradientUnits',
  kernelmatrix: 'kernelMatrix',
  kernelunitlength: 'kernelUnitLength',
  keypoints: 'keyPoints',
  keysplines: 'keySplines',
  keytimes: 'keyTimes',
  lengthadjust: 'lengthAdjust',
  limitingconeangle: 'limitingConeAngle',
  markerheight: 'markerHeight',
  markerunits: 'markerUnits',
  markerwidth: 'markerWidth',
  maskcontentunits: 'maskContentUnits',
  maskunits: 'maskUnits',
  numoctaves: 'numOctaves',
  pathlength: 'pathLength',
  patterncontentunits: 'patternContentUnits',
  patterntransform: 'patternTransform',
  patternunits: 'patternUnits',
  pointsatx: 'pointsAtX',
  pointsaty: 'pointsAtY',
  pointsatz: 'pointsAtZ',
  preservealpha: 'preserveAlpha',
  preserveaspectratio: 'preserveAspectRatio',
  primitiveunits: 'primitiveUnits',
  refx: 'refX',
  refy: 'refY',
  repeatcount: 'repeatCount',
  repeatdur: 'repeatDur',
  requiredextensions: 'requiredExtensions',
  requiredfeatures: 'requiredFeatures',
  specularconstant: 'specularConstant',
  specularexponent: 'specularExponent',
  spreadmethod: 'spreadMethod',
  startoffset: 'startOffset',
  stddeviation: 'stdDeviation',
  stitchtiles: 'stitchTiles',
  surfacescale: 'surfaceScale',
  systemlanguage: 'systemLanguage',
  tablevalues: 'tableValues',
  targetx: 'targetX',
  targety: 'targetY',
  textlength: 'textLength',
  viewbox: 'viewBox',
  viewtarget: 'viewTarget',
  xchannelselector: 'xChannelSelector',
  ychannelselector: 'yChannelSelector',
  zoomandpan: 'zoomAndPan',
}

/**
 * 从 script 块内容收集可解析为组件引用的顶层标识符。
 * 规则:行首(允许 export 前缀,不允许缩进)的 function/const/let/var/class、
 * export { A as B }、import { A as B } / import A from / import * as A。
 */
export function extractComponentNames(code: string): Set<string> {
  const names = new Set<string>()
  const add = (n: string | undefined) => {
    if (n && /^[A-Z]/.test(n)) names.add(n)
  }
  const declRe =
    /^(?:export\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm
  for (const m of code.matchAll(declRe)) add(m[1])
  for (const m of code.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const seg = part.trim().split(/\s+as\s+/)
      add(seg[seg.length - 1]?.trim())
    }
  }
  for (const m of code.matchAll(/import\s*\{([^}]+)\}\s*from/g)) {
    for (const part of m[1].split(',')) {
      const seg = part.trim().split(/\s+as\s+/)
      add(seg[seg.length - 1]?.trim())
    }
  }
  for (const m of code.matchAll(
    /import\s+(\*?\s*as\s+)?([A-Za-z_$][\w$]*)\s*from/g,
  )) {
    add(m[2])
  }
  return names
}

/** 解析开始标签:返回标签名(保留原大小写)、属性、自闭合与下一位置 */
function parseOpenTag(
  html: string,
  start: number,
): {
  tag: string
  attrs: [string, string | boolean][]
  selfClosing: boolean
  next: number
} | null {
  const len = html.length
  let i = start + 1
  let j = i
  while (j < len && !/[\s/>]/.test(html[j])) j++
  const tag = html.slice(i, j)
  if (!/^[a-zA-Z][\w:-]*$/.test(tag)) return null
  i = j

  const attrs: [string, string | boolean][] = []
  let selfClosing = false

  while (i < len) {
    while (i < len && /\s/.test(html[i])) i++
    if (i >= len) break
    const c = html[i]
    if (c === '>') {
      i++
      break
    }
    if (c === '/') {
      if (html[i + 1] === '>') {
        selfClosing = true
        i += 2
        break
      }
      i++
      continue
    }
    let k = i
    while (k < len && !/[\s=/>]/.test(html[k])) k++
    const name = html.slice(i, k)
    i = k
    while (i < len && /\s/.test(html[i])) i++
    let value: string | boolean = true
    if (html[i] === '=') {
      i++
      while (i < len && /\s/.test(html[i])) i++
      const q = html[i]
      if (q === '"' || q === "'") {
        const close = html.indexOf(q, i + 1)
        if (close === -1) {
          value = html.slice(i + 1)
          i = len
        } else {
          value = html.slice(i + 1, close)
          i = close + 1
        }
      } else {
        let v = i
        while (v < len && !/[\s>]/.test(html[v])) v++
        value = html.slice(i, v)
        i = v
      }
    }
    if (name) attrs.push([name, value])
  }

  return { tag, attrs, selfClosing, next: i }
}

/** raw JSX 中引用的未知大写组件(排除字符串/注释之外的简单启发式) */
const RAW_COMPONENT_RE = /(?<![\w$])<([A-Z][A-Za-z0-9_$]*)(?=[\s/>])/g

function unknownRawComponents(
  raw: string,
  componentNames: ReadonlySet<string>,
): string[] {
  const unknown = new Set<string>()
  for (const m of raw.matchAll(RAW_COMPONENT_RE)) {
    if (!componentNames.has(m[1])) unknown.add(m[1])
  }
  return [...unknown]
}

/** block 区域携带的源行注释只在渲染 fallback 时去掉 */
function stripRawLineComment(raw: string): string {
  return raw.replace(/^\s*\{\/\* JSX md:\d+ \*\/\}\r?\n/, '')
}

export interface SerializeHtmlToJsxResult {
  code: string
  warnings: string[]
}

/**
 * 把 markdown-it 渲染出的 HTML 序列化为 ActView JSX 片段。
 *
 * 顶层固定包一层 <div>(与当前页面根节点契约一致)。HTML 中的普通文本始终
 * 作为字符串 child;仅 data-vp-jsx 哨兵还原的 raw JSX 保留表达式与组件。
 */
export function serializeHtmlToJsx(
  html: string,
  componentNames: ReadonlySet<string> = new Set(),
  expressions: Record<string, { html?: string }> = {},
  indent = '  ',
): SerializeHtmlToJsxResult {
  const root: JsxNode = { tag: '', attrs: [], children: [] }
  const stack: JsxNode[] = [root]
  let i = 0
  let textBuf = ''
  const warnings: string[] = []

  const flushText = () => {
    if (!textBuf) return
    const parent = stack[stack.length - 1]
    // <pre> 内部文本原样保留(含空白),其余纯空白文本丢弃
    const inPre = stack.some((n) => n.tag === 'pre')
    if (inPre || textBuf.trim() !== '') {
      const last = parent.children[parent.children.length - 1]
      if (typeof last === 'string') {
        parent.children[parent.children.length - 1] = last + textBuf
      } else {
        parent.children.push(textBuf)
      }
    }
    textBuf = ''
  }

  while (i < html.length) {
    const ch = html[i]
    if (ch !== '<') {
      textBuf += ch
      i++
      continue
    }
    // 注释 / DOCTYPE / 处理指令
    if (html.startsWith('<!--', i)) {
      flushText()
      const end = html.indexOf('-->', i + 4)
      i = end === -1 ? html.length : end + 3
      continue
    }
    if (html.startsWith('<!', i) || html.startsWith('<?', i)) {
      flushText()
      const end = html.indexOf('>', i)
      i = end === -1 ? html.length : end + 1
      continue
    }
    // 结束标签
    if (html.startsWith('</', i)) {
      flushText()
      const end = html.indexOf('>', i)
      if (end === -1) break
      const tag = html
        .slice(i + 2, end)
        .trim()
        .split(/\s+/)[0]
        .toLowerCase()
      for (let j = stack.length - 1; j > 0; j--) {
        if (stack[j].tag.toLowerCase() === tag) {
          stack.length = j
          break
        }
      }
      i = end + 1
      continue
    }
    // 开始标签
    flushText()
    const parsed = parseOpenTag(html, i)
    if (!parsed) {
      textBuf += '<'
      i++
      continue
    }
    const { tag, attrs, selfClosing, next } = parsed
    const node: JsxNode = { tag, attrs, children: [] }
    stack[stack.length - 1].children.push(node)
    if (!selfClosing && !VOID_TAGS.has(tag.toLowerCase())) stack.push(node)
    i = next
  }
  flushText()

  const lines: string[] = []

  const renderText = (raw: string, pad: string): string => {
    const decoded = decodeEntities(raw)
    if (!decoded) return ''
    return `${pad}{${JSON.stringify(decoded)}}`
  }
  const renderChildren = (children: (JsxNode | string)[], depth: number) => {
    for (const child of children) {
      if (typeof child === 'string') {
        const l = renderText(child, indent.repeat(depth))
        if (l) lines.push(l)
        continue
      }
      renderNode(child, depth)
    }
  }
  const renderNode = (node: JsxNode, depth: number) => {
    const pad = indent.repeat(depth)
    const rawTag = node.tag

    // JSX 区域哨兵:还原为作者显式写的原文(不进 <p>)。只认本进程 nonce
    // 发出的哨兵,作者手写的同名 raw HTML 不会被误展开。
    const sentinel = node.attrs.find(
      ([k]) => k.toLowerCase() === DATA_VP_JSX_ATTR,
    )
    if (sentinel) {
      const index = parseJsxPlaceholder(sentinel[1])
      const raw = index != null ? expressions[`${index}`]?.html : undefined
      if (raw != null) {
        // 未导入的大写组件会让生成的 JSX 引用未定义变量。此时把整个 raw
        // 区域降级为文本并给出 warning,保证站点仍可构建和展示源码。
        const unknown = unknownRawComponents(raw, componentNames)
        if (unknown.length) {
          warnings.push(
            `unknown component${unknown.length > 1 ? 's' : ''} ${unknown
              .map((n) => `<${n}>`)
              .join(', ')} in raw JSX; rendered as text`,
          )
          const text = stripRawLineComment(raw)
          lines.push(`${pad}{${JSON.stringify(text)}}`)
          return
        }
        for (const rl of raw.split('\n')) {
          lines.push(rl ? `${pad}${rl}` : pad)
        }
        return
      }
    }

    // 大写开头但不在 script imports/声明集合:JSX 中大写标签必然是组件
    // 引用,原样输出会 ReferenceError → 降级为转义文本。
    if (COMPONENT_TAG_RE.test(rawTag) && !componentNames.has(rawTag)) {
      warnings.push(
        `unknown component <${rawTag}> (not in <script> imports/declarations); rendered as text`,
      )
      const inner = node.children
        .map((c) =>
          typeof c === 'string' ? decodeEntities(c) : `<${c.tag}>…</${c.tag}>`,
        )
        .join('')
      lines.push(`${pad}{${JSON.stringify(`<${rawTag}>${inner}</${rawTag}>`)}}`)
      return
    }

    const attrParts: string[] = []
    for (const [k, v] of node.attrs) {
      // 机器 HTML 的字符串事件不是可执行函数;raw JSX 的事件属性不经过这里。
      if (typeof v === 'string' && /^on[a-z]/i.test(k)) {
        warnings.push(
          `dropped string event attribute ${k}="…" (use explicit JSX in :::actview for events)`,
        )
        continue
      }
      if (/^[:@]/.test(k)) {
        warnings.push(
          `dropped binding attribute "${k}" (use explicit JSX props in :::actview or components)`,
        )
        continue
      }
      const lower = k.toLowerCase()
      if (lower.startsWith('v-')) {
        warnings.push(
          `dropped directive attribute "${k}" (not applicable to ActView JSX)`,
        )
        continue
      }
      const prop = SVG_ATTR_ALIASES[lower] ?? k
      if (v === true) {
        attrParts.push(prop)
        continue
      }
      const value = decodeEntities(String(v))
      attrParts.push(`${prop}={${JSON.stringify(value)}}`)
    }

    const attrStr = attrParts.length ? ` ${attrParts.join(' ')}` : ''
    if (node.children.length === 0) {
      lines.push(`${pad}<${rawTag}${attrStr} />`)
      return
    }
    if (
      node.children.length === 1 &&
      typeof node.children[0] === 'string' &&
      !node.children[0].includes('\n')
    ) {
      const decoded = decodeEntities(node.children[0])
      if (decoded.trim() === '') {
        lines.push(`${pad}<${rawTag}${attrStr} />`)
      } else {
        lines.push(
          `${pad}<${rawTag}${attrStr}>{${JSON.stringify(decoded)}}</${rawTag}>`,
        )
      }
      return
    }
    lines.push(`${pad}<${rawTag}${attrStr}>`)
    renderChildren(node.children, depth + 1)
    lines.push(`${pad}</${rawTag}>`)
  }

  lines.push('<div>')
  renderChildren(root.children, 1)
  lines.push('</div>')

  return { code: lines.join('\n'), warnings }
}
