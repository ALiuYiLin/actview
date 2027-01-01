export interface InitThemeInput {
  theme?: string
  cwd: string
  force: boolean
}

export interface InitThemeResult {
  theme: string
  written: string[]
  skipped: string[]
}
