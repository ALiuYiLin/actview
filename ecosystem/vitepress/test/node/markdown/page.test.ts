import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { resolveConfig } from 'node/config'
import { createMarkdownPageRenderFn } from 'node/markdown/page'

describe('node/markdown/page', () => {
  let root: string | undefined

  afterEach(async () => {
    if (root) {
      await rm(root, { recursive: true, force: true })
      root = undefined
    }
  })

  test('records source line numbers for dead links', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'vitepress-dead-link-'))

    const file = path.join(root, 'index.md')
    const src = '# Home\n\nIntro\n\n[Missing](./missing.md)\n'
    await writeFile(file, src)

    const siteConfig = await resolveConfig(root, 'build', 'production')
    const render = await createMarkdownPageRenderFn(
      siteConfig.srcDir,
      { cache: false, headers: true },
      '/',
      false,
      false,
      siteConfig,
    )

    const result = await render(src, file, 'public')

    expect(result.deadLinks).toContainEqual({
      url: './missing',
      file,
      line: 5,
    })
  })

  test('records source line numbers after frontmatter', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'vitepress-dead-link-'))

    const file = path.join(root, 'index.md')
    const src =
      '---\ntitle: Home\n---\n# Home\n\nIntro\n\n[Missing](./missing.md)\n'
    await writeFile(file, src)

    const siteConfig = await resolveConfig(root, 'build', 'production')
    const render = await createMarkdownPageRenderFn(
      siteConfig.srcDir,
      { cache: false },
      '/',
      false,
      false,
      siteConfig,
    )

    const result = await render(src, file, 'public')

    expect(result.deadLinks).toContainEqual({
      url: './missing',
      file,
      line: 8,
    })
  })

  test('returns HTML, page data, includes and raw markdown env', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'vitepress-page-'))

    const file = path.join(root, 'index.md')
    const included = path.join(root, 'part.md')
    const src = [
      '---',
      'title: Included Page',
      'description: Page description',
      '---',
      '# Main heading',
      '',
      '<!-- @include: ./part.md -->',
    ].join('\n')
    await writeFile(file, src)
    await writeFile(included, '## Included heading\n\nIncluded body.\n')

    const siteConfig = await resolveConfig(root, 'build', 'production')
    const render = await createMarkdownPageRenderFn(
      siteConfig.srcDir,
      { cache: false, headers: true },
      '/',
      false,
      false,
      siteConfig,
    )

    const result = await render(src, file, 'public')

    expect(result.html).toContain('<h1 id="main-heading"')
    expect(result.html).toContain('Included heading')
    expect(result.html).toContain('<p>Included body.</p>')
    expect(result.pageData.title).toBe('Included Page')
    expect(result.pageData.description).toBe('Page description')
    expect(result.pageData.headers).toContainEqual(
      expect.objectContaining({ title: 'Included heading', level: 2 }),
    )
    expect(result.includes).toContain(included.replace(/\\/g, '/'))
    expect(result.env.sfcBlocks).toEqual(
      expect.objectContaining({
        scripts: [],
        scriptSetup: null,
        styles: [],
      }),
    )
    expect(result.env.sfcBlocks?.template?.contentStripped).toContain(
      '<h1 id="main-heading"',
    )
    expect(result).not.toHaveProperty('vueSrc')
  })

  test('resolves dynamic params and applies transformPageData once when cached', async () => {
    root = await mkdtemp(path.join(tmpdir(), 'vitepress-page-cache-'))

    const file = path.join(root, 'dynamic.md')
    const src = [
      '__VP_PARAMS_START{"id":"abc"}__VP_PARAMS_END__',
      '# Dynamic page',
      '',
      'Cached body.',
    ].join('\n')
    await writeFile(file, src)

    const siteConfig = await resolveConfig(root, 'build', 'production')
    let transformed = 0
    siteConfig.transformPageData = async (pageData) => {
      transformed++
      return { title: `${pageData.title} transformed` }
    }
    const render = await createMarkdownPageRenderFn(
      siteConfig.srcDir,
      { cache: true },
      '/',
      false,
      false,
      siteConfig,
    )

    const first = await render(src, file, 'public')
    const second = await render(src, file, 'public')

    expect(first.pageData.params).toEqual({ id: 'abc' })
    expect(first.pageData.title).toBe('Dynamic page transformed')
    expect(first.html).not.toContain('__VP_PARAMS_START')
    expect(second).toBe(first)
    expect(transformed).toBe(1)
  })
})
