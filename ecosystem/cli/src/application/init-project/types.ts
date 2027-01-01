import type { FeatureSelection, PackageManager } from '../../domain/index.ts'

export interface InitProjectInput {
  cwd: string
  interactive?: boolean
  target?: string
  router?: boolean
  store?: boolean
  packageManager?: PackageManager
  install?: boolean
  yes?: boolean
  force?: boolean
}

export interface InitProjectResult {
  projectName: string
  targetDir: string
  features: FeatureSelection
  packageManager: PackageManager
  installed: boolean
  installCommand: string
  devCommand: string
}
