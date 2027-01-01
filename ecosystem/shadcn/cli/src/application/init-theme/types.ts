import type {
  ThemeConfig,
  ThemeOverrides,
} from '../../domain/index.ts'

export type InitThemeInput = ThemeOverrides & {
  cwd: string
  overwriteTheme: boolean
}

export interface InitThemeResult {
  config: ThemeConfig
  written: string[]
  skipped: string[]
  warnings: string[]
}
