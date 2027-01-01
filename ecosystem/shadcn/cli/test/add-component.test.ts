import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCli } from '../src/index.ts'

const tempDirs: string[] = []

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(async () => {
  vi.restoreAllMocks()
  await Promise.all(
    tempDirs.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })),
  )
})

async function tempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'shadcn-actview-'))
  tempDirs.push(dir)
  return dir
}

describe('shadcn-actview', () => {
  it('adds a self-contained button component with theme CSS and tokens', async () => {
    const cwd = await tempDir()
    const exitCode = await createCli().run(
      ['add', 'button'],
      { cwd },
    )

    expect(exitCode).toBe(0)
    const tsx = await fs.readFile(path.join(cwd, 'components', 'button.tsx'), 'utf8')
    const css = await fs.readFile(path.join(cwd, 'components', 'button.css'), 'utf8')
    const tokens = await fs.readFile(path.join(cwd, 'components', 'theme.css'), 'utf8')

    expect(tsx.startsWith("import './button.css'")).toBe(true)
    expect(tsx).toContain('export function Button')
    expect(tsx).toContain('data-slot="button"')
    expect(css).toContain("@import './theme.css';")
    expect(css).toContain('.sd-button')
    expect(css).toContain('@layer sd.components')
    expect(css).toContain(
      'border-radius: min(2rem, var(--sd-radius, 0.625rem) * 3.2)',
    )
    expect(tokens).toContain('--sd-primary')
  })

  it('composes style and token axes independently', async () => {
    const cwd = await tempDir()
    const exitCode = await createCli().run(
      [
        'add',
        'button',
        '--style',
        'sera',
        '--base-color',
        'slate',
        '--theme',
        'violet',
        '--chart-color',
        'blue',
        '--font',
        'roboto',
        '--heading',
        'serif',
        '--radius',
        'lg',
      ],
      { cwd },
    )

    expect(exitCode).toBe(0)
    const css = await fs.readFile(path.join(cwd, 'components', 'button.css'), 'utf8')
    const tokens = await fs.readFile(path.join(cwd, 'components', 'theme.css'), 'utf8')
    expect(css).toContain('text-transform: uppercase')
    expect(css).toContain('letter-spacing: 0.08em')
    expect(tokens).toContain('style: sera')
    expect(tokens).toContain('--sd-muted-foreground: #64748b;')
    expect(tokens).toContain('--sd-primary: #6d28d9;')
    expect(tokens).toContain('--sd-chart-1: #2563eb;')
    expect(tokens).toContain('--sd-font-sans: "Roboto"')
    expect(tokens).toContain('--sd-font-heading: "Iowan Old Style"')
    expect(tokens).toContain('--sd-radius: 0.875rem;')
  })

  it('supports multiple components, preserves theme.css and handles force', async () => {
    const cwd = await tempDir()
    const cli = createCli()

    expect(await cli.run(['add', 'button', '--style', 'lyra'], { cwd })).toBe(0)
    expect(await cli.run(['add', 'dialog', '--style', 'lyra'], { cwd })).toBe(0)

    const buttonCss = await fs.readFile(
      path.join(cwd, 'components', 'button.css'),
      'utf8',
    )
    const dialogTsx = await fs.readFile(
      path.join(cwd, 'components', 'dialog', 'DialogContent.tsx'),
      'utf8',
    )
    const dialogCss = await fs.readFile(
      path.join(cwd, 'components', 'dialog', 'dialog.css'),
      'utf8',
    )
    const tokensPath = path.join(cwd, 'components', 'theme.css')
    const originalTokens = await fs.readFile(tokensPath, 'utf8')
    await fs.writeFile(tokensPath, '/* project tokens */', 'utf8')

    expect(buttonCss).toContain(
      'border-radius: calc(var(--sd-radius, 0.625rem) * 0.06)',
    )
    expect(dialogTsx.startsWith("import './dialog.css'")).toBe(true)
    expect(dialogTsx).toContain('export function DialogContent')
    expect(dialogCss).toContain('justify-content: flex-end')

    expect(await cli.run(['add', 'button', '--style', 'lyra'], { cwd })).toBe(1)
    expect(await fs.readFile(tokensPath, 'utf8')).toBe('/* project tokens */')

    expect(
      await cli.run(['add', 'button', '--style', 'lyra', '--force'], { cwd }),
    ).toBe(0)
    expect(await fs.readFile(tokensPath, 'utf8')).toBe(originalTokens)
  })

  it('initializes a theme and lists the catalog', async () => {
    const cwd = await tempDir()
    const cli = createCli()

    expect(
      await cli.run(
        ['init', '--style', 'luma', '--theme', 'violet', '--radius', 'lg'],
        { cwd },
      ),
    ).toBe(0)
    expect(
      await fs.readFile(path.join(cwd, 'components', 'theme.css'), 'utf8'),
    ).toContain('--sd-primary')

    const tokens = await fs.readFile(
      path.join(cwd, 'components', 'theme.css'),
      'utf8',
    )
    expect(tokens).toContain('--sd-primary: #6d28d9;')
    expect(tokens).toContain('--sd-radius: 0.875rem;')
    expect(await cli.run(['list'], { cwd })).toBe(0)
    expect(await cli.run(['add', 'button', '--style', 'missing'], { cwd })).toBe(1)
    expect(await cli.run(['add', 'button', '--theme', 'missing'], { cwd })).toBe(1)
  })

  it('lists all first-batch components and copies complex component families', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.mocked(console.log)

    expect(await cli.run(['list'], { cwd })).toBe(0)
    const output = log.mock.calls
      .map((call) => call.map((part) => String(part)).join(' '))
      .join('\n')
    const expected = [
      'accordion',
      'alert',
      'alert-dialog',
      'aspect-ratio',
      'avatar',
      'badge',
      'breadcrumb',
      'button',
      'card',
      'checkbox',
      'collapsible',
      'combobox',
      'command',
      'context-menu',
      'dialog',
      'dropdown-menu',
      'hover-card',
      'input',
      'label',
      'menubar',
      'pin-input',
      'popover',
      'progress',
      'radio-group',
      'scroll-area',
      'select',
      'separator',
      'sheet',
      'skeleton',
      'slider',
      'switch',
      'table',
      'tabs',
      'textarea',
      'toggle',
      'toggle-group',
      'tooltip',
    ]

    for (const name of expected) {
      expect(output).toContain(name)
    }
    expect(output).toContain('组件：')

    for (const name of ['toggle-group', 'aspect-ratio']) {
      expect(await cli.run(['add', name, '--style', 'sera'], { cwd })).toBe(0)
      const tsx = await fs.readFile(
        path.join(cwd, 'components', `${name}.tsx`),
        'utf8',
      )
      const css = await fs.readFile(
        path.join(cwd, 'components', `${name}.css`),
        'utf8',
      )
      expect(tsx.startsWith(`import './${name}.css'`)).toBe(true)
      expect(css).toContain('@layer sd.components')
      expect(css).toContain(`.sd-${name}`)
    }

    expect(await cli.run(['add', 'accordion', '--style', 'sera'], { cwd })).toBe(0)
    const accordionDir = path.join(cwd, 'components', 'accordion')
    const accordionFiles = (await fs.readdir(accordionDir)).sort()
    expect(accordionFiles).toEqual(
      [
        'Accordion.tsx',
        'AccordionContent.tsx',
        'AccordionHeader.tsx',
        'AccordionItem.tsx',
        'AccordionTrigger.tsx',
        'accordion.css',
        'index.ts',
      ].sort(),
    )
    for (const file of [
      'Accordion.tsx',
      'AccordionContent.tsx',
      'AccordionHeader.tsx',
      'AccordionItem.tsx',
      'AccordionTrigger.tsx',
    ]) {
      const tsx = await fs.readFile(path.join(accordionDir, file), 'utf8')
      expect(tsx.startsWith("import './accordion.css'")).toBe(true)
      expect(tsx).toContain(`export function ${file.replace('.tsx', '')}`)
    }
    const accordionIndex = await fs.readFile(
      path.join(accordionDir, 'index.ts'),
      'utf8',
    )
    for (const name of [
      'Accordion',
      'AccordionContent',
      'AccordionHeader',
      'AccordionItem',
      'AccordionTrigger',
    ]) {
      expect(accordionIndex).toContain(`export { ${name} } from './${name}'`)
    }
    const accordionCss = await fs.readFile(
      path.join(accordionDir, 'accordion.css'),
      'utf8',
    )
    expect(accordionCss.startsWith("@import '../theme.css';")).toBe(true)
    expect(accordionCss).toContain('@layer sd.components')
    expect(accordionCss).toContain('.sd-accordion')
  })

  it('copies multi-file component families as directories with every source file', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const directoryComponents = [
      'accordion',
      'alert-dialog',
      'avatar',
      'checkbox',
      'collapsible',
      'combobox',
      'command',
      'context-menu',
      'dialog',
      'dropdown-menu',
      'hover-card',
      'label',
      'menubar',
      'pin-input',
      'popover',
      'progress',
      'radio-group',
      'scroll-area',
      'select',
      'separator',
      'sheet',
      'slider',
      'switch',
      'tabs',
      'tooltip',
    ]

    for (const name of directoryComponents) {
      expect(await cli.run(['add', name, '--style', 'sera'], { cwd })).toBe(0)
      const sourceDir = new URL(
        `../../components/src/${name}`,
        import.meta.url,
      )
      const sourceFiles = (await fs.readdir(sourceDir)).filter(
        (file) => file.endsWith('.ts') || file.endsWith('.tsx'),
      )
      const outputDir = path.join(cwd, 'components', name)
      const outputFiles = await fs.readdir(outputDir)
      expect(outputFiles.sort()).toEqual(
        [...sourceFiles, `${name}.css`].sort(),
      )

      for (const file of sourceFiles.filter((file) => file.endsWith('.tsx'))) {
        const contents = await fs.readFile(path.join(outputDir, file), 'utf8')
        expect(contents.startsWith(`import './${name}.css'`)).toBe(true)
      }

      const css = await fs.readFile(
        path.join(outputDir, `${name}.css`),
        'utf8',
      )
      expect(css.startsWith("@import '../theme.css';")).toBe(true)
      expect(css).toContain('@layer sd.components')
      await expect(
        fs.access(path.join(cwd, 'components', `${name}.tsx`)),
      ).rejects.toThrow()
    }
  })

  it('lists and copies all eight theme styles', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.mocked(console.log)

    expect(await cli.run(['list'], { cwd })).toBe(0)
    const output = log.mock.calls
      .map((call) => call.map((part) => String(part)).join(' '))
      .join('\n')

    for (const style of [
      'vega',
      'nova',
      'maia',
      'lyra',
      'mira',
      'luma',
      'sera',
      'rhea',
    ]) {
      expect(output).toContain(style)
      expect(await cli.run(['add', 'button', '--style', style, '--force'], { cwd })).toBe(0)
      expect(
        await fs.readFile(path.join(cwd, 'components', 'button.css'), 'utf8'),
      ).toContain('.sd-button')
    }
  })

  it('supports the expanded shadcn-style token options', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.mocked(console.log)

    expect(await cli.run(['list'], { cwd })).toBe(0)
    const output = log.mock.calls
      .map((call) => call.map((part) => String(part)).join(' '))
      .join('\n')
    for (const token of [
      'mauve',
      'neutral',
      'pink',
      'rose',
      'jetbrains-mono',
      'playfair-display',
    ]) {
      expect(output).toContain(token)
    }

    expect(
      await cli.run(
        [
          'add',
          'button',
          '--style',
          'maia',
          '--base-color',
          'mauve',
          '--theme',
          'pink',
          '--chart-color',
          'rose',
          '--font',
          'jetbrains-mono',
          '--heading',
          'playfair-display',
          '--radius',
          'lg',
        ],
        { cwd },
      ),
    ).toBe(0)
    const tokens = await fs.readFile(
      path.join(cwd, 'components', 'theme.css'),
      'utf8',
    )
    expect(tokens).toContain('style: maia')
    expect(tokens).toContain('baseColor: mauve')
    expect(tokens).toContain('--sd-primary: oklch(0.525 0.223 3.958);')
    expect(tokens).toContain('--sd-chart-1: oklch(0.81 0.117 11.638);')
    expect(tokens).toContain("--sd-font-sans: 'JetBrains Mono Variable', monospace;")
    expect(tokens).toContain("--sd-font-heading: 'Playfair Display Variable', serif;")
    expect(tokens).toContain('--sd-radius: 0.875rem;')
  })
})
