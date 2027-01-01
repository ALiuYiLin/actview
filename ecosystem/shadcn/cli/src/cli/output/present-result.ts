import pc from 'picocolors'
import type {
  AddComponentResult,
  InitThemeResult,
  ListCatalogResult,
} from '../../application/index.ts'
import type { ThemeConfig } from '../../domain/index.ts'

function formatConfig(config: ThemeConfig): string {
  return [
    `style=${config.style}`,
    `baseColor=${config.baseColor}`,
    `theme=${config.theme}`,
    `chartColor=${config.chartColor}`,
    `font=${config.font}`,
    `heading=${config.heading}`,
    `radius=${config.radius}`,
  ].join(' / ')
}

export function formatAddResult(result: AddComponentResult): string {
  const lines = [
    `${pc.green('✔')} 已添加 ${result.component}`,
    `  ${pc.dim('配置：')}${formatConfig(result.config)}`,
  ]
  for (const file of result.written) {
    lines.push(`  ${pc.green('+')} ${file}`)
  }
  for (const file of result.skipped) {
    lines.push(`  ${pc.yellow('-')} 已存在，保留 ${file}`)
  }
  for (const warning of result.warnings) {
    lines.push(`  ${pc.yellow('!')} ${warning}`)
  }
  lines.push(`  ${pc.dim('依赖：')}${result.dependencies.join(', ')}`)
  return lines.join('\n')
}

export function formatInitResult(result: InitThemeResult): string {
  const lines = [
    `${pc.green('✔')} 已准备主题 tokens`,
    `  ${pc.dim('配置：')}${formatConfig(result.config)}`,
  ]
  for (const file of result.written) {
    lines.push(`  ${pc.green('+')} ${file}`)
  }
  for (const file of result.skipped) {
    lines.push(`  ${pc.yellow('-')} 已存在，保留 ${file}`)
  }
  for (const warning of result.warnings) {
    lines.push(`  ${pc.yellow('!')} ${warning}`)
  }
  return lines.join('\n')
}

export function formatListResult(result: ListCatalogResult): string {
  return [
    `组件：${result.components.join(', ')}`,
    `样式：${result.styles.join(', ')}`,
    `基础色：${result.baseColors.join(', ')}`,
    `强调色（Theme）：${result.themes.join(', ')}`,
    `图表色：${result.chartColors.join(', ')}`,
    `字体：${result.fonts.join(', ')}`,
    `标题字体：${result.headings.join(', ')}`,
    `圆角：${result.radii.join(', ')}`,
  ].join('\n')
}
