import type { ResolvedDependencies } from '../versions/index.ts'
import type { FeatureSelection } from '../project/index.ts'

export type TemplateLayer = 'base' | 'router' | 'store' | 'pnpm'

export interface ScaffoldPlan {
  features: FeatureSelection
  templateLayers: readonly TemplateLayer[]
  dependencies: ResolvedDependencies
}
