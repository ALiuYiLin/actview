import { DEFAULT_THEME } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import type {
  ComponentSourceProvider,
  ProjectWriter,
} from '../ports/index.ts'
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
    const theme = input.theme ?? DEFAULT_THEME
    const { componentSourceProvider, projectWriter } = this.dependencies
    const themes = await componentSourceProvider.listThemes()
    if (!themes.includes(theme)) {
      throw new CliError(`主题 "${theme}" 不存在`, {
        code: 'THEME_NOT_FOUND',
        hint: `可用主题：${themes.join(', ')}`,
      })
    }

    const tokensCss = await componentSourceProvider.readThemeTokens(theme)
    const writeResult = await projectWriter.write(
      [
        {
          path: 'components/theme.css',
          contents: tokensCss,
        },
      ],
      { targetDir: input.cwd, force: input.force },
    )

    return {
      theme,
      written: writeResult.written,
      skipped: writeResult.skipped,
    }
  }
}
