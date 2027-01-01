import type { ComponentName } from '../../domain/index.ts'

export interface AddComponentInput {
  component: ComponentName
  theme?: string
  cwd: string
  force: boolean
}

export interface AddComponentResult {
  component: ComponentName
  theme: string
  written: string[]
  skipped: string[]
  dependencies: readonly string[]
}
