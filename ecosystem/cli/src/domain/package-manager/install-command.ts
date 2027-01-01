import type { PackageManager } from './package-manager.ts'

export interface CommandSpec {
  command: string
  args: readonly string[]
}

export function getInstallCommand(packageManager: PackageManager): CommandSpec {
  return { command: packageManager, args: ['install'] }
}

export function getDevCommand(packageManager: PackageManager): CommandSpec {
  switch (packageManager) {
    case 'npm':
      return { command: 'npm', args: ['run', 'dev'] }
    case 'pnpm':
      return { command: 'pnpm', args: ['dev'] }
    case 'yarn':
      return { command: 'yarn', args: ['dev'] }
    case 'bun':
      return { command: 'bun', args: ['run', 'dev'] }
  }
}

export function formatCommand(spec: CommandSpec): string {
  return [spec.command, ...spec.args].join(' ')
}
