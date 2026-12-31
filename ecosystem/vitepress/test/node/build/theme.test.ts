import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import { afterEach, describe, expect, test } from 'vitest'

const execFileAsync = promisify(execFile)
const packageRoot = path.join(import.meta.dirname, '../../..')

describe('node/build default theme', () => {
  const tempRoot = path.join(import.meta.dirname, '../../.temp')
  const roots: string[] = []
  const originalNodeEnv = process.env.NODE_ENV

  afterEach(async () => {
    process.env.NODE_ENV = originalNodeEnv
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true }))
    )
  })

  test('builds the ActView default theme and emits scoped CSS', async () => {
    await mkdir(tempRoot, { recursive: true })
    const root = await mkdtemp(path.join(tempRoot, 'theme-'))
    roots.push(root)
    await writeFile(
      path.join(root, 'index.md'),
      [
        '---',
        'title: Theme Page',
        '---',
        '',
        '# Theme Heading',
        '',
        'Theme body text.',
        '',
        '::: tip',
        'Theme tip.',
        ':::',
        ''
      ].join('\n')
    )
    await mkdir(path.join(root, 'guide'), { recursive: true })
    await writeFile(
      path.join(root, 'guide', 'one.md'),
      ['# Guide One', '', 'First guide page.'].join('\n')
    )
    await writeFile(
      path.join(root, 'guide', 'two.md'),
      ['# Guide Two', '', 'Second guide page.'].join('\n')
    )

    await execFileAsync(
      process.execPath,
      [
        '--import',
        'tsx',
        path.join(import.meta.dirname, '../../helpers/build-site.ts'),
        root
      ],
      {
        cwd: packageRoot,
        env: { ...process.env, NODE_ENV: 'production' }
      }
    )

    const html = await readFile(
      path.join(root, '.vitepress', 'dist', 'index.html'),
      'utf8'
    )
    expect(html).toContain('class="VPContent')
    expect(html).toContain('VPDoc')
    expect(html).toContain('Theme Heading')
    expect(html).toContain('Theme body text.')
    expect(html).toContain('Theme tip.')

    // Multiple pages are generated concurrently by the build. The ActView
    // client keeps router/data in module-level singletons, so SSR rendering
    // must be serialized to keep each page's route state isolated.
    for (const [page, title, body] of [
      ['one', 'Guide One', 'First guide page.'],
      ['two', 'Guide Two', 'Second guide page.']
    ]) {
      const guideHtml = await readFile(
        path.join(root, '.vitepress', 'dist', 'guide', `${page}.html`),
        'utf8'
      )
      expect(guideHtml).toContain(title)
      expect(guideHtml).toContain(body)
      expect(guideHtml).not.toContain('class="NotFound"')
      expect(guideHtml).toContain('VPDoc')
    }

    const files = await collectFiles(path.join(root, '.vitepress', 'dist'))
    const css = (
      await Promise.all(
        files.filter((file) => file.endsWith('.css')).map((file) => readFile(file, 'utf8'))
      )
    ).join('\n')
    expect(css).toContain('[data-v-')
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
