import type {
  ComponentName,
  ThemeConfig,
} from '../../domain/index.ts'

export type AddComponentInput = {
  component: ComponentName
  cwd: string
  force: boolean
  overwriteTheme: boolean
}

export interface AddComponentResult {
  component: ComponentName
  config: ThemeConfig
  written: string[]
  skipped: string[]
  dependencies: readonly string[]
  warnings: string[]
}
