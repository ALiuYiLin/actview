// Markdown 页面结果 → ActView 页面模块(TSX 文本)。
//
// 组装规则:
//   1. `<script>` / `<script setup>` 的 import 提升到模块顶层;
//   2. export 声明保留在模块顶层;
//   3. 其余页面私有代码放进 Page setup,render 闭包共享其作用域;
//   4. Markdown HTML 由 serializeHtmlToJsx 转成 JSX,data-vp-jsx 哨兵在
//      这里还原为 env.jsxStore 中的 raw JSX 原文。

import type { MarkdownEnv, MarkdownImport } from '../shared'
import type { MarkdownPageResult } from './page'
import type { PlaceholderStore } from './placeholders'
import { SCRIPT_CLIENT_RE } from './jsx/scriptTags'
import {
  extractComponentNames,
  serializeHtmlToJsx
} from './serializeHtmlToJsx'

/** 让两个 script 块里重复的同一句 import 只保留一次 */
function dedupeImportStatements(lines: string[]): string {
  const statements: { raw: string; key: string }[] = []
  let current: string[] = []
  let depth = 0

  const bracketDepth = (line: string) => {
    let d = 0
    for (const c of line) {
      if (c === '{' || c === '[' || c === '(') d++
      else if (c === '}' || c === ']' || c === ')') d--
    }
    return d
  }

  for (const line of lines) {
    current.push(line)
    depth += bracketDepth(line)
    // 所有进入这里的行都属于 import 语句;花括号/圆括号闭合后即是一句。
    if (depth <= 0) {
      const raw = current.join('\n')
      const key = raw.replace(/\s+/g, ' ').trim()
      if (key && !statements.some((s) => s.key === key)) {
        statements.push({ raw, key })
      }
      current = []
      depth = 0
    }
  }
  if (current.length) {
    const raw = current.join('\n')
    const key = raw.replace(/\s+/g, ' ').trim()
    if (key && !statements.some((s) => s.key === key)) {
      statements.push({ raw, key })
    }
  }
  return statements.map((s) => s.raw).join('\n')
}

const IDENTIFIER_RE = /^[A-Za-z_$][\w$]*$/

/**
 * Turn a plugin import request into a module-level import statement.
 *
 * `name` is the local binding used by the generated JSX, while `as` is the
 * export provided by the plugin runtime module. For example
 * `{ name: 'Diagram', as: 'Mermaid', from: '@actview/vitepress-plugin-mermaid/runtime' }`
 * becomes `import { Mermaid as Diagram } from '...'`.
 */
function renderImport({ name, as = name, from }: MarkdownImport): string {
  return as === name
    ? `import { ${name} } from ${JSON.stringify(from)}`
    : `import { ${as} as ${name} } from ${JSON.stringify(from)}`
}

/**
 * 注释掉用户 script 里的 `export default`:页面 default 组件由本模块生成。
 * 沿用参考实现的花括号深度判断,支持跨行对象/函数表达式。
 */
function stripExportDefault(code: string): string {
  const lines = code.split('\n')
  const out: string[] = []
  let i = 0
  const countBrackets = (s: string) =>
    [...s].reduce((acc, c) => acc + (c === '{' ? 1 : c === '}' ? -1 : 0), 0)

  while (i < lines.length) {
    const line = lines[i]
    if (/^\s*export\s+default\b/.test(line)) {
      let depth = countBrackets(line)
      if (depth <= 0 && !/;\s*$/.test(line) && !/\}\s*$/.test(line)) {
        out.push('// removed: user export-default (page component is generated)')
        i++
        continue
      }
      let buf = line
      i++
      while (i < lines.length && depth > 0) {
        buf += '\n' + lines[i]
        depth += countBrackets(lines[i])
        i++
      }
      const commented = buf
        .split('\n')
        .map((l) => (l ? `// ${l}` : '//'))
        .join('\n')
      out.push('// removed: user export-default (page component is generated)')
      out.push(commented)
      continue
    }
    out.push(line)
    i++
  }
  return out.join('\n')
}

/**
 * 把 script 顶层代码按行分拣:
 * - import 语句 → 模块顶层(imports)
 * - export * 声明(含跨行 function/const)→ 模块顶层(restModule)
 * - 其余语句/声明 → Page setup(pageCode)
 */
function splitTopLevel(code: string): {
  imports: string[]
  restModule: string[]
  body: string[]
} {
  const lines = code.split('\n')
  const imports: string[] = []
  const restModule: string[] = []
  const body: string[] = []
  let bucket: 'import' | 'module' | 'body' | null = null
  let depth = 0
  const braces = (s: string) => {
    let d = 0
    for (const c of s) {
      if (c === '{') d++
      else if (c === '}') d--
    }
    return d
  }
  for (const line of lines) {
    if (bucket === null) {
      const t = line.trim()
      if (!t) {
        body.push(line)
        continue
      }
      if (/^import\s/.test(t)) bucket = 'import'
      else if (/^export\b/.test(t)) bucket = 'module'
      else bucket = 'body'
    }
    const target =
      bucket === 'import' ? imports : bucket === 'module' ? restModule : body
    target.push(line)
    depth += braces(line)
    if (depth <= 0) bucket = null
  }
  return { imports, restModule, body }
}

function indentLines(code: string, spaces: number): string {
  const pad = ' '.repeat(spaces)
  return code
    .split('\n')
    .map((line) => (line ? pad + line : line))
    .join('\n')
}

