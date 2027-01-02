/**
 * markdown-it 的最小结构类型。
 *
 * 不直接引用 `MarkdownIt`，因为 `@types/markdown-it` 同时提供 CJS / ESM 两套
 * 声明，两套的 `utils` 不兼容，会让插件在部分项目里无法直接传给 `md.use()`。
 * 这里只描述真正用到的成员。
 */
export interface MarkdownItLike {
  block: {
    ruler: {
      before: (
        beforeName: string,
        ruleName: string,
        fn: (...args: any[]) => any,
        options?: any,
      ) => void
    }
  }
  renderer: {
    rules: Record<string, ((...args: any[]) => string) | undefined>
  }
}

export interface MarkmapPluginOptions {
  /** 生成的组件标签名，默认 `Markmap`；对应运行时 `Markmap` 组件的本地别名。 */
  componentName?: string
}

interface TokenLike {
  type: string
  content: string
  map?: [number, number]
}

interface StateLike {
  src: string
  bMarks: number[]
  eMarks: number[]
  tShift: number[]
  line: number
  push: (type: string, tag: string, nesting: number) => TokenLike
}

/**
 * `:::markmap`
 *
 * ```markdown
 * # 项目
 * - 解析
 *   - markdown
 * - 渲染
 *   - SVG
 * ```
 *
 * `:::`
 *
 * 只输出带 `code` 的占位节点，实际思维导图由 `Markmap` 组件在客户端渲染。
 */
export function markmapPlugin(
  md: MarkdownItLike,
  options: MarkmapPluginOptions = {},
) {
  const componentName = options.componentName ?? 'Markmap'

  if (!/^[A-Z]\w*$/.test(componentName)) {
    throw new TypeError(
      `markmapPlugin: componentName 必须是合法的组件名（PascalCase），收到 ${JSON.stringify(componentName)}`,
    )
  }

  md.block.ruler.before(
    'fence',
    'markmap_block',
    (state: any, startLine: number, endLine: number, silent: boolean) => {
      const current = state as StateLike
      const start = current.bMarks[startLine] + current.tShift[startLine]
      const max = current.eMarks[startLine]
      const opening = current.src.slice(start, max).trim()

      if (!/^:::\s*markmap\s*$/.test(opening)) return false

      if (silent) return true

      const lines: string[] = []
      // 只去掉容器自身的公共缩进，保留列表项之间的相对缩进，
      // 否则嵌套列表会被拍平成同级节点（例如 `- A\n  - B`）。
      const indent = current.tShift[startLine] ?? 0
      let nextLine = startLine + 1
      let closed = false

      for (; nextLine < endLine; nextLine++) {
        const lineStart =
          current.bMarks[nextLine] +
          Math.min(current.tShift[nextLine] ?? 0, indent)
        const lineEnd = current.eMarks[nextLine]
        const raw = current.src.slice(lineStart, lineEnd)

        if (/^:::\s*$/.test(raw.trim())) {
          closed = true
          break
        }

        lines.push(raw)
      }

      if (!closed) {
        throw new Error(':::markmap 缺少结束标记 :::')
      }

      const source = lines.join('\n').trim()
      if (!source) {
        throw new Error(':::markmap 内容不能为空')
      }

      const token = current.push('markmap', 'div', 0)
      token.content = source
      token.map = [startLine, nextLine]
      current.line = nextLine + 1

      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] },
  )

  md.renderer.rules.markmap = (
    tokens: any[],
    idx: number,
    _options: unknown,
    env: any,
  ) => {
    const source = tokens[idx].content.trim()

    if (env) {
      ;(env.imports ??= []).push({
        name: componentName,
        as: 'Markmap',
        from: '@actview/vitepress-plugin-markmap/runtime',
      })
    }

    return `<${componentName} code="${encodeURIComponent(source)}" />`
  }
}
