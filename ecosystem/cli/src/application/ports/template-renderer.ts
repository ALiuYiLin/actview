import type { PackageManager, ScaffoldPlan } from '../../domain/index.ts'
import type { ProjectFile } from './project-file.ts'

export interface TemplateContext {
  projectName: string
  packageName: string
  router: boolean
  store: boolean
  packageManager: PackageManager
  dependencies: Readonly<Record<string, string>>
  devDependencies: Readonly<Record<string, string>>
  installCommand: string
  devCommand: string
}

export interface TemplateRenderRequest {
  plan: ScaffoldPlan
  context: TemplateContext
}

export interface TemplateRenderer {
  render(request: TemplateRenderRequest): Promise<readonly ProjectFile[]>
}
