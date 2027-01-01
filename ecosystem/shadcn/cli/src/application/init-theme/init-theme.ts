import type {
  ComponentSourceProvider,
  ProjectWriter,
} from '../ports/index.ts'
import { formatThemeCss } from '../theme/format-theme-css.ts'
import { resolveThemeConfig } from '../theme/resolve-theme-config.ts'
import type { InitThemeInput, InitThemeResult } from './types.ts'

export interface InitThemeDependencies {
  componentSourceProvider: ComponentSourceProvider
  projectWriter: ProjectWriter
}

export class InitTheme {
  private readonly dependencies: InitThemeDependencies

  constructor(dependencies: InitThemeDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: InitThemeInput): Promise<InitThemeResult> {
    const { componentSourceProvider, projectWriter } = this.dependencies
    const config = await resolveThemeConfig(input, componentSourceProvider)

    const tokensCss = await componentSourceProvider.readThemeTokens(config)
    const writeResult = await projectWriter.write(
      [
        {
          path: 'components/theme.css',
          contents: formatThemeCss(config, tokensCss),
        },
      ],
      { targetDir: input.cwd, force: input.force },
    )

    return {
      config,
      written: writeResult.written,
      skipped: writeResult.skipped,
    }
  }
}
