import type {
  ComponentSourceProvider,
  ProjectConfigStore,
  ProjectPathResolver,
  ProjectWriter,
} from '../ports/index.ts'
import {
  DEFAULT_COMPONENTS_ALIAS,
  DEFAULT_UI_ALIAS,
} from '../../domain/index.ts'
import { formatThemeCss } from '../theme/format-theme-css.ts'
import { resolveThemeConfig } from '../theme/resolve-theme-config.ts'
import type { InitThemeInput, InitThemeResult } from './types.ts'

export interface InitThemeDependencies {
  componentSourceProvider: ComponentSourceProvider
  projectConfigStore: ProjectConfigStore
  projectPathResolver: ProjectPathResolver
  projectWriter: ProjectWriter
}

export class InitTheme {
  private readonly dependencies: InitThemeDependencies

  constructor(dependencies: InitThemeDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: InitThemeInput): Promise<InitThemeResult> {
    const {
      componentSourceProvider,
      projectConfigStore,
      projectPathResolver,
      projectWriter,
    } = this.dependencies
    const existing = await projectConfigStore.read(input.cwd)
    const config = await resolveThemeConfig(
      input,
      componentSourceProvider,
      existing ?? {},
    )
    const aliases = existing?.aliases ?? {
      components: DEFAULT_COMPONENTS_ALIAS,
      ui: DEFAULT_UI_ALIAS,
    }
    const paths = await projectPathResolver.resolve(input.cwd, aliases)

    const tokensCss = await componentSourceProvider.readThemeTokens(config)
    await projectConfigStore.write(input.cwd, { ...config, aliases })
    const writeResult = await projectWriter.write(
      [
        {
          path: paths.themeFile,
          contents: formatThemeCss(config, tokensCss),
          skipIfExists: true,
        },
      ],
      { targetDir: input.cwd, force: input.overwriteTheme },
    )

    return {
      config,
      written: ['components.json', ...writeResult.written],
      skipped: writeResult.skipped,
      warnings: paths.warnings,
    }
  }
}
