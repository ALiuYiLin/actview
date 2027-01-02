import { CliError } from '../../shared/index.ts'
import type { FeatureSelection } from '../project/index.ts'

export type VersionedPackages = Readonly<Record<string, string>>

export interface VersionManifest {
  readonly dependencies: VersionedPackages
  readonly featureDependencies: Readonly<
    Record<keyof FeatureSelection, VersionedPackages>
  >
  readonly devDependencies: VersionedPackages
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parsePackageSet(value: unknown, field: string): VersionedPackages {
  if (!isRecord(value)) {
    throw new CliError(`版本清单字段 ${field} 必须是对象`, {
      code: 'INVALID_VERSION_MANIFEST',
    })
  }

  const result: Record<string, string> = {}
  for (const [name, version] of Object.entries(value)) {
    if (!name.trim() || typeof version !== 'string' || !version.trim()) {
      throw new CliError(`版本清单字段 ${field} 包含无效的包版本`, {
        code: 'INVALID_VERSION_MANIFEST',
      })
    }
    result[name] = version
  }
  return result
}

export function parseVersionManifest(input: unknown): VersionManifest {
  if (!isRecord(input)) {
    throw new CliError('内置版本清单必须是 JSON 对象', {
      code: 'INVALID_VERSION_MANIFEST',
    })
  }

  const features = input.featureDependencies
  if (
    !isRecord(features) ||
    !isRecord(features.router) ||
    !isRecord(features.store)
  ) {
    throw new CliError('内置版本清单缺少 featureDependencies.router/store', {
      code: 'INVALID_VERSION_MANIFEST',
    })
  }

  return {
    dependencies: parsePackageSet(input.dependencies, 'dependencies'),
    featureDependencies: {
      router: parsePackageSet(features.router, 'featureDependencies.router'),
      store: parsePackageSet(features.store, 'featureDependencies.store'),
    },
    devDependencies: parsePackageSet(input.devDependencies, 'devDependencies'),
  }
}
