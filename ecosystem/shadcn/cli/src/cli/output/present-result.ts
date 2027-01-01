import pc from 'picocolors'
import type {
  AddComponentResult,
  InitThemeResult,
  ListCatalogResult,
} from '../../application/index.ts'

export function formatAddResult(result: AddComponentResult): string {
  const lines = [
    `${pc.green('✔')} 已添加 ${result.component}（主题 ${result.theme}）`,
  ]
  for (const file of result.written) {
    lines.push(`  ${pc.green('+')} ${file}`)
  }
  for (const file of result.skipped) {
    lines.push(`  ${pc.yellow('-')} 已存在，保留 ${file}`)
  }
  lines.push(`  ${pc.dim('依赖：')}${result.dependencies.join(', ')}`)
  return lines.join('\n')
}

export function formatInitResult(result: InitThemeResult): string {
  const lines = [
    `${pc.green('✔')} 已准备主题 ${result.theme}`,
  ]
  for (const file of result.written) {
    lines.push(`  ${pc.green('+')} ${file}`)
  }
  for (const file of result.skipped) {
    lines.push(`  ${pc.yellow('-')} 已存在，保留 ${file}`)
  }
  return lines.join('\n')
}

export function formatListResult(result: ListCatalogResult): string {
  return [
    `组件：${result.components.join(', ')}`,
    `主题：${result.themes.join(', ')}`,
  ].join('\n')
}
