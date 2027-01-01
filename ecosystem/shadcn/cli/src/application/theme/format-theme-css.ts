import type { ThemeConfig } from '../../domain/index.ts'

export function formatThemeCss(
  config: ThemeConfig,
  tokensCss: string,
): string {
  const header = [
    '/* shadcn-actview theme',
    `style: ${config.style}`,
    `baseColor: ${config.baseColor}`,
    `theme: ${config.theme}`,
    `chartColor: ${config.chartColor}`,
    `font: ${config.font}`,
    `heading: ${config.heading}`,
    `radius: ${config.radius}`,
    '*/',
  ].join('\n')
  return `${header}\n${tokensCss}`
}