function pageDataCode(data: MarkdownPageResult['pageData']): string {
  return `export const __pageData = JSON.parse(${JSON.stringify(
    JSON.stringify(data)
  )})`
}

export interface ActviewPageModule {
  code: string
  warnings: string[]
}

export function createActviewPageModule(
  page: MarkdownPageResult
): ActviewPageModule {
  const { html, pageData, env } = page
  const sfcBlocks: MarkdownEnv['sfcBlocks'] = env.sfcBlocks
  const expressions: PlaceholderStore = env.jsxStore ?? []

  const scripts = sfcBlocks?.scripts?.length
    ? sfcBlocks.scripts
    : sfcBlocks?.scriptSetup
      ? [sfcBlocks.scriptSetup]
      : []

  const moduleImports: string[] = []
  const moduleRest: string[] = []
  const pageCode: string[] = []
  const scriptComments: string[] = []
  let hasPageScript = false

  for (const block of scripts) {
    if (SCRIPT_CLIENT_RE.test(block.tagOpen)) {
      // script client 是 MPA 客户端脚本,不进入页面组件模块;保留为注释
      // 以免内容静默丢失。
      scriptComments.push(
        '// <script client> (not part of the ActView page component module)'
      )
      scriptComments.push(
        block.contentStripped
          .split('\n')
          .map((l) => `//   ${l}`)
          .join('\n')
      )
      continue
    }
    hasPageScript = true
    const { imports, restModule, body } = splitTopLevel(
      stripExportDefault(block.contentStripped)
    )
    moduleImports.push(...imports)
    moduleRest.push(...restModule)
    pageCode.push(...body)
  }

  // 组件名来自 imports、模块顶层 export 声明和 Page setup 里的局部声明。
  const componentNames = extractComponentNames(
    [...moduleImports, ...moduleRest, ...pageCode].join('\n')
  )

  // markdown-it plugins (containers / custom blocks) request module imports
  // through env.imports. An explicit <script> import or a page-scope binding
  // with the same local name wins, avoiding duplicate declarations and letting
  // authors replace a plugin component with their own implementation.
  const pluginImports = Array.isArray(env.imports) ? env.imports : []
  const importWarnings: string[] = []
  for (const spec of pluginImports) {
    if (
      !spec ||
      typeof spec.name !== 'string' ||
      typeof spec.from !== 'string' ||
      !spec.from ||
      !IDENTIFIER_RE.test(spec.name)
    ) {
      importWarnings.push(
        `ignored invalid plugin import ${JSON.stringify(spec)}`
      )
      continue
    }
    const exportedName = spec.as ?? spec.name
    if (
      typeof exportedName !== 'string' ||
      !IDENTIFIER_RE.test(exportedName)
    ) {
      importWarnings.push(
        `ignored invalid plugin import ${JSON.stringify(spec)}`
      )
      continue
    }
    if (componentNames.has(spec.name)) continue
    moduleImports.push(renderImport(spec))
    componentNames.add(spec.name)
  }

  const expressionMap: Record<string, { html?: string }> = {}
  expressions.forEach((entry, index) => {
    if (entry.html != null) expressionMap[`${index}`] = { html: entry.html }
  })

  const serialized = serializeHtmlToJsx(html, componentNames, expressionMap)
  const warnings = [...importWarnings, ...serialized.warnings]
  const dynamic = hasPageScript || expressions.length > 0

  const parts: string[] = []
  parts.push('// generated by @actview/vitepress (md → ActView page module)')

  if (dynamic) {
    parts.push(
      "import { defineComponent as __vpDefineComponent } from 'actview'"
    )
  }

  if (moduleImports.length) {
    parts.push(
      '// ---- <script> imports (module top; shared scope) ----'
    )
    parts.push(dedupeImportStatements(moduleImports))
  }
  if (moduleRest.length) {
    parts.push(
      '// ---- <script> named exports (module top; shared scope) ----'
    )
    parts.push(moduleRest.join('\n'))
  }
  if (scriptComments.length) {
    parts.push('// ---- <script client> ----')
    parts.push(scriptComments.join('\n'))
  }

  parts.push(pageDataCode(pageData))

  const styles = sfcBlocks?.styles ?? []
  if (styles.length) {
    parts.push(
      `// NOTE: ${styles.length} <style> block(s) extracted from Markdown are not injected in this phase`
    )
  }
  if (sfcBlocks?.customBlocks?.length) {
    parts.push(
      `// NOTE: ${sfcBlocks.customBlocks.length} custom block(s) extracted from Markdown are not emitted in this phase`
    )
  }

  if (warnings.length) {
    parts.push('// NOTE (markdownToActview):')
    for (const warning of warnings) parts.push(`//   - ${warning}`)
  }

  if (!dynamic) {
    parts.push('export default function Page() {')
    parts.push('  return (')
    parts.push(indentLines(serialized.code, 4))
    parts.push('  )')
    parts.push('}')
  } else {
    parts.push('export default __vpDefineComponent({')
    parts.push(
      `  name: ${JSON.stringify(
        pageData.relativePath || pageData.filePath || 'MarkdownPage'
      )},`
    )
    parts.push('  setup() {')
    if (pageCode.length) {
      parts.push('    // ---- <script> page scope (component body) ----')
      for (const line of pageCode) {
        parts.push(line ? `    ${line}` : '')
      }
    }
    parts.push('    return () => (')
    parts.push(indentLines(serialized.code, 6))
    parts.push('    )')
    parts.push('  }')
    parts.push('})')
  }
  parts.push('')

  return { code: parts.join('\n'), warnings }
}
