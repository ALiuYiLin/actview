import type {
  ComponentName,
  ThemeConfig,
  TokenCategory,
} from '../../domain/index.ts'

export interface ComponentSourceProvider {
  listStyles(): Promise<readonly string[]>
  listTokenValues(category: TokenCategory): Promise<readonly string[]>
  readPresetConfig(style: string): Promise<ThemeConfig>
  readComponentSource(component: ComponentName): Promise<string>
  readStyleComponentCss(
    style: string,
    component: ComponentName,
  ): Promise<string>
  readThemeTokens(config: ThemeConfig): Promise<string>
}
