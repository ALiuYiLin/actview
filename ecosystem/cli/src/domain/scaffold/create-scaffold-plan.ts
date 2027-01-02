import type { FeatureSelection } from '../project/index.ts'
import type { PackageManager } from '../package-manager/index.ts'
import type { VersionManifest } from '../versions/index.ts'
import { resolveDependencies } from '../versions/index.ts'
import type { ScaffoldPlan, TemplateLayer } from './scaffold-plan.ts'

export interface CreateScaffoldPlanOptions {
  features: FeatureSelection
  packageManager: PackageManager
  manifest: VersionManifest
}

export function createScaffoldPlan(
  options: CreateScaffoldPlanOptions,
): ScaffoldPlan {
  const layers: TemplateLayer[] = ['base']
  if (options.features.router) layers.push('router')
  if (options.features.store) layers.push('store')
  if (options.packageManager === 'pnpm') layers.push('pnpm')

  return {
    features: { ...options.features },
    templateLayers: layers,
    dependencies: resolveDependencies(options.manifest, options.features),
  }
}
