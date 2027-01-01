import type { PackageManager } from '../../domain/index.ts'

export interface PackageManagerDetector {
  detect(): PackageManager | undefined
}
