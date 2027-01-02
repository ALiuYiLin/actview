import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { Plugin } from 'vite'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { resolveConfig } from 'node/config'
import type { PageCompiler } from 'node/pageCompiler'
import { createVitePressPlugin } from 'node/plugin'

describe('node/plugin', () => {
  const roots: string[] = []

  afterEach(async () => {
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  async function setup(pageCompiler?: PageCompiler) {
    const root = await mkdtemp(path.join(tmpdir(), 'vitepress-plugin-'))
    roots.push(root)
    const file = path.join(root, 'index.md')
    const siteConfig = await resolveConfig(root, 'build', 'production')
    const plugins = await createVitePressPlugin(
      siteConfig,
      false,
      {},
      {},
      undefined,
      pageCompiler,
    )
    const plugin = plugins.find(
      (plugin) => plugin.name === 'vitepress',
    ) as Plugin
    await (plugin.configResolved as any).call(
      {},
      {
        command: 'build',
        base: '/',
        publicDir: path.join(root, 'public'),
      },
    )
    return { root, file, siteConfig, plugin, plugins }
  }

  function transform(
    plugin: Plugin,
    source: string,
    id: string,
    options: {
      mode?: 'build' | 'dev'
      watched?: string[]
      hot?: { send: (...args: any[]) => void }
    } = {},
  ) {
    return (plugin.transform as any).call(
      {
        addWatchFile(file: string) {
          options.watched?.push(file)
        },
        environment: {
          mode: options.mode ?? 'build',
          name: 'client',
          hot: options.hot,
        },
      },
      source,
      id,
    )
  }

  test('uses the injected page compiler with HTML and page data', async () => {
    const compiler = vi.fn<PageCompiler>(async (page) => ({
      code: `export const __html = ${JSON.stringify(page.html)};export const __pageData = ${JSON.stringify(page.pageData)};`,
    }))
    const { plugin, file } = await setup(compiler)

    const result = await transform(plugin, '# Hello\n\nBody.', file)

    expect(compiler).toHaveBeenCalledTimes(1)
    const page = compiler.mock.calls[0][0]
    expect(page.html).toContain('<h1')
    expect(page.pageData.title).toBe('Hello')
    const virtualId = extractVirtualPageId(result)
    expect(virtualId).toMatch(/^virtual:vitepress-page:.*\.tsx$/)
    expect(await loadVirtualPage(plugin, virtualId)).toBe(
      (await compiler.mock.results[0].value).code,
    )
  })

  test('uses markdownToActview by default and hands TSX to Vite as a virtual module', async () => {
    const { plugin, file } = await setup()

    const result = await transform(plugin, '# Hello\n\nBody.', file)
    const virtualId = extractVirtualPageId(result)
    const source = await loadVirtualPage(plugin, virtualId)

    expect(source).toContain('export const __pageData')
    expect(source).toContain('export default function Page()')
    expect(source).toContain('<div>')
    expect(source).toContain('<h1')
    expect(source).not.toContain('dangerouslySetInnerHTML')
    expect(source).not.toContain('@mdit-vue/plugin-sfc')
  })

  test('refreshes the virtual page source when Markdown changes', async () => {
    const { plugin, file } = await setup()

    const first = extractVirtualPageId(await transform(plugin, '# First', file))
    const firstSource = await loadVirtualPage(plugin, first)

    const second = extractVirtualPageId(
      await transform(plugin, '# Second', file),
    )
    const secondSource = await loadVirtualPage(plugin, second)

    expect(second).toBe(first)
    expect(firstSource).toContain('First')
    expect(secondSource).toContain('Second')
    expect(secondSource).not.toBe(firstSource)
  })

  test('watches Markdown includes through the page core', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'vitepress-plugin-include-'))
    roots.push(root)
    const file = path.join(root, 'index.md')
    const included = path.join(root, 'part.md')
    const source = '<!-- @include: ./part.md -->'
    await writeFile(file, source)
    await writeFile(included, 'Included content.')

    const siteConfig = await resolveConfig(root, 'build', 'production')
    const plugins = await createVitePressPlugin(
      siteConfig,
      false,
      {},
      {},
      undefined,
      async () => ({ code: 'export default null' }),
    )
    const plugin = plugins.find(
      (plugin) => plugin.name === 'vitepress',
    ) as Plugin
    await (plugin.configResolved as any).call(
      {},
      { command: 'build', base: '/', publicDir: path.join(root, 'public') },
    )
    const watched: string[] = []

    await transform(plugin, source, file, { watched })

    expect(watched).toContain(included.replace(/\\/g, '/'))
  })

  test('collects dead links and fails in renderStart', async () => {
    const { plugin, file } = await setup(async () => ({
      code: 'export default null',
    }))
    const watched: string[] = []

    await transform(plugin, '[Missing](./missing.md)', file, { watched })

    expect(() => (plugin.renderStart as any).call({})).toThrow(
      /dead link\(s\) found/,
    )
  })

  test('sends page data to the client during dev', async () => {
    const { plugin, file } = await setup(async () => ({
      code: 'export default null',
    }))
    const send = vi.fn()

    await transform(plugin, '---\ntitle: Dev Title\n---\n# Heading', file, {
      mode: 'dev',
      hot: { send },
    })

    expect(send).toHaveBeenCalledWith({
      type: 'custom',
      event: 'vitepress:pageData',
      data: {
        path: '/index.md',
        pageData: expect.objectContaining({ title: 'Dev Title' }),
      },
    })
  })

  test('skips Vite prebundled dependency cache in the ActView transform', async () => {
    const { root, siteConfig, plugins } = await setup(async () => ({
      code: 'export default null',
    }))
    const actview = plugins.find(
      (plugin) => plugin.name === 'actview-transform',
    ) as Plugin
    await (actview.configResolved as any).call(
      {},
      {
        command: 'serve',
        mode: 'development',
      },
    )

    const cacheFile = path.join(
      siteConfig.cacheDir,
      'deps',
      'chunk-GCM36DVF.js',
    )
    const cached = await (actview.transform as any).call(
      {},
      'function Node(data) { this.data = data }',
      cacheFile,
    )
    expect(cached).toBeNull()

    // Project source must still be transformed; only the dependency cache is
    // excluded.
    const sourceFile = path.join(root, 'src', 'App.tsx')
    const transformed = await (actview.transform as any).call(
      {},
      'function App() { return <div /> }',
      sourceFile,
    )
    expect(transformed?.code).toContain('defineComponent')
  })
})

function extractVirtualPageId(code: string): string {
  const match = /from "(virtual:vitepress-page:[^"]+\.tsx)"/.exec(code)
  if (!match) throw new Error(`virtual page id not found in:\n${code}`)
  return match[1]
}

async function loadVirtualPage(plugin: Plugin, virtualId: string) {
  return (plugin.load as any).call({}, '\0' + virtualId)
}
