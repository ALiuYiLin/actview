// 编译期把 markdown-it 产出的静态 HTML 转成 ActView JSX 子节点。
//
// 本阶段没有 Markdown 内的动态组件，因此所有文本都作为字符串 child 输出，
// 所有 HTML 标签都转为普通 DOM 标签。HTML 注释被丢弃，事件/绑定类属性不会
// 进入生成的组件（Markdown 不执行动态代码）。

const VOID_TAGS = new Set([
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
  'wbr'
])

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: '\u00a0',
  quot: '"'
}

function decodeEntities(value: string): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|[a-z][\w-]*);/gi,
    (whole, code: string) => {
      if (code[0] === '#') {
        const point =
          code[1] === 'x' || code[1] === 'X'
            ? Number.parseInt(code.slice(2), 16)
            : Number.parseInt(code.slice(1), 10)
        if (Number.isFinite(point) && point > 0 && point <= 0x10ffff) {
          return String.fromCodePoint(point)
        }
        return whole
      }
      return NAMED_ENTITIES[code.toLowerCase()] ?? whole
    }
  )
}

function findTagEnd(html: string, start: number): number {
  let quote: string | null = null
  for (let i = start + 1; i < html.length; i++) {
    const char = html[i]
    if (quote) {
      if (char === quote) quote = null
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '>') {
      return i
    }
  }
  return -1
}

function parseAttributes(source: string, tag: string): string {
  let output = ''
  const attrRE =
    /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let match: RegExpExecArray | null
  while ((match = attrRE.exec(source))) {
    const name = match[1]
    const lower = name.toLowerCase()
    if (
      lower.startsWith('on') ||
      lower.startsWith('v-') ||
      name.startsWith(':') ||
      name.startsWith('@')
    ) {
      continue
    }
    const raw =
      match[2] !== undefined
        ? match[2]
        : match[3] !== undefined
          ? match[3]
          : match[4]
    if (raw === undefined) {
      output += ` ${name}`
    } else {
      output += ` ${name}={${JSON.stringify(decodeEntities(raw))}}`
    }
  }
  return output
}

export function serializeHtmlToJsx(html: string): string {
  const output: string[] = []
  const stack: string[] = []
  let index = 0

  while (index < html.length) {
    if (html[index] !== '<') {
      const next = html.indexOf('<', index)
      const end = next === -1 ? html.length : next
      const text = decodeEntities(html.slice(index, end))
      if (text) output.push(`{${JSON.stringify(text)}}`)
      index = end
      continue
    }

    if (html.startsWith('<!--', index)) {
      const end = html.indexOf('-->', index + 4)
      if (end === -1) {
        throw new Error('unterminated HTML comment in Markdown output')
      }
      index = end + 3
      continue
    }

    if (html.startsWith('<!', index) || html.startsWith('<?', index)) {
      const end = findTagEnd(html, index)
      if (end === -1) throw new Error('unterminated HTML declaration')
      index = end + 1
      continue
    }

    if (html.startsWith('</', index)) {
      const end = findTagEnd(html, index)
      if (end === -1) throw new Error('unterminated HTML closing tag')
      const tag = html.slice(index + 2, end).trim()
      const open = stack.pop()
      if (open !== tag) {
        throw new Error(
          `unbalanced Markdown HTML: expected </${open ?? '?'}>, got </${tag}>`
        )
      }
      output.push(`</${tag}>`)
      index = end + 1
      continue
    }

    const end = findTagEnd(html, index)
    if (end === -1) throw new Error('unterminated HTML opening tag')
    const raw = html.slice(index + 1, end)
    const selfClosing = raw.trimEnd().endsWith('/')
    const body = selfClosing ? raw.trimEnd().slice(0, -1) : raw
    const tagMatch = /^([A-Za-z][\w:-]*)/.exec(body.trimStart())
    if (!tagMatch) {
      throw new Error(`unsupported HTML tag in Markdown output: <${body}>`)
    }
    const tag = tagMatch[1]
    if (/^[A-Z]/.test(tag)) {
      throw new Error(
        `component tag <${tag}> is not supported in Markdown at this stage`
      )
    }
    const attrSource = body.slice(
      body.indexOf(tagMatch[1]) + tagMatch[1].length
    )
    const attrs = parseAttributes(attrSource, tag)
    output.push(`<${tag}${attrs}${selfClosing ? ' /' : ''}>`)
    if (!selfClosing && !VOID_TAGS.has(tag.toLowerCase())) {
      stack.push(tag)
    }
    index = end + 1
  }

  if (stack.length) {
    throw new Error(`unclosed Markdown HTML tags: ${stack.join(', ')}`)
  }

  return output.join('')
}
