import { basename, resolve } from 'node:path'
import {
  assertValidProjectOptions,
  createScaffoldPlan,
  formatCommand,
  getDevCommand,
  getInstallCommand,
  isPackageManager,
  validateProjectName,
} from '../../domain/index.ts'
import type {
  FeatureSelection,
  PackageManager,
  ProjectOptions,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import type {
  DependencyInstaller,
  PackageManagerDetector,
  ProjectWriter,
  Prompter,
  TemplateRenderer,
  VersionProvider,
} from '../ports/index.ts'
import { buildTemplateContext } from './build-template-context.ts'
import type { InitProjectInput, InitProjectResult } from './types.ts'

export interface InitProjectDependencies {
  prompter: Prompter
  packageManagerDetector: PackageManagerDetector
  versionProvider: VersionProvider
  templateRenderer: TemplateRenderer
  projectWriter: ProjectWriter
  dependencyInstaller: DependencyInstaller
}

export class InitProject {
  private readonly dependencies: InitProjectDependencies

  constructor(dependencies: InitProjectDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: InitProjectInput): Promise<InitProjectResult> {
    const canPrompt = input.interactive === true && input.yes !== true
    const projectTarget = await this.resolveProjectTarget(input, canPrompt)
    const router = await this.resolveFeature(
      input.router,
      canPrompt,
      '是否启用 @actview/router 路由？',
      '--router',
      '--no-router',
    )
    const store = await this.resolveFeature(
      input.store,
      canPrompt,
      '是否启用 @actview/store 状态管理？',
      '--store',
      '--no-store',
    )
    const packageManager = await this.resolvePackageManager(
      input.packageManager,
      canPrompt,
    )
    const install = await this.resolveInstall(input.install, canPrompt)
    const features: FeatureSelection = { router, store }
    const projectOptions: ProjectOptions = {
      name: projectTarget.name,
      targetDir: projectTarget.targetDir,
      features,
      packageManager,
      install,
      force: input.force === true,
    }
    assertValidProjectOptions(projectOptions)

    const manifest = this.dependencies.versionProvider.getManifest()
    const plan = createScaffoldPlan({ features, packageManager, manifest })
    const files = await this.dependencies.templateRenderer.render({
      plan,
      context: buildTemplateContext(projectOptions, plan),
    })
    await this.dependencies.projectWriter.write(files, {
      targetDir: projectOptions.targetDir,
      force: projectOptions.force,
    })

    const installCommand = formatCommand(getInstallCommand(packageManager))
    const devCommand = formatCommand(getDevCommand(packageManager))
    let installed = false

    if (install) {
      try {
        await this.dependencies.dependencyInstaller.install({
          targetDir: projectOptions.targetDir,
          packageManager,
        })
        installed = true
      } catch (error) {
        throw new CliError(
          `项目已生成，但依赖安装失败：${errorMessage(error)}`,
          {
            code: 'DEPENDENCY_INSTALL_FAILED',
            hint: `进入 ${projectOptions.targetDir} 后运行 \`${installCommand}\` 重试，然后运行 \`${devCommand}\`。`,
            cause: error,
          },
        )
      }
    }

    return {
      projectName: projectOptions.name,
      targetDir: projectOptions.targetDir,
      features,
      packageManager,
      installed,
      installCommand,
      devCommand,
    }
  }

  private async resolveProjectTarget(
    input: InitProjectInput,
    canPrompt: boolean,
  ): Promise<{ name: string; targetDir: string }> {
    let target = input.target?.trim()

    if (!target) {
      if (!canPrompt) {
        throw new CliError('缺少项目目录', {
          code: 'MISSING_PROJECT_TARGET',
          hint: '非交互模式请使用 actview init <目录>，并显式指定 --router 或 --no-router、--store 或 --no-store。',
        })
      }
      const answer = await this.dependencies.prompter.text({
        message: '项目名称或目录',
        placeholder: 'my-actview-app',
        initialValue: 'actview-app',
        validate: (value) => {
          if (!value.trim()) return '请输入项目名称或目录'
          return validateProjectName(basename(resolve(input.cwd, value.trim())))
        },
      })
      target = answer.trim()
    }

    const targetDir = resolve(input.cwd, target)
    const name = basename(targetDir)
    const nameError = validateProjectName(name)
    if (nameError) {
      throw new CliError(nameError, {
        code: 'INVALID_PROJECT_NAME',
        hint: '项目目录的最终名称需要符合 npm 包名规则。',
      })
    }

    return { name, targetDir }
  }

  private async resolveFeature(
    value: boolean | undefined,
    canPrompt: boolean,
    question: string,
    enabledFlag: string,
    disabledFlag: string,
  ): Promise<boolean> {
    if (value !== undefined) return value
    if (!canPrompt) {
      throw new CliError(
        `非交互模式必须明确指定 ${enabledFlag} 或 ${disabledFlag}`,
        {
          code: 'MISSING_FEATURE_CHOICE',
          hint: 'router 和 store 都需要用户明确选择；--yes 不会替你作答。',
        },
      )
    }
    return this.dependencies.prompter.confirm({
      message: question,
      initialValue: true,
    })
  }

  private async resolvePackageManager(
    value: PackageManager | undefined,
    canPrompt: boolean,
  ): Promise<PackageManager> {
    if (value !== undefined) {
      if (!isPackageManager(value)) {
        throw new CliError(`不支持的包管理器：${String(value)}`, {
          code: 'INVALID_PACKAGE_MANAGER',
        })
      }
      return value
    }

    const detected = this.dependencies.packageManagerDetector.detect()
    const fallback = detected ?? 'npm'
    if (!canPrompt) return fallback

    return this.dependencies.prompter.select<PackageManager>({
      message: '使用哪个包管理器？',
      options: [
        { value: 'pnpm', label: 'pnpm', hint: '推荐' },
        { value: 'npm', label: 'npm' },
        { value: 'yarn', label: 'yarn', hint: 'Classic / Berry' },
        { value: 'bun', label: 'bun' },
      ],
      initialValue: fallback,
    })
  }

  private async resolveInstall(
    value: boolean | undefined,
    canPrompt: boolean,
  ): Promise<boolean> {
    if (value !== undefined) return value
    if (!canPrompt) return false
    return this.dependencies.prompter.confirm({
      message: '现在安装依赖？',
      initialValue: true,
    })
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
