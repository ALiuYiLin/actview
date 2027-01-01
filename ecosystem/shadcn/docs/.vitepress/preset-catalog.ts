import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import type { PresetCatalog, PresetConfig } from './preset-types.ts'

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

const BASE_COLOR_ORDER = [
  'neutral',
  'stone',
  'zinc',
  'mauve',
  'olive',
  'mist',
  'taupe',
  'slate',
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

const CHART_ORDER = THEME_ORDER.filter((name) => name !== 'rust')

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

const HEADING_ORDER = ['same', ...FONT_ORDER]
const RADIUS_ORDER = ['none', 'sm', 'md', 'lg', 'xl']

function sortStyles(names: string[]): string[] {
  return sortByOrder(names, STYLE_ORDER)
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

function themeRoot(): string {
  return path.dirname(require.resolve('@actview/shadcn-theme/package.json'))
}

function read(file: string): string {
  return fs.readFileSync(file, 'utf8')
}

function readCssGroup(
  dir: string,
  order?: string[],
): Record<string, string> {
  const names = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
    .map((entry) => entry.name.replace(/\.css$/, ''))
  const ordered = order ? sortByOrder(names, order) : names.sort()
  return Object.fromEntries(
    ordered.map((name) => [name, read(path.join(dir, `${name}.css`))]),
  )
}

function readStyles(root: string): PresetCatalog['styles'] {
  const stylesRoot = path.join(root, 'dist', 'styles')
  const styleNames = sortStyles(
    fs
      .readdirSync(stylesRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name),
  )
  return Object.fromEntries(
    styleNames
      .map((style) => [
        style,
        {
          components: readCssGroup(path.join(stylesRoot, style)),
        },
      ]),
  )
}

function readPresets(root: string): Record<string, PresetConfig> {
  const presetsRoot = path.join(root, 'dist', 'presets')
  const presetNames = sortStyles(
    fs
      .readdirSync(presetsRoot, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map((entry) => entry.name.replace(/\.json$/, '')),
  )
  return Object.fromEntries(
    presetNames
      .map((name) => [
        name,
        JSON.parse(read(path.join(presetsRoot, `${name}.json`))) as PresetConfig,
      ]),
  )
}

export function loadPresetCatalog(): PresetCatalog {
  const root = themeRoot()
  const tokensRoot = path.join(root, 'dist', 'tokens')
  return {
    styles: readStyles(root),
    tokens: {
      shared: read(path.join(tokensRoot, 'shared.css')),
      baseColors: readCssGroup(
        path.join(tokensRoot, 'base-colors'),
        BASE_COLOR_ORDER,
      ),
      accents: readCssGroup(path.join(tokensRoot, 'accents'), THEME_ORDER),
      charts: readCssGroup(path.join(tokensRoot, 'charts'), CHART_ORDER),
      fonts: readCssGroup(path.join(tokensRoot, 'fonts'), FONT_ORDER),
      headings: readCssGroup(path.join(tokensRoot, 'headings'), HEADING_ORDER),
      radii: readCssGroup(path.join(tokensRoot, 'radius'), RADIUS_ORDER),
    },
    presets: readPresets(root),
  }
}

export function loadThemeBundle(name = 'luma'): string {
  return read(path.join(themeRoot(), 'dist', 'themes', `${name}.css`))
}
