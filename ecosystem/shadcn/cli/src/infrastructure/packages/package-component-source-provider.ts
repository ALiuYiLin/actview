import fs from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'
import type {
  ComponentSourceFile,
  ComponentSourceProvider,
} from '../../application/index.ts'
import { getComponentSpec } from '../../domain/index.ts'
import type {
  ComponentName,
  ThemeConfig,
  TokenCategory,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

const require = createRequire(import.meta.url)

const STYLE_ORDER = [
  'vega',
  'nova',
  'maia',
  'lyra',
  'mira',
  'luma',
  'sera',
  'rhea',
]

const THEME_ORDER = [
  'neutral',
  'stone',
  'zinc',
  'mauve',
  'olive',
  'mist',
  'taupe',
  'amber',
  'blue',
  'cyan',
  'emerald',
  'fuchsia',
  'green',
  'indigo',
  'lime',
  'orange',
  'pink',
  'purple',
  'red',
  'rose',
  'sky',
  'teal',
  'violet',
  'yellow',
  'rust',
]

const FONT_ORDER = [
  'geist-sans',
  'inter',
  'noto-sans',
  'nunito-sans',
  'figtree',
  'roboto',
  'raleway',
  'dm-sans',
  'public-sans',
  'outfit',
  'jetbrains-mono',
  'playfair-display',
  'oxanium',
  'manrope',
  'space-grotesk',
  'montserrat',
  'ibm-plex-sans',
  'source-sans-3',
  'instrument-sans',
  'geist-mono',
  'noto-serif',
  'roboto-slab',
  'merriweather',
  'lora',
  'geist',
  'serif',
]

const TOKEN_ORDER: Record<TokenCategory, string[]> = {
  'base-colors': [
    'neutral',
    'stone',
    'zinc',
    'mauve',
    'olive',
    'mist',
    'taupe',
    'slate',
  ],
  accents: THEME_ORDER,
  charts: THEME_ORDER.filter((name) => name !== 'rust'),
  fonts: FONT_ORDER,
  headings: ['same', ...FONT_ORDER],
  radius: ['none', 'sm', 'md', 'lg', 'xl'],
}

function sortByOrder(names: string[], order: string[]): string[] {
  return [...names].sort((left, right) => {
    const leftIndex = order.indexOf(left)
    const rightIndex = order.indexOf(right)
    const leftRank = leftIndex === -1 ? Number.POSITIVE_INFINITY : leftIndex
    const rightRank = rightIndex === -1 ? Number.POSITIVE_INFINITY : rightIndex
    return leftRank - rightRank || left.localeCompare(right)
  })
}

function resolvePackageRoot(name: string): string {
  try {
    return path.dirname(require.resolve(`${name}/package.json`))
  } catch (error) {
    throw new CliError(`无法解析依赖包：${name}`, {
      code: 'PACKAGE_NOT_FOUND',
      hint: '请确认 CLI 的依赖已正确安装。',
      cause: error,
    })
  }
}

async function readRequired(file: string, hint: string): Promise<string> {
  try {
    return await fs.readFile(file, 'utf8')
  } catch (error) {
    throw new CliError(`缺少构建产物或组件模板：${file}`, {
      code: 'MISSING_ARTIFACT',
      hint,
      cause: error,
    })
  }
}

async function listCssNames(dir: string, code: string, hint: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir)
    return entries
      .filter((file) => file.endsWith('.css'))
      .map((file) => path.basename(file, '.css'))
      .sort()
  } catch (error) {
    throw new CliError(`无法读取主题构建产物：${dir}`, {
      code,
      hint,
      cause: error,
    })
  }
}

export class PackageComponentSourceProvider
  implements ComponentSourceProvider
{
  async listStyles(): Promise<readonly string[]> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    try {
      const entries = await fs.readdir(path.join(root, 'dist', 'presets'))
      return entries
        .filter((file) => file.endsWith('.json'))
        .map((file) => path.basename(file, '.json'))
        .sort((left, right) => {
          const leftIndex = STYLE_ORDER.indexOf(left)
          const rightIndex = STYLE_ORDER.indexOf(right)
          const leftRank = leftIndex === -1 ? Number.POSITIVE_INFINITY : leftIndex
          const rightRank = rightIndex === -1 ? Number.POSITIVE_INFINITY : rightIndex
          return leftRank - rightRank || left.localeCompare(right)
        })
    } catch (error) {
      throw new CliError('缺少样式预设构建产物', {
        code: 'MISSING_THEME_BUILD',
        hint: '请先运行 pnpm shadcn:build。',
        cause: error,
      })
    }
  }

  async listTokenValues(category: TokenCategory): Promise<readonly string[]> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    const values = await listCssNames(
      path.join(root, 'dist', 'tokens', category),
      'MISSING_THEME_BUILD',
      '请先运行 pnpm shadcn:build。',
    )
    return sortByOrder(values, TOKEN_ORDER[category])
  }

  async readPresetConfig(style: string): Promise<ThemeConfig> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    const file = path.join(root, 'dist', 'presets', `${style}.json`)
    const contents = await readRequired(file, '请先运行 pnpm shadcn:build。')
    try {
      const config = JSON.parse(contents) as Partial<ThemeConfig>
      const fields: readonly (keyof ThemeConfig)[] = [
        'style',
        'baseColor',
        'theme',
        'chartColor',
        'font',
        'heading',
        'radius',
      ]
      if (fields.some((field) => typeof config[field] !== 'string')) {
        throw new Error('preset fields are incomplete')
      }
      return config as ThemeConfig
    } catch (error) {
      throw new CliError(`样式预设配置无效：${file}`, {
        code: 'INVALID_PRESET',
        cause: error,
      })
    }
  }

  async readComponentSources(
    component: ComponentName,
  ): Promise<readonly ComponentSourceFile[]> {
    const root = resolvePackageRoot('@actview/shadcn')
    const spec = getComponentSpec(component)
    const componentDir = path.join(root, 'src', spec.sourceDir)
    const names = 'files' in spec ? spec.files : [spec.file]
    return Promise.all(
      names.map(async (name) => ({
        name,
        contents: await readRequired(
          path.join(componentDir, name),
          '请确认 @actview/shadcn 包包含 src 模板目录。',
        ),
      })),
    )
  }

  async readStyleComponentCss(
    style: string,
    component: ComponentName,
  ): Promise<string> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    return readRequired(
      path.join(root, 'dist', 'styles', style, `${component}.css`),
      '请先运行 pnpm shadcn:build。',
    )
  }

  async readThemeTokens(config: ThemeConfig): Promise<string> {
    const root = resolvePackageRoot('@actview/shadcn-theme')
    const tokensRoot = path.join(root, 'dist', 'tokens')
    const files = [
      path.join(tokensRoot, 'shared.css'),
      path.join(tokensRoot, 'base-colors', `${config.baseColor}.css`),
      path.join(tokensRoot, 'accents', `${config.theme}.css`),
      path.join(tokensRoot, 'charts', `${config.chartColor}.css`),
      path.join(tokensRoot, 'fonts', `${config.font}.css`),
      path.join(tokensRoot, 'headings', `${config.heading}.css`),
      path.join(tokensRoot, 'radius', `${config.radius}.css`),
    ]
    const parts = await Promise.all(
      files.map((file) => readRequired(file, '请先运行 pnpm shadcn:build。')),
    )
    return parts.join('\n')
  }
}
