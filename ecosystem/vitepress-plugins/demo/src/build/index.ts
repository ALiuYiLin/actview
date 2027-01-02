import fs from 'node:fs'
import path from 'node:path'

import container from 'markdown-it-container'

/**
 * markdown-it 的最小结构类型。
 *
 * 不直接引用 `MarkdownIt`，因为 `@types/markdown-it` 同时提供 CJS / ESM 两套
 * 声明，两套的 `utils` 不兼容，会让插件在部分项目里无法直接传给 `md.use()`。
 * 这里只描述真正用到的成员。
 */
export interface MarkdownItLike {
  use: (plugin: any, ...params: any[]) => any
  render: (src: string, env?: any) => string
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
  core: {
    ruler: {
      after: (
        afterName: string,
        ruleName: string,
        fn: (...args: any[]) => any,
      ) => void
    }
  }
  renderer: {
    rules: Record<string, ((...args: any[]) => string) | undefined>
  }
}

export interface DemoPluginOptions {
  /**
   * 示例源码目录，相对 `process.cwd()`（`vitepress dev/build` 的 cwd 即 docs 根目录），
   * 也可以传绝对路径。默认 `examples`。
   */
  examplesDir?: string
  /** 示例文件扩展名，默认 `.tsx`（ActView 项目）。 */
  extension?: string
  /** 生成的组件标签名，默认 `Demo`；对应运行时 `Demo` 组件的本地别名。 */
  componentName?: string
  /** 源码代码块的语言，默认 `tsx`（决定 Shiki 高亮语法）。 */
  codeLang?: string
}

interface TokenLike {
  type: string
  content: string
  info: string
  nesting: number
  meta?: Record<string, unknown> | null
}

interface StateLike {
  tokens: TokenLike[]
  src: string
  Token: new (type: string, tag: string, nesting: number) => TokenLike
}

/**
 * `:::demo 描述文字`
 *
 * `demo/counter`
 *
 * `:::`
 *
 * 读取示例源码，生成 `<Demo path raw-source>`，并把示例路径段落替换成 fence，
 * 让 Markdown 的代码高亮 / 复制等功能继续处理源码。描述文字由 Markdown
 * 渲染后直接输出在示例块之前，因此静态 HTML 也能包含完整的描述内容。
 *
 * 在 ActView VitePress 中通过 `markdown.config` 注册：
 *
 * ```ts
 * markdown: { config: (md) => md.use(demoPlugin, { examplesDir: 'examples' }) }
 * ```
 */
export function demoPlugin(
  md: MarkdownItLike,
  options: DemoPluginOptions = {},
) {
  const examplesDir = path.resolve(
    process.cwd(),
    options.examplesDir ?? 'examples',
  )
  const extension = options.extension ?? '.tsx'
  const componentName = options.componentName ?? 'Demo'
  const codeLang = options.codeLang ?? 'tsx'

  if (!/^[A-Z]\w*$/.test(componentName)) {
    throw new TypeError(
      `demoPlugin: componentName 必须是合法的组件名（PascalCase），收到 ${JSON.stringify(componentName)}`,
    )
  }

  function resolveExample(file: string): {
    sourcePath: string
    source: string
  } {
    if (!file) {
      throw new Error(
        `:::demo 缺少示例文件路径，例如：\n\n:::demo 描述\ndemo/basic\n:::`,
      )
    }

    if (!/^[\w./-]+$/.test(file)) {
      throw new Error(`:::demo 示例路径不合法：${file}`)
    }

    const relative = file.endsWith(extension) ? file : `${file}${extension}`
    const sourcePath = path.resolve(examplesDir, relative)
    const outside = path.relative(examplesDir, sourcePath)

    if (outside.startsWith('..') || path.isAbsolute(outside)) {
      throw new Error(`:::demo 示例路径必须位于 ${examplesDir} 内：${file}`)
    }

    if (!fs.existsSync(sourcePath)) {
      throw new Error(
        `:::demo 找不到示例文件：${sourcePath}\n` +
          `请确认文件存在，或检查 examplesDir 配置。`,
      )
    }

    return { sourcePath, source: fs.readFileSync(sourcePath, 'utf8') }
  }

  md.use(container, 'demo', {
    validate(params: string) {
      return /^demo(?:\s|$)/.test(params.trim())
    },
    render(tokens: TokenLike[], idx: number, _options: unknown, env: any) {
      const token = tokens[idx]
      const matched = token.info.trim().match(/^demo\s*(.*)$/)

      if (token.nesting === 1) {
        const description = matched?.[1] ?? ''
        const sourceFile = String(token.meta?.sourceFile ?? '')
        const rawSource = String(token.meta?.rawSource ?? '')
        const descriptionHtml = description.trim() ? md.render(description) : ''

        if (env) {
          ;(env.imports ??= []).push({
            name: componentName,
            as: 'Demo',
            from: '@actview/vitepress-plugin-demo/runtime',
          })
        }

        const desc = descriptionHtml
          ? `<div class="demo-block__desc">${descriptionHtml}</div>`
          : ''

        return `${desc}<${componentName} path="${sourceFile}" raw-source="${encodeURIComponent(rawSource)}">`
      }

      return `</${componentName}>\n`
    },
  })

  // inline 解析完成后、渲染之前，把容器里的路径段落替换成源码 fence
  md.core.ruler.after('inline', 'demo-source', (state: any) => {
    const current = state as StateLike
    const tokens = current.tokens

    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'container_demo_open') continue

      let end = i + 1
      let depth = 1
      while (end < tokens.length && depth > 0) {
        if (tokens[end].type === 'container_demo_open') depth++
        if (tokens[end].type === 'container_demo_close') depth--
        end++
      }

      let pathIndex = -1
      for (let j = i + 1; j < end - 1; j++) {
        if (tokens[j].type === 'inline' && tokens[j].content.trim()) {
          pathIndex = j
          break
        }
      }

      if (pathIndex === -1) {
        throw new Error(
          `:::demo 缺少示例文件路径，例如：\n\n:::demo 描述\ndemo/basic\n:::`,
        )
      }

      const sourceFile = tokens[pathIndex].content.trim()
      const { source } = resolveExample(sourceFile)

      tokens[i].meta = { sourceFile, rawSource: source }

      const fence = new current.Token('fence', 'code_block', 0)
      fence.info = codeLang
      fence.content = source

      let start = pathIndex
      let finish = pathIndex
      if (tokens[start - 1]?.type === 'paragraph_open') start--
      if (tokens[finish + 1]?.type === 'paragraph_close') finish++

      tokens.splice(start, finish - start + 1, fence)
      i = start
    }
  })
}
