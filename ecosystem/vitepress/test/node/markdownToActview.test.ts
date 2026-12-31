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
        frontmatter: {}
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env']
    }

    const { code } = markdownToActview(page)

    expect(code).toContain(
      'export const __pageData = JSON.parse('
    )
    expect(code).toContain('export default function Page() {')
    expect(code).toContain('<div>')
    expect(code).toContain('<h1 id={"hello"}>')
    expect(code).toContain('{"Hello"}')
    expect(code).toContain('<p>{"Body"}</p>')
    expect(code).not.toContain('dangerouslySetInnerHTML')
    expect(code).not.toContain('sfcBlocks')
    expect(code).not.toContain('@vitejs/plugin-vue')
  })
})
