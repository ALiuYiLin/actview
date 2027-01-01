import type { PackageManager } from '../../domain/index.ts'

export interface InstallRequest {
  targetDir: string
  packageManager: PackageManager
}

export interface DependencyInstaller {
  install(request: InstallRequest): Promise<void>
}
