import { spawn } from 'cross-spawn'
import type {
  DependencyInstaller,
  InstallRequest,
} from '../../application/index.ts'
import { getInstallCommand } from '../../domain/index.ts'

export class SpawnDependencyInstaller implements DependencyInstaller {
  install({ targetDir, packageManager }: InstallRequest): Promise<void> {
    const command = getInstallCommand(packageManager)

    return new Promise((resolve, reject) => {
      const child = spawn(command.command, [...command.args], {
        cwd: targetDir,
        stdio: 'inherit',
      })

      child.once('error', reject)
      child.once('close', (code, signal) => {
        if (code === 0) {
          resolve()
          return
        }
        reject(
          new Error(
            signal
              ? `安装进程被信号 ${signal} 终止`
              : `命令 \`${command.command} ${command.args.join(' ')}\` 退出码为 ${String(code)}`,
          ),
        )
      })
    })
  }
}
