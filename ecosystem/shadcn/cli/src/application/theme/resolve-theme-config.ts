import {
  DEFAULT_STYLE,
} from '../../domain/index.ts'
import type {
  ThemeConfig,
  ThemeOverrides,
  TokenCategory,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import type { ComponentSourceProvider } from '../ports/index.ts'

const TOKEN_FIELDS: readonly {
  field: keyof Omit<ThemeConfig, 'style'>
  option: string
  category: TokenCategory
}[] = [
  { field: 'baseColor', option: '--base-color', category: 'base-colors' },
  { field: 'theme', option: '--theme', category: 'accents' },
  { field: 'chartColor', option: '--chart-color', category: 'charts' },
  { field: 'font', option: '--font', category: 'fonts' },
  { field: 'heading', option: '--heading', category: 'headings' },
  { field: 'radius', option: '--radius', category: 'radius' },
]

export async function resolveThemeConfig(
  overrides: ThemeOverrides,
  provider: ComponentSourceProvider,
  base: ThemeOverrides = {},
): Promise<ThemeConfig> {
  const style = overrides.style ?? base.style ?? DEFAULT_STYLE
  const styles = await provider.listStyles()
  if (!styles.includes(style)) {
    throw new CliError(`样式 "${style}" 不存在`, {
      code: 'STYLE_NOT_FOUND',
      hint: `可用样式：${styles.join(', ')}`,
    })
  }

  const defaults = await provider.readPresetConfig(style)
  const config: ThemeConfig = {
    style,
    baseColor: overrides.baseColor ?? base.baseColor ?? defaults.baseColor,
    theme: overrides.theme ?? base.theme ?? defaults.theme,
    chartColor:
      overrides.chartColor ?? base.chartColor ?? defaults.chartColor,
    font: overrides.font ?? base.font ?? defaults.font,
    heading: overrides.heading ?? base.heading ?? defaults.heading,
    radius: overrides.radius ?? base.radius ?? defaults.radius,
  }

  for (const entry of TOKEN_FIELDS) {
    const value = config[entry.field]
    const values = await provider.listTokenValues(entry.category)
    if (!values.includes(value)) {
      throw new CliError(`${entry.option} 的值 "${value}" 不存在`, {
        code: 'INVALID_THEME_OPTION',
        hint: `可选值：${values.join(', ')}`,
      })
    }
  }

  return config
}
