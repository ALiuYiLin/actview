import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { scaffold, ScaffoldThemeType } from 'node/init/init'

describe('node/init', () => {
  const roots: string[] = []

  afterEach(async () => {
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  async function root() {
    const dir = await mkdtemp(path.join(tmpdir(), 'vitepress-init-'))
    roots.push(dir)
    await writeFile(path.join(dir, 'package.json'), '{"type":"module"}')
    return dir
  }

  test('scaffolds the default theme with ActView config imports', async () => {
    const dir = await root()

    scaffold({
      root: dir,
      theme: ScaffoldThemeType.Default,
      useTs: true,
      injectNpmScripts: false,
    })

    expect(
      (await stat(path.join(dir, '.vitepress', 'config.ts'))).isFile(),
    ).toBe(true)
    await expect(
      stat(path.join(dir, '.vitepress', 'theme', 'Layout.tsx')),
    ).rejects.toThrow()

    const config = await readFile(
      path.join(dir, '.vitepress', 'config.ts'),
      'utf8',
    )
    expect(config).toContain("from 'vitepress-actview'")
    expect(config).not.toContain("from 'vitepress'")
  })

  test('scaffolds a custom ActView TSX theme instead of Vue files', async () => {
    const dir = await root()

    scaffold({
      root: dir,
      theme: ScaffoldThemeType.Custom,
      useTs: true,
      injectNpmScripts: false,
    })

    const layout = await readFile(
      path.join(dir, '.vitepress', 'theme', 'Layout.tsx'),
      'utf8',
    )
    expect(layout).toContain("from 'actview'")
    expect(layout).toContain("from 'vitepress-actview'")
    expect(layout).toContain('defineComponent')
    expect(layout).not.toContain('<template>')
    expect(layout).not.toContain('script setup')

    const theme = await readFile(
      path.join(dir, '.vitepress', 'theme', 'index.ts'),
      'utf8',
    )
    expect(theme).toContain("import Layout from './Layout'")
    expect(theme).toContain("from 'vitepress-actview'")
    expect(theme).toContain('satisfies Theme')
  })

  test('scaffolds JSX when TypeScript is disabled', async () => {
    const dir = await root()

    scaffold({
      root: dir,
      theme: ScaffoldThemeType.Custom,
      useTs: false,
      injectNpmScripts: false,
    })

    expect(
      (
        await stat(path.join(dir, '.vitepress', 'theme', 'Layout.jsx'))
      ).isFile(),
    ).toBe(true)
    const theme = await readFile(
      path.join(dir, '.vitepress', 'theme', 'index.js'),
      'utf8',
    )
    expect(theme).not.toContain('satisfies Theme')
    expect(theme).not.toContain('.vue')
  })
})
