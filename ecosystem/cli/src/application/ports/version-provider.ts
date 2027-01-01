import type { VersionManifest } from '../../domain/index.ts'

export interface VersionProvider {
  getManifest(): VersionManifest
}
