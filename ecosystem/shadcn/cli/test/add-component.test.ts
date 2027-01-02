import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCli } from '../src/index.ts'

const tempDirs: string[] = []

const DIRECTORY_COMPONENTS = [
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
] as const

const SINGLE_FILE_COMPONENTS = {
  alert: 'Alert.tsx',
  'aspect-ratio': 'AspectRatio.tsx',
  badge: 'Badge.tsx',
  breadcrumb: 'Breadcrumb.tsx',
  button: 'Button.tsx',
  card: 'Card.tsx',
  input: 'Input.tsx',
  skeleton: 'Skeleton.tsx',
  table: 'Table.tsx',
  textarea: 'Textarea.tsx',
  toggle: 'Toggle.tsx',
  'toggle-group': 'ToggleGroup.tsx',
} as const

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

async function initProject(
  cli: ReturnType<typeof createCli>,
  cwd: string,
  args: string[] = [],
): Promise<void> {
  expect(await cli.run(['init', ...args], { cwd })).toBe(0)
}

function uiComponentDir(
  cwd: string,
  component: string,
  componentsRoot = 'components',
): string {
  return path.join(cwd, componentsRoot, 'ui', component)
}

async function readJson(file: string): Promise<Record<string, unknown>> {
  return JSON.parse(await fs.readFile(file, 'utf8')) as Record<string, unknown>
}

function consoleOutput(spy: typeof console.log): string {
  return vi.mocked(spy).mock.calls
    .map((call) => call.map((part) => String(part)).join(' '))
    .join('\n')
}

