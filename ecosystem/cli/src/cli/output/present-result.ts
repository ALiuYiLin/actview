import { isAbsolute, relative } from 'node:path'
import pc from 'picocolors'
import type { InitProjectResult } from '../../application/index.ts'

export function formatInitResult(
  result: InitProjectResult,
  cwd: string,
): string {
  const featureText = [
    `router ${result.features.router ? '开启' : '关闭'}`,
    `store ${result.features.store ? '开启' : '关闭'}`,
  ].join('，')
  const lines = [
    `${pc.green('✔')} 项目已创建：${result.targetDir}`,
    `  ${pc.dim('功能：')}${featureText}`,
    `  ${pc.dim('包管理器：')}${result.packageManager}`,
    `  ${pc.dim('依赖：')}${result.installed ? '已安装' : '未安装'}`,
    '',
    pc.bold('下一步：'),
  ]

  const relativeTarget = relative(cwd, result.targetDir)
  if (
    relativeTarget &&
    relativeTarget !== '.' &&
    !relativeTarget.startsWith('..') &&
    !isAbsolute(relativeTarget)
  ) {
    lines.push(`  cd ${quotePath(relativeTarget)}`)
  }
  if (!result.installed) lines.push(`  ${result.installCommand}`)
  lines.push(`  ${result.devCommand}`)

  return lines.join('\n')
}

function quotePath(path: string): string {
  return /\s/.test(path) ? `"${path}"` : path
}
