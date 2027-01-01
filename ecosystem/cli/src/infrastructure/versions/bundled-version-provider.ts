import { readFileSync } from 'node:fs'
import type { VersionProvider } from '../../application/index.ts'
import { parseVersionManifest } from '../../domain/index.ts'
import type { VersionManifest } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

export class BundledVersionProvider implements VersionProvider {
  private readonly manifest: VersionManifest

  constructor(manifestPath: string) {
    try {
      const raw = JSON.parse(readFileSync(manifestPath, 'utf8')) as unknown
      this.manifest = parseVersionManifest(raw)
    } catch (error) {
      throw new CliError(`无法加载内置版本清单：${manifestPath}`, {
        code: 'VERSION_MANIFEST_UNAVAILABLE',
        cause: error,
      })
    }
  }

  getManifest(): VersionManifest {
    return this.manifest
  }
}
