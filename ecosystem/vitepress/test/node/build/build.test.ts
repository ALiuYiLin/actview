import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { build } from 'node/build/build'

describe('node/build/build', () => {
  const roots: string[] = []
  const originalNodeEnv = process.env.NODE_ENV

  afterEach(async () => {
    process.env.NODE_ENV = originalNodeEnv
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  test('builds ActView pages through markdownToActview and renders them with SSR', async () => {
    // Keep the fixture under the package so the generated page can resolve the
    // workspace's ActView peer dependencies from package/node_modules.
    await mkdir(path.join(import.meta.dirname, '../../.temp'), {
      recursive: true,
    })
    const root = await mkdtemp(
      path.join(import.meta.dirname, '../../.temp/build-'),
    )
    roots.push(root)
    const configDir = path.join(root, '.vitepress')
    await mkdir(configDir, { recursive: true })
    await writeFile(
      path.join(root, 'index.md'),
      [
        '# Fixture Page',
        '',
        'Built from Markdown.',
        '',
        '::: tip',
        'Tip body.',
        ':::',
      ].join('\n'),
    )

    const appEntries = {
      client: path.join(configDir, 'fixture-client.js'),
      ssr: path.join(configDir, 'fixture-ssr.tsx'),
    }
    await writeFile(appEntries.client, 'export const clientReady = true\n')
    await writeFile(
      appEntries.ssr,
      [
        "import { createElement } from '@actview/jsx'",
        "import { renderToString } from 'actview'",
        "import Page from '../index.md'",
        'export async function render() {',
        '  return { content: renderToString(createElement(Page, null)) }',
        '}',
        '',
      ].join('\n'),
    )

    await build(root, {
      appEntries,
    })

    const html = await readFile(
      path.join(root, '.vitepress', 'dist', 'index.html'),
      'utf8',
    )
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
      'utf8',
    )
    expect(notFound).toContain('<div id="app"></div>')

    const hashmap = JSON.parse(
      await readFile(
        path.join(root, '.vitepress', 'dist', 'hashmap.json'),
        'utf8',
      ),
    )
    expect(hashmap['index.md']).toMatch(/^[\w-]+$/)

    const outputFiles = await collectFiles(
      path.join(root, '.vitepress', 'dist'),
    )
    const jsFiles = outputFiles.filter(
      (file) => file.endsWith('.js') && !file.endsWith('hashmap.json'),
    )
    expect(jsFiles.some((file) => file.endsWith('.lean.js'))).toBe(false)
    for (const file of jsFiles) {
      const code = await readFile(file, 'utf8')
      expect(code).not.toContain('createStaticVNode')
      expect(code).not.toContain('__VP_STATIC_')
    }
  })

  test('builds Markdown pages with script-imported components and raw ActView JSX', async () => {
    await mkdir(path.join(import.meta.dirname, '../../.temp'), {
      recursive: true,
    })
    const root = await mkdtemp(
      path.join(import.meta.dirname, '../../.temp/components-'),
    )
    roots.push(root)
    const configDir = path.join(root, '.vitepress')
    await mkdir(configDir, { recursive: true })

    await writeFile(
      path.join(root, 'Counter.tsx'),
      [
        "import { ref } from 'actview'",
        'export default function Counter(props: any) {',
        '  const count = ref(0)',
        '  return <button class="counter" onClick={() => count.value++}>{props.label}: {count.value}</button>',
        '}',
        '',
      ].join('\n'),
    )
    await writeFile(
      path.join(root, 'index.md'),
      [
        '<script setup>',
        "import { ref } from 'actview'",
        "import Counter from './Counter'",
        "const label = ref('clicks')",
        '</script>',
        '',
        '# Component page',
        '',
        '<Counter label={label.value} />',
        '',
        ':::actview',
        '<p class="raw">{"raw-" + (1 + 1)}</p>',
        ':::',
        '',
        '<Unknown />',
      ].join('\n'),
    )

    const appEntries = {
      client: path.join(configDir, 'fixture-client.js'),
      ssr: path.join(configDir, 'fixture-ssr.tsx'),
    }
    await writeFile(appEntries.client, 'export const clientReady = true\n')
    await writeFile(
      appEntries.ssr,
      [
        "import { createElement } from '@actview/jsx'",
        "import { renderToString } from 'actview'",
        "import Page from '../index.md'",
        'export async function render() {',
        '  return { content: renderToString(createElement(Page, null)) }',
        '}',
        '',
      ].join('\n'),
    )

    await build(root, { appEntries })

    const html = await readFile(
      path.join(root, '.vitepress', 'dist', 'index.html'),
      'utf8',
    )
    expect(html).toContain('Component page')
    expect(html).toContain(
      '<button class="counter">clicks<!-- -->: <!-- -->0</button>',
    )
    expect(html).toContain('<p class="raw">raw-2</p>')
    // Unknown components are downgraded to escaped text instead of producing
    // an unresolved JSX identifier that breaks the build.
    expect(html).toContain('&lt;Unknown /&gt;')
    expect(html).not.toContain('<Unknown')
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
