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
    expect(css).toContain('border-radius: var(--sd-radius, 0.625rem)')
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
    expect(css).toContain('border: 1.5px solid transparent')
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
      path.join(cwd, 'components', 'dialog.tsx'),
      'utf8',
    )
    const dialogCss = await fs.readFile(
      path.join(cwd, 'components', 'dialog.css'),
      'utf8',
    )
    const tokensPath = path.join(cwd, 'components', 'theme.css')
    const originalTokens = await fs.readFile(tokensPath, 'utf8')
    await fs.writeFile(tokensPath, '/* project tokens */', 'utf8')

    expect(buttonCss).toContain('border-radius: 999px')
    expect(dialogTsx.startsWith("import './dialog.css'")).toBe(true)
    expect(dialogTsx).toContain('export function DialogContent')
    expect(dialogCss).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))')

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
})
