import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { resolveConfig } from 'node/config'
import { renderPage } from 'node/build/render'

describe('node/build/render', () => {
  const roots: string[] = []

  afterEach(async () => {
    await Promise.all(
      roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
    )
  })

  async function setup() {
    const root = await mkdtemp(path.join(tmpdir(), 'vitepress-render-'))
    roots.push(root)
    const config = await resolveConfig(root, 'build', 'production')
    await mkdir(config.tempDir, { recursive: true })
    return { root, config }
  }

  test('writes SSR content, teleports and transform hooks without lean scripts', async () => {
    const { config } = await setup()
    await writeFile(
      path.join(config.tempDir, 'index.md.js'),
      `export const __pageData = ${JSON.stringify({
        relativePath: 'index.md',
        filePath: 'index.md',
        title: 'Rendered Page',
        description: 'Rendered description',
        headers: [],
        frontmatter: {},
      })}`,
    )
    config.transformHead = async (ctx) => [
      [
        'meta',
        {
          name: 'x-rendered',
          content: ctx.content.includes('SSR') ? 'yes' : 'no',
        },
      ],
    ]
    config.transformHtml = (html) =>
      html.replace('</body>', '<!-- transformed --></body>')

    await renderPage(
      async () => ({
        content: '<main id="content">SSR content</main>',
        teleports: { body: '<div id="teleported">portal</div>' },
      }),
      config,
      'index.md',
      null,
      null,
      null,
      [],
      {},
      { html: '<script>window.__META__ = true</script>', inHead: false },
      [],
      new Set(),
    )

    const html = await readFile(path.join(config.outDir, 'index.html'), 'utf8')
    expect(html).toContain('<title>Rendered Page | VitePress</title>')
    expect(html).toContain('<div id="teleported">portal</div>')
    expect(html).toContain(
      '<div id="app"><main id="content">SSR content</main></div>',
    )
    expect(html).toContain('window.__META__ = true')
    expect(html).toContain('name="x-rendered" content="yes"')
    expect(html).toContain('<!-- transformed -->')
    expect(html).not.toContain('.lean.js')
    expect(html).not.toContain('__VP_STATIC_')
  })

  test('leaves #app empty for the implicit 404 page', async () => {
    const { config } = await setup()
    const usedIcons = new Set<string>()

    await renderPage(
      async () => ({
        content: '<div id="should-not-render">404</div>',
        vpSocialIcons: new Set(['github']),
      }),
      config,
      '404.md',
      null,
      null,
      null,
      [],
      {},
      { html: '', inHead: false },
      [],
      usedIcons,
    )

    const html = await readFile(path.join(config.outDir, '404.html'), 'utf8')
    expect(html).toContain('<title>404 | VitePress</title>')
    expect(html).toContain('<div id="app"></div>')
    expect(html).not.toContain('should-not-render')
    expect(usedIcons.has('github')).toBe(true)
  })
})
