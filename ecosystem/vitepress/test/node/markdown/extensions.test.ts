import {
  createMarkdownRenderer,
  disposeMdItInstance,
} from 'node/markdown/markdown'

describe('node/markdown extensions', () => {
  afterEach(() => {
    disposeMdItInstance()
  })

  async function createRenderer(
    options: Parameters<typeof createMarkdownRenderer>[1] = {},
  ) {
    disposeMdItInstance()
    return createMarkdownRenderer(process.cwd(), { cache: false, ...options })
  }

  test('renders GitHub-style task lists', async () => {
    const md = await createRenderer()
    const html = await md.renderAsync('- [ ] todo\n- [x] done', {})

    expect(html).toContain('class="task-list-container"')
    expect(html).toContain('class="task-list-item"')
    expect(html).toContain('class="task-list-item-checkbox"')
    expect(html).toContain('disabled="disabled"')
    expect(html).toContain('checked="checked"')
    expect(html).toContain('todo')
    expect(html).toContain('done')
  })

  test('renders footnotes, inline footnotes and their definitions', async () => {
    const md = await createRenderer()
    const html = await md.renderAsync(
      'Foot[^1] and inline^[inline note].\n\n[^1]: footnote **body**',
      {},
    )

    expect(html).toContain('class="footnote-ref"')
    expect(html).toContain('href="#footnote1"')
    expect(html).toContain('inline note')
    expect(html).toContain('class="footnotes"')
    expect(html).toContain('id="footnote1"')
    expect(html).toContain('footnote <strong>body</strong>')
    expect(html).toContain('class="footnote-backref"')
  })

  test('registers custom containers and uses them for GitHub alerts', async () => {
    const md = await createRenderer({
      container: { customContainers: { success: 'SUCCESS' } },
    })
    const html = await md.renderAsync(
      [
        '::: success',
        'container body',
        ':::',
        '',
        '> [!SUCCESS] Custom Alert',
        '> alert body',
      ].join('\n'),
      {},
    )

    expect(html).toContain('<div class="success custom-block">')
    expect(html).toContain(
      '<p class="custom-block-title custom-block-title-default">SUCCESS</p>',
    )
    expect(html).toContain('<div class="success custom-block github-alert">')
    expect(html).toContain('<p class="custom-block-title">Custom Alert</p>')
  })

  test('renders title-less containers and keeps details summary', async () => {
    const md = await createRenderer()
    const html = await md.renderAsync(
      [
        '::: tip {no-title}',
        'tip body',
        ':::',
        '',
        '::: details Click me {no-title}',
        'details body',
        ':::',
      ].join('\n'),
      {},
    )

    expect(html).toContain('<div class="tip custom-block">')
    expect(html).not.toContain(
      '<div class="tip custom-block"><p class="custom-block-title',
    )
    expect(html).not.toContain('no-title')
    expect(html).toContain(
      '<details class="details custom-block"><summary>Click me</summary>',
    )
  })

  test('rejects invalid or reserved custom container names', async () => {
    await expect(
      createRenderer({
        container: { customContainers: { Success: 'SUCCESS' } },
      }),
    ).rejects.toThrow(/Invalid custom container name/)
    await expect(
      createRenderer({
        container: { customContainers: { actview: 'ACTVIEW' } },
      }),
    ).rejects.toThrow(/Invalid custom container name/)
  })

  test('can disable task lists and footnotes', async () => {
    const md = await createRenderer({ tasklist: false, footnote: false })
    const html = await md.renderAsync(
      '- [ ] todo\n\nFoot[^1]\n\n[^1]: not a footnote',
      {},
    )

    expect(html).not.toContain('task-list-item')
    expect(html).not.toContain('footnote-ref')
  })
})
