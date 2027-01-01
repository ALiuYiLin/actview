import {
  formatCommand,
  getDevCommand,
  getInstallCommand,
} from '../../domain/index.ts'
import type { ProjectOptions, ScaffoldPlan } from '../../domain/index.ts'
import type { TemplateContext } from '../ports/index.ts'

export function buildTemplateContext(
  options: ProjectOptions,
  plan: ScaffoldPlan,
): TemplateContext {
  return {
    projectName: options.name,
    packageName: options.name,
    router: plan.features.router,
    store: plan.features.store,
    packageManager: options.packageManager,
    dependencies: plan.dependencies.dependencies,
    devDependencies: plan.dependencies.devDependencies,
    installCommand: formatCommand(getInstallCommand(options.packageManager)),
    devCommand: formatCommand(getDevCommand(options.packageManager)),
  }
}
