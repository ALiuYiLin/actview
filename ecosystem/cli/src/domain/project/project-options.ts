import type { PackageManager } from '../package-manager/index.ts'

export interface FeatureSelection {
  router: boolean
  store: boolean
}

export interface ProjectOptions {
  name: string
  targetDir: string
  features: FeatureSelection
  packageManager: PackageManager
  install: boolean
  force: boolean
}
