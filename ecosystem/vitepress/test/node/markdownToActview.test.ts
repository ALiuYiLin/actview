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

  test('decodes the full HTML entity table and unknown components safely', () => {
    const page: MarkdownPageResult = {
      html: [
        '<p title="A &copy; B">A &copy; B &mdash; C &nbsp; D</p>',
        '<Unknown />'
      ].join(''),
      pageData: {
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Title',
        description: '',
        headers: [],
        frontmatter: {}
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env']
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
        '</svg>'
      ].join(''),
      pageData: {
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Title',
        description: '',
        headers: [],
        frontmatter: {}
      },
      deadLinks: [],
      includes: [],
      env: {} as MarkdownPageResult['env']
    }

    const { code } = markdownToActview(page)

    expect(code).toContain('<svg viewBox={"0 0 10 10"}')
    expect(code).toContain('preserveAspectRatio={"xMidYMid meet"}')
    expect(code).not.toContain('viewbox=')
  })
})
