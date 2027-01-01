export interface ProjectPaths {
  /** 相对项目根目录的 `components` 目录，使用 `/` 分隔。 */
  componentsDir: string
  /** 相对项目根目录的 UI 组件目录，使用 `/` 分隔。 */
  uiDir: string
  /** 相对项目根目录的主题 CSS，使用 `/` 分隔。 */
  themeFile: string
  warnings: string[]
}
