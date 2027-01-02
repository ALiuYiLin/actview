import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { demoPlugin } from '@actview/vitepress-plugin-demo'
import { markmapPlugin } from '@actview/vitepress-plugin-markmap'
import { mermaidPlugin } from '@actview/vitepress-plugin-mermaid'
import {
  createMarkdownRenderer,
  disposeMdItInstance,
} from 'node/markdown/markdown'
import { markdownToActview } from 'node/markdownToActview'
import type { MarkdownPageResult } from 'node/markdown/page'

const tempDirs: string[] = []

afterEach(async () => {
  disposeMdItInstance()
  await Promise.all(
    tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  )
})

async function render(
  source: string,
  config: (md: any) => void,
): Promise<{ html: string; env: MarkdownPageResult['env'] }> {
  disposeMdItInstance()
  const md = await createMarkdownRenderer(process.cwd(), {
    cache: false,
    config,
  })
  const env = {} as MarkdownPageResult['env']
  const html = await md.renderAsync(source, env)
  return { html, env }
}

function compile(html: string, env: MarkdownPageResult['env']): string {
  return markdownToActview({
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
    env,
  }).code
}

describe('vitepress plugins', () => {
  test('demoPlugin renders Markdown descriptions and injects the Demo runtime import', async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'actview-demo-plugin-'))
    tempDirs.push(root)
    await mkdir(path.join(root, 'demo'), { recursive: true })
    await writeFile(
      path.join(root, 'demo', 'counter.tsx'),
      [
        "import { defineComponent, ref } from 'actview'",
        'export default defineComponent(function Counter() {',
        '  const count = ref(0)',
        '  return () => <button onClick={() => count.value++}>{count.value}</button>',
        '})',
      ].join('\n'),
    )

    const { html, env } = await render(
      [':::demo 一个 **计数器**', 'demo/counter', ':::'].join('\n'),
      (md) => {
        md.use(demoPlugin, { examplesDir: root })
      },
    )

    expect(html).toMatch(
      /<div class="demo-block__desc"><p>一个 <strong>计数器<\/strong><\/p>\s*<\/div>/,
    )
    expect(html).toContain('<Demo path="demo/counter" raw-source="')
    expect(html).toContain('language-tsx')
    expect(html).toContain('defineComponent')
    expect(env.imports).toEqual([
      {
        name: 'Demo',
        as: 'Demo',
        from: '@actview/vitepress-plugin-demo/runtime',
      },
    ])

    const code = compile(html, env)
    expect(code).toContain(
      'import { Demo } from "@actview/vitepress-plugin-demo/runtime"',
    )
    expect(code).toContain('<Demo path={"demo/counter"}')
    expect(code).not.toContain('unknown component')
  })

  test('demoPlugin reports a missing example with its resolved path', async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'actview-demo-missing-'))
    tempDirs.push(root)
    await expect(
      render([':::demo', 'demo/missing', ':::'].join('\n'), (md) => {
        md.use(demoPlugin, { examplesDir: root })
      }),
    ).rejects.toThrow(/:::demo 找不到示例文件：/)
  })

  test('mermaidPlugin supports custom local names and aliases the runtime import', async () => {
    const { html, env } = await render(
      [':::mermaid', 'graph TD', '  A --> B', ':::'].join('\n'),
      (md) => {
        md.use(mermaidPlugin, { componentName: 'VpMermaid' })
      },
    )

    expect(html).toContain('<VpMermaid code="graph%20TD%0AA%20--%3E%20B" />')
    expect(env.imports).toEqual([
      {
        name: 'VpMermaid',
        as: 'Mermaid',
        from: '@actview/vitepress-plugin-mermaid/runtime',
      },
    ])

    const code = compile(html, env)
    expect(code).toContain(
      'import { Mermaid as VpMermaid } from "@actview/vitepress-plugin-mermaid/runtime"',
    )
    expect(code).toContain('<VpMermaid code={"graph%20TD%0AA%20--%3E%20B"} />')
    expect(code).not.toContain('unknown component')
  })

  test('markmapPlugin preserves nested list indentation and injects Markmap', async () => {
    const source = '# Root\n- A\n  - B\n    - C'
    const { html, env } = await render(
      [':::markmap', source, ':::'].join('\n'),
      (md) => {
        md.use(markmapPlugin)
      },
    )

    const match = html.match(/<Markmap code="([^"]+)"/)
    expect(match).not.toBeNull()
    expect(decodeURIComponent(match![1])).toBe(source)
    expect(env.imports).toEqual([
      {
        name: 'Markmap',
        as: 'Markmap',
        from: '@actview/vitepress-plugin-markmap/runtime',
      },
    ])
  })

  test('markmap and mermaid containers reject empty or unclosed blocks', async () => {
    await expect(
      render([':::markmap', ':::'].join('\n'), (md) => {
        md.use(markmapPlugin)
      }),
    ).rejects.toThrow(':::markmap 内容不能为空')

    await expect(
      render('# Root\n\n:::markmap\n# Child', (md) => {
        md.use(markmapPlugin)
      }),
    ).rejects.toThrow(':::markmap 缺少结束标记 :::')

    await expect(
      render(':::mermaid\ngraph TD', (md) => {
        md.use(mermaidPlugin)
      }),
    ).rejects.toThrow(':::mermaid 缺少结束标记 :::')
  })
})
