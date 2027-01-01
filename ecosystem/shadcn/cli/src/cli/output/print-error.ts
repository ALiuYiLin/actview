import pc from 'picocolors'
import { CliError } from '../../shared/index.ts'

export function formatCliError(error: CliError, debug: boolean): string {
  const lines = [
    `${pc.red('✖')} ${error.message}`,
    `  ${pc.dim('错误码：')}${error.code}`,
  ]
  if (error.hint) lines.push(`  ${pc.dim('提示：')}${error.hint}`)
  if (debug && error.cause instanceof Error) {
    lines.push(error.cause.stack ?? error.cause.message)
  }
  return lines.join('\n')
}

export function formatUnexpectedError(error: unknown, debug: boolean): string {
  const message = error instanceof Error ? error.message : String(error)
  if (debug && error instanceof Error && error.stack) return error.stack
  return `${pc.red('✖')} ${message}`
}
