import pc from 'picocolors'
import { CliError } from '../../shared/index.ts'

export function formatCliError(error: CliError, debug: boolean): string {
  const lines = [`${pc.red('✖')} ${error.message}`]
  if (error.hint) lines.push(`  ${pc.dim(error.hint)}`)
  if (debug && error.cause !== undefined) {
    lines.push('', pc.dim('原因：'), formatCause(error.cause))
  }
  return lines.join('\n')
}

export function formatUnexpectedError(error: unknown, debug: boolean): string {
  const lines = [
    `${pc.red('✖')} 发生未预期错误：${error instanceof Error ? error.message : String(error)}`,
  ]
  if (debug) {
    lines.push('', formatCause(error))
  } else {
    lines.push(`  ${pc.dim('设置 ACTVIEW_CLI_DEBUG=1 可查看详细错误。')}`)
  }
  return lines.join('\n')
}

function formatCause(cause: unknown): string {
  if (cause instanceof Error) return cause.stack ?? cause.message
  return String(cause)
}
