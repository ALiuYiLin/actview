import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { resolveConfig } from 'node/config'
import { createMarkdownPageRenderFn } from 'node/markdown/page'
import { markdownToActview } from 'node/markdownToActview'

describe('node/markdown JSX and script regions', () => {
  let root: string | undefined

  afterEach(async () => {
    if (root) {
      await rm(root, { recursive: true, force: true })
      root = undefined
    }
  })

  async function render(src: string) {
    root = await mkdtemp(path.join(tmpdir(), 'vitepress-content-'))
    const file = path.join(root, 'index.md')
    await writeFile(file, src)
    const siteConfig = await resolveConfig(root, 'build', 'production')
    const renderPage = await createMarkdownPageRenderFn(
      siteConfig.srcDir,
      { cache: false },
      '/',
      false,
      false,
      siteConfig
    )
    const page = await renderPage(src, file, 'public')
    return { page, code: markdownToActview(page).code }
  }

  test('captures components, keeps script code and restores raw JSX', async () => {
    const src = [
      '<script setup>',
      "import Counter from './Counter'",
      "import { ref } from 'actview'",
      'const count = ref(0)',
      'export const answer = 42',
      '</script>',
      '',
      '# Component demo',
      '',
      'Inline <Badge /> end.',
      '',
      '<Counter label={count.value} onClick={() => count.value++} />',
      '',
      ':::actview',
      '<button class="raw" onClick={() => count.value++}>{"value-" + count.value}</button>',
      ':::',
      '',
      '```tsx',
      '<Counter />',
      '```',
      '',
      'Inline code: `<Counter />`.'
    ].join('\n')

    const { page, code } = await render(src)

    expect(page.html).not.toContain('<script')
    expect(page.html).not.toContain("import Counter from './Counter'")
    expect(page.html).toContain('data-vp-jsx=')
    expect(page.env.sfcBlocks?.scripts).toHaveLength(1)
    expect(page.env.sfcBlocks?.scriptSetup).not.toBeNull()

    // 只接管作者显式写的 3 个区域;代码块/行内代码中的标签不会被捕获。
    expect(page.env.jsxStore).toHaveLength(3)
    expect(page.env.jsxStore?.[0].html).toContain(
      '<Counter label={count.value} onClick={() => count.value++} />'
    )
    expect(page.env.jsxStore?.[1].html).toContain(
      '{"value-" + count.value}'
    )
    expect(page.env.jsxStore?.[2].html).toBe('<Badge />')

    // imports 必须是模块顶层;Page 私有代码与 render 共享 setup 作用域。
    expect(code).toContain("import Counter from './Counter'")
    expect(code).toContain("import { ref } from 'actview'")
    expect(code).toContain('export const answer = 42')
    expect(code).toContain('export const __pageData')
    expect(code).toContain('export default __vpDefineComponent({')
    expect(code).toContain('setup() {')
    expect(code).toContain('const count = ref(0)')
    expect(code).toContain('return () => (')
    expect(code.indexOf('setup() {')).toBeLessThan(
      code.indexOf('const count = ref(0)')
    )
    expect(code.indexOf("import Counter from './Counter'")).toBeLessThan(
      code.indexOf('export default __vpDefineComponent')
    )

    // raw JSX 原样还原,表达式/children 不被 HTML 转义。
    expect(code).toContain(
      '<Counter label={count.value} onClick={() => count.value++} />'
    )
    expect(code).toContain(
      '<button class="raw" onClick={() => count.value++}>{"value-" + count.value}</button>'
    )
    expect(code).toContain('{/* JSX md:')

    // 未知大写组件降级为文本并产生提示,而不是生成未定义引用。
    expect(code).toContain('{"<Badge />"}')
    expect(code).toContain(
      'unknown component <Badge> in raw JSX; rendered as text'
    )
  })

  test('leaves tags inside fenced and inline code as Markdown content', async () => {
    const src = [
      'Inline `<Counter />`.',
      '',
      '```tsx',
      '<Counter />',
      '```'
    ].join('\n')

    const { page, code } = await render(src)

    expect(page.env.jsxStore).toBeUndefined()
    expect(page.html).not.toContain('data-vp-jsx')
    expect(page.html).toContain('Counter')
    expect(code).not.toContain('<Counter />\n')
    expect(code).not.toContain('<Counter label')
    expect(code).toContain('export default function Page()')
  })

  test('keeps ordinary HTML on the serializer path and braces as text', async () => {
    const src = [
      '<div class="plain">{notAnExpression}</div>',
      '',
      'Inline <span title="{x}">{y}</span>.'
    ].join('\n')

    const { page, code } = await render(src)

    expect(page.env.jsxStore).toBeUndefined()
    expect(page.html).not.toContain('data-vp-jsx')
    expect(code).toContain(
      '<div class={"plain"}>{"{notAnExpression}"}</div>'
    )
    expect(code).toContain('<span title={"{x}"}>{"{y}"}</span>')
    expect(code).not.toContain('{notAnExpression}</div>')
    expect(code).toContain('export default function Page()')
  })

  test('restores :::actview as an explicit dynamic region without a script', async () => {
    const src = [':::actview', '<p>{"value-" + (1 + 1)}</p>', ':::'].join(
      '\n'
    )

    const { page, code } = await render(src)

    expect(page.env.sfcBlocks?.scripts).toHaveLength(0)
    expect(page.env.jsxStore).toHaveLength(1)
    expect(code).toContain('import { defineComponent as __vpDefineComponent }')
    expect(code).toContain('return () => (')
    expect(code).toContain('<p>{"value-" + (1 + 1)}</p>')
  })

  test('serializes task lists and footnotes into ActView JSX', async () => {
    const src = [
      '- [ ] todo',
      '- [x] done',
      '',
      'Foot[^1].',
      '',
      '[^1]: footnote body'
    ].join('\n')

    const { page, code } = await render(src)

    expect(page.html).toContain('task-list-container')
    expect(page.html).toContain('footnote-ref')
    expect(code).toContain('task-list-container')
    expect(code).toContain('task-list-item-checkbox')
    expect(code).toContain('footnote-ref')
    expect(code).toContain('footnote-backref')
    expect(code).not.toContain('dangerouslySetInnerHTML')
  })

  test('merges scripts, dedupes imports and comments out export default', async () => {
    const src = [
      '<script>',
      "import { ref } from 'actview'",
      'const first = ref(0)',
      'export default { ignored: true }',
      '</script>',
      '',
      '<script setup>',
      "import { ref } from 'actview'",
      'const second = ref(1)',
      '</script>',
      '',
      '# Multiple scripts'
    ].join('\n')

    const { page, code } = await render(src)

    expect(page.env.sfcBlocks?.scripts).toHaveLength(2)
    expect(code.match(/import \{ ref \} from 'actview'/g)).toHaveLength(1)
    expect(code).toContain('const first = ref(0)')
    expect(code).toContain('const second = ref(1)')
    expect(code).toContain('// removed: user export-default')
    expect(code).not.toMatch(/^export default \{ ignored/m)
    expect(code).toContain('export default __vpDefineComponent({')
  })
})
