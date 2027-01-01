import type {
  ComponentName,
  ThemeConfig,
  ThemeOverrides,
} from '../../domain/index.ts'

export type AddComponentInput = ThemeOverrides & {
  component: ComponentName
  cwd: string
  force: boolean
}

export interface AddComponentResult {
  component: ComponentName
  config: ThemeConfig
  written: string[]
  skipped: string[]
  dependencies: readonly string[]
}
