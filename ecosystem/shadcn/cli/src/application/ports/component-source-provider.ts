import type {
  ComponentName,
  ThemeConfig,
  TokenCategory,
} from '../../domain/index.ts'

export interface ComponentSourceFile {
  /** 相对于组件输出目录的文件名。 */
  name: string
  contents: string
}

export interface ComponentSourceProvider {
  listStyles(): Promise<readonly string[]>
  listTokenValues(category: TokenCategory): Promise<readonly string[]>
  readPresetConfig(style: string): Promise<ThemeConfig>
  readComponentSources(
    component: ComponentName,
  ): Promise<readonly ComponentSourceFile[]>
  readStyleComponentCss(
    style: string,
    component: ComponentName,
  ): Promise<string>
  readThemeTokens(config: ThemeConfig): Promise<string>
}
