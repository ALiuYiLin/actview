import {
  DEFAULT_THEME,
  getComponentSpec,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import type {
  ComponentSourceProvider,
  ProjectFile,
  ProjectWriter,
} from '../ports/index.ts'
import type {
  AddComponentInput,
  AddComponentResult,
} from './types.ts'

export interface AddComponentDependencies {
  componentSourceProvider: ComponentSourceProvider
  projectWriter: ProjectWriter
}

export class AddComponent {
  private readonly dependencies: AddComponentDependencies

  constructor(dependencies: AddComponentDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: AddComponentInput): Promise<AddComponentResult> {
    const spec = getComponentSpec(input.component)
    const theme = input.theme ?? DEFAULT_THEME
    const { componentSourceProvider, projectWriter } = this.dependencies
    const themes = await componentSourceProvider.listThemes()
    if (!themes.includes(theme)) {
      throw new CliError(`主题 "${theme}" 不存在`, {
        code: 'THEME_NOT_FOUND',
        hint: `可用主题：${themes.join(', ')}`,
      })
    }

    const [source, componentCss, tokensCss] = await Promise.all([
      componentSourceProvider.readComponentSource(input.component),
      componentSourceProvider.readThemeComponentCss(theme, input.component),
      componentSourceProvider.readThemeTokens(theme),
    ])

    const files: ProjectFile[] = [
      {
        path: `components/${input.component}.tsx`,
        contents: `import './${spec.css}'\n${source}`,
      },
      {
        path: `components/${spec.css}`,
        contents: `@import './theme.css';\n\n${componentCss}`,
      },
      {
        path: 'components/theme.css',
        contents: tokensCss,
        skipIfExists: true,
      },
    ]
    const writeResult = await projectWriter.write(files, {
      targetDir: input.cwd,
      force: input.force,
    })

    return {
      component: input.component,
      theme,
      written: writeResult.written,
      skipped: writeResult.skipped,
      dependencies: spec.dependencies,
    }
  }
}
