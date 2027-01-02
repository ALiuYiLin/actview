import type { FeatureSelection } from '../project/index.ts'
import type { VersionManifest } from './version-manifest.ts'

export interface ResolvedDependencies {
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
}

export function resolveDependencies(
  manifest: VersionManifest,
  features: FeatureSelection,
): ResolvedDependencies {
  const dependencies: Record<string, string> = { ...manifest.dependencies }
  if (features.router)
    Object.assign(dependencies, manifest.featureDependencies.router)
  if (features.store)
    Object.assign(dependencies, manifest.featureDependencies.store)

  return {
    dependencies,
    devDependencies: { ...manifest.devDependencies },
  }
}
