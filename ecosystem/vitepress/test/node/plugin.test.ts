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
    await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })))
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
      pageCompiler
    )
    const plugin = plugins.find((plugin) => plugin.name === 'vitepress') as Plugin
    await (plugin.configResolved as any).call(
      {},
      {
        command: 'build',
        base: '/',
        publicDir: path.join(root, 'public')
      }
    )
    return { root, file, siteConfig, plugin }
  }

  function transform(
    plugin: Plugin,
    source: string,
    id: string,
    options: {
      mode?: 'build' | 'dev'
      watched?: string[]
      hot?: { send: (...args: any[]) => void }
    } = {}
  ) {
    return (plugin.transform as any).call(
      {
        addWatchFile(file: string) {
          options.watched?.push(file)
        },
        environment: {
          mode: options.mode ?? 'build',
          name: 'client',
          hot: options.hot
        }
      },
      source,
      id
    )
  }

  test('uses the injected page compiler with HTML and page data', async () => {
    const compiler = vi.fn<PageCompiler>(async (page) => ({
      code: `export const __html = ${JSON.stringify(page.html)};export const __pageData = ${JSON.stringify(page.pageData)};`
    }))
    const { plugin, file } = await setup(compiler)

    const result = await transform(plugin, '# Hello\n\nBody.', file)

    expect(compiler).toHaveBeenCalledTimes(1)
    const page = compiler.mock.calls[0][0]
    expect(page.html).toContain('<h1')
    expect(page.pageData.title).toBe('Hello')
    expect(result).toContain('export const __html')
    expect(result).toContain('<h1')
  })

  test('fails clearly when no page compiler is configured', async () => {
    const { plugin, file } = await setup()

    await expect(transform(plugin, '# Hello', file)).rejects.toThrow(
      /no page compiler is configured/
    )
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
      async () => ({ code: 'export default null' })
    )
    const plugin = plugins.find((plugin) => plugin.name === 'vitepress') as Plugin
    await (plugin.configResolved as any).call(
      {},
      { command: 'build', base: '/', publicDir: path.join(root, 'public') }
    )
    const watched: string[] = []

    await transform(plugin, source, file, { watched })

    expect(watched).toContain(included.replace(/\\/g, '/'))
  })

  test('collects dead links and fails in renderStart', async () => {
    const { plugin, file } = await setup(async () => ({
      code: 'export default null'
    }))
    const watched: string[] = []

    await transform(plugin, '[Missing](./missing.md)', file, { watched })

    expect(() => (plugin.renderStart as any).call({})).toThrow(
      /dead link\(s\) found/
    )
  })

  test('sends page data to the client during dev', async () => {
    const { plugin, file } = await setup(async () => ({
      code: 'export default null'
    }))
    const send = vi.fn()

    await transform(plugin, '---\ntitle: Dev Title\n---\n# Heading', file, {
      mode: 'dev',
      hot: { send }
    })

    expect(send).toHaveBeenCalledWith({
      type: 'custom',
      event: 'vitepress:pageData',
      data: {
        path: '/index.md',
        pageData: expect.objectContaining({ title: 'Dev Title' })
      }
    })
  })
})
