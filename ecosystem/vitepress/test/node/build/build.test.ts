import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { build } from 'node/build/build'
import type { PageCompiler } from 'node/pageCompiler'

describe('node/build/build', () => {
  const roots: string[] = []
  const originalNodeEnv = process.env.NODE_ENV

  afterEach(async () => {
    process.env.NODE_ENV = originalNodeEnv
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true }))
    )
  })

  test('builds and renders pages with an injected page compiler and app entries', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'vitepress-build-'))
    roots.push(root)
    const configDir = path.join(root, '.vitepress')
    await mkdir(configDir, { recursive: true })
    await writeFile(
      path.join(root, 'index.md'),
      ['# Fixture Page', '', 'Built from Markdown.', '', '::: tip', 'Tip body.', ':::'].join('\n')
    )

    const appEntries = {
      client: path.join(configDir, 'fixture-client.js'),
      ssr: path.join(configDir, 'fixture-ssr.js')
    }
    await writeFile(appEntries.client, 'export const clientReady = true\n')
    await writeFile(
      appEntries.ssr,
      [
        "import * as page from '../index.md'",
        'export async function render() {',
        '  return { content: page.__html, telemetry: "fixture" }',
        '}',
        ''
      ].join('\n')
    )

    const compiler = vi.fn<PageCompiler>(async (page) => ({
      code: [
        `export const __pageData = JSON.parse(${JSON.stringify(JSON.stringify(page.pageData))})`,
        `export const __html = ${JSON.stringify(page.html)}`,
        'export default { fixture: true }',
        ''
      ].join('\n')
    }))

    await build(root, {
      pageCompiler: compiler,
      appEntries
    })

    expect(compiler).toHaveBeenCalled()
    const html = await readFile(path.join(root, '.vitepress', 'dist', 'index.html'), 'utf8')
    expect(html).toContain('<h1 id="fixture-page"')
    expect(html).toContain('Fixture Page')
    expect(html).toContain('Built from Markdown.')
    expect(html).toContain('tip custom-block')
    expect(html).not.toContain('.lean.js')
    expect(html).not.toContain('__VP_STATIC_')
    expect(html).toContain('window.__VP_HASH_MAP__')
    expect(html).toContain('window.__VP_SITE_DATA__')

    const notFound = await readFile(
      path.join(root, '.vitepress', 'dist', '404.html'),
      'utf8'
    )
    expect(notFound).toContain('<div id="app"></div>')

    const hashmap = JSON.parse(
      await readFile(path.join(root, '.vitepress', 'dist', 'hashmap.json'), 'utf8')
    )
    expect(hashmap['index.md']).toMatch(/^[\w-]+$/)

    const outputFiles = await collectFiles(path.join(root, '.vitepress', 'dist'))
    const jsFiles = outputFiles.filter(
      (file) => file.endsWith('.js') && !file.endsWith('hashmap.json')
    )
    expect(jsFiles.some((file) => file.endsWith('.lean.js'))).toBe(false)
    for (const file of jsFiles) {
      const code = await readFile(file, 'utf8')
      expect(code).not.toContain('createStaticVNode')
      expect(code).not.toContain('__VP_STATIC_')
    }
  })
})

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const target = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await collectFiles(target)))
    else files.push(target)
  }
  return files
}
