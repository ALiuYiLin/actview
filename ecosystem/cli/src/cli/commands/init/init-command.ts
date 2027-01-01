import type {
  InitProject,
  InitProjectResult,
} from '../../../application/index.ts'
import type { InitOptions } from '../../parser/index.ts'

export interface InitCommandContext {
  cwd: string
  interactive: boolean
}

export function runInitCommand(
  options: InitOptions,
  context: InitCommandContext,
  initProject: InitProject,
): Promise<InitProjectResult> {
  return initProject.execute({
    cwd: context.cwd,
    interactive: context.interactive,
    target: options.target,
    router: options.router,
    store: options.store,
    packageManager: options.packageManager,
    install: options.install,
    yes: options.yes,
    force: options.force,
  })
}
