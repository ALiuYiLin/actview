import { describe, expect, test } from 'vitest'
import { markdownToActview } from 'node/markdownToActview'
import type { MarkdownPageResult } from 'node/markdown/page'

describe('node/markdownToActview', () => {
  test('wraps static Markdown HTML in a default ActView Page component', () => {
    const page: MarkdownPageResult = {
      html: '<h1 id="hello">Hello</h1>\n<p>Body</p>',
      pageData: {
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Hello',
        description: '',
        headers: [],
        frontmatter: {},
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env'],
    }

    const { code } = markdownToActview(page)

    expect(code).toContain('export const __pageData = JSON.parse(')
    expect(code).toContain('export default function Page() {')
    expect(code).toContain('<div>')
    expect(code).toContain('<h1 id={"hello"}>')
    expect(code).toContain('{"Hello"}')
    expect(code).toContain('<p>{"Body"}</p>')
    expect(code).not.toContain('dangerouslySetInnerHTML')
    expect(code).not.toContain('sfcBlocks')
    expect(code).not.toContain('@vitejs/plugin-vue')
  })

  test('decodes the full HTML entity table and unknown components safely', () => {
    const page: MarkdownPageResult = {
      html: [
        '<p title="A &copy; B">A &copy; B &mdash; C &nbsp; D</p>',
        '<Unknown />',
      ].join(''),
      pageData: {
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Title',
        description: '',
        headers: [],
        frontmatter: {},
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env'],
    }

    const { code } = markdownToActview(page)

    expect(code).toContain('©')
    expect(code).toContain('—')
    expect(code).toContain('A © B')
    expect(code).not.toContain('&copy;')
    expect(code).toContain('{"<Unknown></Unknown>"}')
    expect(code).toContain('unknown component <Unknown>')
  })

  test('restores case-sensitive SVG attributes for MathJax and inline SVG', () => {
    const page: MarkdownPageResult = {
      html: [
        '<svg viewbox="0 0 10 10" preserveaspectratio="xMidYMid meet">',
        '<path d="M0 0h10v10H0z" />',
        '</svg>',
      ].join(''),
      pageData: {
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Title',
        description: '',
        headers: [],
        frontmatter: {},
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env'],
    }

    const { code } = markdownToActview(page)

    expect(code).toContain('<svg viewBox={"0 0 10 10"}')
    expect(code).toContain('preserveAspectRatio={"xMidYMid meet"}')
    expect(code).not.toContain('viewbox=')
  })

  test('lifts env.imports to module imports and resolves plugin components', () => {
    const page = createPage(
      '<Mermaid code="graph%20TD" /><Markmap code="%23%20Root" />',
      {
        imports: [
          {
            name: 'Mermaid',
            as: 'Mermaid',
            from: '@actview/vitepress-plugin-mermaid/runtime',
          },
          {
            name: 'Markmap',
            as: 'Markmap',
            from: '@actview/vitepress-plugin-markmap/runtime',
          },
        ],
      },
    )

    const { code } = markdownToActview(page)

    expect(code).toContain(
      'import { Mermaid } from "@actview/vitepress-plugin-mermaid/runtime"',
    )
    expect(code).toContain(
      'import { Markmap } from "@actview/vitepress-plugin-markmap/runtime"',
    )
    expect(code).toContain('<Mermaid code={"graph%20TD"} />')
    expect(code).toContain('<Markmap code={"%23%20Root"} />')
    expect(code).not.toContain('unknown component')
    expect(code).toContain('export default function Page()')
  })

  test('supports a custom local name through the import alias', () => {
    const page = createPage('<Diagram code="graph%20TD" />', {
      imports: [
        {
          name: 'Diagram',
          as: 'Mermaid',
          from: '@actview/vitepress-plugin-mermaid/runtime',
        },
      ],
    })

    const { code } = markdownToActview(page)

    expect(code).toContain(
      'import { Mermaid as Diagram } from "@actview/vitepress-plugin-mermaid/runtime"',
    )
    expect(code).toContain('<Diagram code={"graph%20TD"} />')
    expect(code).not.toContain('unknown component')
  })

  test('deduplicates plugin imports and keeps explicit script imports', () => {
    const page = createPage('<Mermaid code="graph%20TD" />', {
      imports: [
        {
          name: 'Mermaid',
          as: 'Mermaid',
          from: '@actview/vitepress-plugin-mermaid/runtime',
        },
        {
          name: 'Mermaid',
          as: 'Mermaid',
          from: '@actview/vitepress-plugin-mermaid/runtime',
        },
      ],
      sfcBlocks: {
        template: null,
        script: null,
        scriptSetup: null,
        scripts: [
          {
            type: 'script',
            content:
              "<script setup>\nimport { Mermaid } from './local-mermaid'\n</script>",
            contentStripped: "import { Mermaid } from './local-mermaid'",
            tagOpen: '<script setup>',
            tagClose: '</script>',
          },
        ],
        styles: [],
        customBlocks: [],
      },
    })

    const { code } = markdownToActview(page)

    expect(code).toContain("import { Mermaid } from './local-mermaid'")
    expect(code).not.toContain('@actview/vitepress-plugin-mermaid/runtime')
    expect(code).toContain('<Mermaid code={"graph%20TD"} />')
    expect(code).toContain('__vpDefineComponent')
  })
})

function createPage(
  html: string,
  env: Partial<MarkdownPageResult['env']> = {},
): MarkdownPageResult {
  return {
    html,
    pageData: {
      relativePath: 'index.md',
      filePath: 'index.md',
      title: 'Title',
      description: '',
      headers: [],
      frontmatter: {},
    },
    deadLinks: [],
    includes: [],
    env: env as MarkdownPageResult['env'],
  }
}
