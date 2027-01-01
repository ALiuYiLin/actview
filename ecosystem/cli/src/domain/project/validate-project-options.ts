import { CliError } from '../../shared/index.ts'
import type { ProjectOptions } from './project-options.ts'
import { validateProjectName } from './project-name.ts'

export function assertValidProjectOptions(options: ProjectOptions): void {
  const nameError = validateProjectName(options.name)
  if (nameError) {
    throw new CliError(nameError, {
      code: 'INVALID_PROJECT_NAME',
      hint: '项目目录的最终名称需要符合 npm 包名规则。',
    })
  }
  if (!options.targetDir.trim()) {
    throw new CliError('项目目录不能为空', { code: 'INVALID_PROJECT_TARGET' })
  }
}