describe('shadcn-actview', () => {
  it('requires components.json and writes the project config during init', async () => {
    const cwd = await tempDir()
    const cli = createCli()

    expect(await cli.run(['add', 'button'], { cwd })).toBe(1)
    expect(consoleOutput(console.error)).toContain('components.json')
    await expect(
      fs.access(uiComponentDir(cwd, 'button')),
    ).rejects.toThrow()

    await initProject(cli, cwd)

    expect(await readJson(path.join(cwd, 'components.json'))).toEqual({
      $schema: 'https://unpkg.com/@actview/shadcn-cli/schema/components.json',
      style: 'luma',
      baseColor: 'neutral',
      theme: 'neutral',
      chartColor: 'neutral',
      font: 'inter',
      heading: 'same',
      radius: 'md',
      aliases: {
        components: '@/components',
        ui: '@/components/ui',
      },
    })
    await fs.access(path.join(cwd, 'components', 'theme.css'))
  })

  it('reads style and tokens from components.json and writes a shadcn-style directory', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await initProject(cli, cwd, ['--style', 'luma', '--theme', 'violet'])

    expect(await cli.run(['add', 'button'], { cwd })).toBe(0)

    const directory = uiComponentDir(cwd, 'button')
    expect((await fs.readdir(directory)).sort()).toEqual(
      ['Button.tsx', 'button.css', 'index.ts'],
    )
    const tsx = await fs.readFile(path.join(directory, 'Button.tsx'), 'utf8')
    const index = await fs.readFile(path.join(directory, 'index.ts'), 'utf8')
    const css = await fs.readFile(path.join(directory, 'button.css'), 'utf8')
    const tokens = await fs.readFile(
      path.join(cwd, 'components', 'theme.css'),
      'utf8',
    )

    expect(tsx.startsWith("import './button.css'")).toBe(true)
    expect(tsx).toContain('export function Button')
    expect(tsx).toContain('data-slot="button"')
    expect(index.trim()).toBe("export * from './Button'")
    expect(css.startsWith("@import '../../theme.css';")).toBe(true)
    expect(css).toContain('.sd-button')
    expect(css).toContain('@layer sd.components')
    expect(css).toContain(
      'border-radius: min(2rem, var(--sd-radius, 0.625rem) * 3.2)',
    )
    expect(tokens).toContain('--sd-primary')
    await expect(
      fs.access(path.join(cwd, 'components', 'button.tsx')),
    ).rejects.toThrow()
  })

  it('persists extended token axes with init and preserves compatible token values', async () => {
    const first = await tempDir()
    const firstCli = createCli()
    await initProject(firstCli, first, [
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
    ])
    expect(await firstCli.run(['add', 'button'], { cwd: first })).toBe(0)

    const firstCss = await fs.readFile(
      path.join(uiComponentDir(first, 'button'), 'button.css'),
      'utf8',
    )
    const firstTokens = await fs.readFile(
      path.join(first, 'components', 'theme.css'),
      'utf8',
    )
    expect(firstCss).toContain('text-transform: uppercase')
    expect(firstCss).toContain('letter-spacing: 0.08em')
    expect(firstTokens).toContain('style: sera')
    expect(firstTokens).toContain('--sd-muted-foreground: #64748b;')
    expect(firstTokens).toContain('--sd-primary: #6d28d9;')
    expect(firstTokens).toContain('--sd-chart-1: #2563eb;')
    expect(firstTokens).toContain('--sd-font-sans: "Roboto"')
    expect(firstTokens).toContain('--sd-font-heading: "Iowan Old Style"')
    expect(firstTokens).toContain('--sd-radius: 0.875rem;')

    const second = await tempDir()
    const secondCli = createCli()
    await initProject(secondCli, second, [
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
    ])
    expect(await secondCli.run(['add', 'button'], { cwd: second })).toBe(0)
    const config = await readJson(path.join(second, 'components.json'))
    const tokens = await fs.readFile(
      path.join(second, 'components', 'theme.css'),
      'utf8',
    )

    expect(config).toMatchObject({
      style: 'maia',
      baseColor: 'mauve',
      theme: 'pink',
      chartColor: 'rose',
      font: 'jetbrains-mono',
      heading: 'playfair-display',
      radius: 'lg',
    })
    expect(tokens).toContain('style: maia')
    expect(tokens).toContain('baseColor: mauve')
    expect(tokens).toContain('--sd-primary: oklch(0.525 0.223 3.958);')
    expect(tokens).toContain('--sd-chart-1: oklch(0.81 0.117 11.638);')
    expect(tokens).toContain("--sd-font-sans: 'JetBrains Mono Variable', monospace;")
    expect(tokens).toContain("--sd-font-heading: 'Playfair Display Variable', serif;")
    expect(tokens).toContain('--sd-radius: 0.875rem;')
  })

  it('keeps existing theme.css unless add or init receives --overwrite-theme', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await initProject(cli, cwd)
    expect(await cli.run(['add', 'button'], { cwd })).toBe(0)

    const themePath = path.join(cwd, 'components', 'theme.css')
    const originalTokens = await fs.readFile(themePath, 'utf8')
    await fs.writeFile(themePath, '/* project tokens */', 'utf8')

    expect(await cli.run(['add', 'button'], { cwd })).toBe(1)
    expect(await fs.readFile(themePath, 'utf8')).toBe('/* project tokens */')
    expect(await cli.run(['add', 'button', '--force'], { cwd })).toBe(0)
    expect(await fs.readFile(themePath, 'utf8')).toBe('/* project tokens */')

    expect(
      await cli.run(
        ['add', 'button', '--force', '--overwrite-theme'],
        { cwd },
      ),
    ).toBe(0)
    expect(await fs.readFile(themePath, 'utf8')).toBe(originalTokens)

    await fs.rm(themePath)
    expect(await cli.run(['add', 'button', '--force'], { cwd })).toBe(0)
    expect(await fs.readFile(themePath, 'utf8')).toBe(originalTokens)

    await fs.writeFile(themePath, '/* project tokens */', 'utf8')
    expect(await cli.run(['init', '--style', 'lyra'], { cwd })).toBe(0)
    expect((await readJson(path.join(cwd, 'components.json'))).style).toBe('lyra')
    expect(await fs.readFile(themePath, 'utf8')).toBe('/* project tokens */')

    expect(
      await cli.run(['init', '--style', 'lyra', '--overwrite-theme'], { cwd }),
    ).toBe(0)
    expect(await fs.readFile(themePath, 'utf8')).toContain('style: lyra')
  })

  it('lists the catalog and rejects unknown style or token values on init', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.spyOn(console, 'log')

    expect(await cli.run(['list'], { cwd })).toBe(0)
    const output = consoleOutput(log)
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

    expect(await cli.run(['init', '--style', 'missing'], { cwd })).toBe(1)
    expect(await cli.run(['init', '--theme', 'missing'], { cwd })).toBe(1)
    await expect(fs.access(path.join(cwd, 'components.json'))).rejects.toThrow()
  })

  it('copies single-file components into ui/<component> directories with index.ts', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await initProject(cli, cwd, ['--style', 'sera'])

    for (const [name, sourceFile] of Object.entries(SINGLE_FILE_COMPONENTS)) {
      expect(await cli.run(['add', name], { cwd })).toBe(0)
      const directory = uiComponentDir(cwd, name)
      expect((await fs.readdir(directory)).sort()).toEqual(
        [sourceFile, 'index.ts', `${name}.css`].sort(),
      )
      const tsx = await fs.readFile(path.join(directory, sourceFile), 'utf8')
      const css = await fs.readFile(
        path.join(directory, `${name}.css`),
        'utf8',
      )
      expect(tsx.startsWith(`import './${name}.css'`)).toBe(true)
      expect(css.startsWith("@import '../../theme.css';")).toBe(true)
      expect(css).toContain('@layer sd.components')
      expect(css).toContain(`.sd-${name}`)
      await expect(
        fs.access(path.join(cwd, 'components', `${name}.tsx`)),
      ).rejects.toThrow()
    }
  })

  it('copies multi-file component families as directories with every source file', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await initProject(cli, cwd, ['--style', 'sera'])

    for (const name of DIRECTORY_COMPONENTS) {
      expect(await cli.run(['add', name], { cwd })).toBe(0)
      const sourceDir = new URL(
        `../../components/src/${name}`,
        import.meta.url,
      )
      const sourceFiles = (await fs.readdir(sourceDir)).filter(
        (file) => file.endsWith('.ts') || file.endsWith('.tsx'),
      )
      const outputDir = uiComponentDir(cwd, name)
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
      expect(css.startsWith("@import '../../theme.css';")).toBe(true)
      expect(css).toContain('@layer sd.components')
      await expect(
        fs.access(path.join(cwd, 'components', `${name}.tsx`)),
      ).rejects.toThrow()
    }
  })

  it('aggregates exports and imports for the accordion family', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await initProject(cli, cwd, ['--style', 'sera'])
    expect(await cli.run(['add', 'accordion'], { cwd })).toBe(0)

    const accordionDir = uiComponentDir(cwd, 'accordion')
    expect((await fs.readdir(accordionDir)).sort()).toEqual(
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
    expect(accordionCss.startsWith("@import '../../theme.css';")).toBe(true)
    expect(accordionCss).toContain('@layer sd.components')
    expect(accordionCss).toContain('.sd-accordion')
  })

  it('lists and copies all eight theme styles', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.spyOn(console, 'log')

    expect(await cli.run(['list'], { cwd })).toBe(0)
    const output = consoleOutput(log)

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
      await initProject(cli, cwd, ['--style', style, '--overwrite-theme'])
      expect((await readJson(path.join(cwd, 'components.json'))).style).toBe(
        style,
      )
      expect(await cli.run(['add', 'button', '--force'], { cwd })).toBe(0)
      const css = await fs.readFile(
        path.join(uiComponentDir(cwd, 'button'), 'button.css'),
        'utf8',
      )
      expect(css).toContain('.sd-button')
      const theme = await fs.readFile(
        path.join(cwd, 'components', 'theme.css'),
        'utf8',
      )
      expect(theme).toContain(`style: ${style}`)
    }
  })

  it('resolves components and ui aliases through tsconfig compilerOptions.paths', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await fs.writeFile(
      path.join(cwd, 'tsconfig.json'),
      [
        '{',
        '  // JSONC comments and trailing commas are supported.',
        '  "compilerOptions": {',
        '    "baseUrl": ".",',
        '    "paths": {',
        '      "@/*": ["./src/*"],',
        '    },',
        '  },',
        '}',
      ].join('\n'),
      'utf8',
    )
    const log = vi.spyOn(console, 'log')

    await initProject(cli, cwd, ['--style', 'lyra'])
    expect(await cli.run(['add', 'button'], { cwd })).toBe(0)

    await fs.access(path.join(cwd, 'src', 'components', 'theme.css'))
    const directory = uiComponentDir(cwd, 'button', 'src/components')
    const css = await fs.readFile(path.join(directory, 'button.css'), 'utf8')
    expect(css.startsWith("@import '../../theme.css';")).toBe(true)
    expect(consoleOutput(log)).not.toContain('无法解析路径别名')
    expect(consoleOutput(log)).toContain('src/components/ui/button/Button.tsx')
  })

  it('resolves configured components and ui aliases to distinct directories', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await fs.writeFile(
      path.join(cwd, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          baseUrl: '.',
          paths: {
            '@app/*': ['./app/*'],
            '@ui/*': ['./design/ui/*'],
          },
        },
      }),
      'utf8',
    )
    await fs.writeFile(
      path.join(cwd, 'components.json'),
      JSON.stringify({
        style: 'sera',
        theme: 'violet',
        aliases: {
          components: '@app',
          ui: '@ui',
        },
      }),
      'utf8',
    )

    await initProject(cli, cwd)
    const config = await readJson(path.join(cwd, 'components.json'))
    expect(config.aliases).toEqual({
      components: '@app',
      ui: '@ui',
    })
    expect(config.style).toBe('sera')
    expect(config.theme).toBe('violet')
    expect(await cli.run(['add', 'button'], { cwd })).toBe(0)

    await fs.access(path.join(cwd, 'app', 'theme.css'))
    const css = await fs.readFile(
      path.join(cwd, 'design', 'ui', 'button', 'button.css'),
      'utf8',
    )
    expect(css.startsWith("@import '../../../app/theme.css';")).toBe(true)
  })

  it('resolves aliases through jsconfig.json when there is no tsconfig.json', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    await fs.writeFile(
      path.join(cwd, 'jsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          baseUrl: '.',
          paths: {
            '~/*': ['./app/*'],
          },
        },
      }),
      'utf8',
    )
    await fs.writeFile(
      path.join(cwd, 'components.json'),
      JSON.stringify({
        aliases: {
          components: '~',
        },
      }),
      'utf8',
    )

    await initProject(cli, cwd)
    expect((await readJson(path.join(cwd, 'components.json'))).aliases).toEqual({
      components: '~',
      ui: '~/ui',
    })
    expect(await cli.run(['add', 'alert'], { cwd })).toBe(0)

    await fs.access(path.join(cwd, 'app', 'theme.css'))
    const directory = uiComponentDir(cwd, 'alert', 'app')
    expect((await fs.readdir(directory)).sort()).toEqual(
      ['Alert.tsx', 'alert.css', 'index.ts'],
    )
  })

  it('falls back to components/ with a warning when no path alias can be resolved', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.spyOn(console, 'log')

    await initProject(cli, cwd)
    expect(await cli.run(['add', 'button'], { cwd })).toBe(0)

    expect(consoleOutput(log)).toContain('无法解析路径别名 "@/components"')
    await fs.access(path.join(cwd, 'components', 'theme.css'))
    await fs.access(
      path.join(uiComponentDir(cwd, 'button'), 'Button.tsx'),
    )
  })

  it('rejects invalid JSON and aliases that escape the project directory', async () => {
    const invalid = await tempDir()
    const invalidCli = createCli()
    await fs.writeFile(path.join(invalid, 'components.json'), '{', 'utf8')
    expect(await invalidCli.run(['add', 'button'], { cwd: invalid })).toBe(1)
    expect(consoleOutput(console.error)).toContain('JSON 解析失败')

    const escaped = await tempDir()
    const escapedCli = createCli()
    await fs.writeFile(
      path.join(escaped, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          baseUrl: '.',
          paths: {
            '@/*': ['../outside/*'],
          },
        },
      }),
      'utf8',
    )
    await fs.writeFile(
      path.join(escaped, 'components.json'),
      JSON.stringify({
        aliases: {
          components: '@/components',
          ui: '@/components/ui',
        },
      }),
      'utf8',
    )
    expect(await escapedCli.run(['init'], { cwd: escaped })).toBe(1)
    expect(consoleOutput(console.error)).toContain('指向项目目录之外')
    await expect(
      fs.access(path.join(escaped, 'components', 'theme.css')),
    ).rejects.toThrow()
  })

  it('adds the Reka dependency for newly polymorphic display components', async () => {
    const cwd = await tempDir()
    const cli = createCli()
    const log = vi.spyOn(console, 'log')
    await initProject(cli, cwd)

    for (const name of ['alert', 'aspect-ratio', 'card']) {
      log.mockClear()
      expect(await cli.run(['add', name], { cwd })).toBe(0)
      expect(consoleOutput(log)).toContain('@actview/reka-ui')
    }
  })
})
