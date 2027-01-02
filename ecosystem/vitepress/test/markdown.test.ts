import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  createMarkdownRenderer,
  disposeMdItInstance,
  type MarkdownRenderer,
} from '../src/node/markdown/markdown'
import { renderMarkdownToHtml } from '../src/node/markdown'

describe('Markdown → HTML', () => {
  let md: MarkdownRenderer

  beforeAll(async () => {
    md = await createMarkdownRenderer(process.cwd(), {})
  })

  afterAll(() => {
    disposeMdItInstance()
  })

  it('renders basic Markdown, tables, links and external-link attributes', async () => {
    const html = await md.renderAsync(
      [
        '# 基础渲染',
        '',
        '普通段落，**加粗**、~~删除线~~、`行内代码` 与 [ActView](https://actview.dev)。',
        '',
        '| 列 | 值 |',
        '| --- | --- |',
        '| A | B |',
      ].join('\n'),
      {},
    )

    expect(html).toMatch(/<h1[^>]*>基础渲染/)
    expect(html).toContain('<strong>加粗</strong>')
    expect(html).toMatch(/<(?:del|s)>删除线<\/(?:del|s)>/)
    expect(html).toContain('<code>行内代码</code>')
    expect(html).toContain('<table tabindex="0">')
    expect(html).toContain(
      '<a href="https://actview.dev" target="_blank" rel="noreferrer">ActView</a>',
    )
  })

  it('renders :::tip and other custom containers as VitePress HTML', async () => {
    const html = await md.renderAsync(
      [
        '::: tip 提示标题',
        '这里是提示内容，支持 **Markdown**。',
        ':::',
        '',
        '::: warning',
        '默认警告标题。',
        ':::',
      ].join('\n'),
      {},
    )

    expect(html).toMatch(
      /<div\s+class="tip custom-block"><p class="custom-block-title">提示标题<\/p>/,
    )
    expect(html).toContain('这里是提示内容，支持 <strong>Markdown</strong>。')
    expect(html).toMatch(
      /<div\s+class="warning custom-block"><p class="custom-block-title custom-block-title-default">WARNING<\/p>/,
    )
  })

  it('renders GitHub alerts with the shared custom-block markup', async () => {
    const html = await md.renderAsync(
      ['> [!WARNING]', '> 注意风险。'].join('\n'),
      {},
    )

    expect(html).toContain(
      '<div class="warning custom-block github-alert"><p class="custom-block-title">WARNING</p>',
    )
    expect(html).toContain('<p>注意风险。</p>')
  })

  it('highlights fenced code by language and keeps the pre wrapper', async () => {
    const html = await md.renderAsync(
      ['```ts', 'const answer: number = 42', 'console.log(answer)', '```'].join(
        '\n',
      ),
      {},
    )

    expect(html).toContain('<div class="language-ts">')
    expect(html).toContain(
      '<button title="Copy Code" class="copy"></button><span class="lang">ts</span>',
    )
    expect(html).toMatch(/<pre class="shiki [^"]+"/)
    expect(html).toContain('const')
    expect(html).toContain('answer')
    expect(html).toContain('console')
  })

  it('does not turn Markdown content into an ActView module', async () => {
    const source = 'Count: {{ count }} and <Counter />'
    const html = await md.renderAsync(source, {})

    expect(html).toContain('Count: {{ count }} and')
    // Author tags are handed off through the raw JSX store and represented by
    // a nonce-protected element sentinel; the export step restores the source.
    expect(html).toContain('data-vp-jsx=')
    expect(html).not.toContain('defineComponent')
    expect(html).not.toContain('@actview/jsx')
    expect(html).not.toContain('import ')
  })

  it('exposes a direct Markdown → HTML entry', async () => {
    const html = await renderMarkdownToHtml(
      ['::: tip', '来自公开入口。', ':::'].join('\n'),
    )

    expect(html).toContain('tip custom-block')
    expect(html).toContain('来自公开入口。')
    expect(html).not.toContain('defineComponent')
  })
})
