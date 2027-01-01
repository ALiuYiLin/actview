export type TokenCategory =
  | 'base-colors'
  | 'accents'
  | 'charts'
  | 'fonts'
  | 'headings'
  | 'radius'

export interface ThemeConfig {
  style: string
  baseColor: string
  theme: string
  chartColor: string
  font: string
  heading: string
  radius: string
}

export type ThemeOverrides = Partial<Omit<ThemeConfig, 'style'>> & {
  style?: string
}
