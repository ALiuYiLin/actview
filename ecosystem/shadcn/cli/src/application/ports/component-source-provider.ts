import type { ComponentName } from '../../domain/index.ts'

export interface ComponentSourceProvider {
  listThemes(): Promise<readonly string[]>
  readComponentSource(component: ComponentName): Promise<string>
  readThemeComponentCss(
    theme: string,
    component: ComponentName,
  ): Promise<string>
  readThemeTokens(theme: string): Promise<string>
}
