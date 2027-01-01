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

function sortStyles(names: string[]): string[] {
  return [...names].sort((left, right) => {
    const leftIndex = STYLE_ORDER.indexOf(left)
    const rightIndex = STYLE_ORDER.indexOf(right)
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

function readCssGroup(dir: string): Record<string, string> {
  return Object.fromEntries(
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
      .map((entry) => entry.name.replace(/\.css$/, ''))
      .sort()
      .map((name) => [name, read(path.join(dir, `${name}.css`))]),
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
      baseColors: readCssGroup(path.join(tokensRoot, 'base-colors')),
      accents: readCssGroup(path.join(tokensRoot, 'accents')),
      charts: readCssGroup(path.join(tokensRoot, 'charts')),
      fonts: readCssGroup(path.join(tokensRoot, 'fonts')),
      headings: readCssGroup(path.join(tokensRoot, 'headings')),
      radii: readCssGroup(path.join(tokensRoot, 'radius')),
    },
    presets: readPresets(root),
  }
}

export function loadThemeBundle(name = 'luma'): string {
  return read(path.join(themeRoot(), 'dist', 'themes', `${name}.css`))
}
