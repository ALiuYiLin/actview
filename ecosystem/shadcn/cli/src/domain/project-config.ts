import type { ThemeConfig, ThemeOverrides } from './theme-config.ts'

export const DEFAULT_COMPONENTS_ALIAS = '@/components'
export const DEFAULT_UI_ALIAS = '@/components/ui'

export interface ProjectAliases {
  components: string
  ui: string
}

/** `components.json` 中保存的主题覆盖项，未填写的轴使用 style preset。 */
export type ProjectConfig = ThemeOverrides & {
  aliases: ProjectAliases
}

/** 完成 preset 合并后、准备写回项目配置的完整主题。 */
export type CompleteProjectConfig = ThemeConfig & {
  aliases: ProjectAliases
}

export function deriveUiAlias(components: string): string {
  return components.endsWith('/')
    ? `${components}ui`
    : `${components}/ui`
}
