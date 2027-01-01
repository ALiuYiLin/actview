import path from 'node:path'
import {
  getComponentSpec,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import type {
  ComponentSourceProvider,
  ProjectConfigStore,
  ProjectFile,
  ProjectPathResolver,
  ProjectWriter,
} from '../ports/index.ts'
import { formatThemeCss } from '../theme/format-theme-css.ts'
import { resolveThemeConfig } from '../theme/resolve-theme-config.ts'
import type {
  AddComponentInput,
  AddComponentResult,
} from './types.ts'

export interface AddComponentDependencies {
  componentSourceProvider: ComponentSourceProvider
  projectConfigStore: ProjectConfigStore
  projectPathResolver: ProjectPathResolver
  projectWriter: ProjectWriter
}

function cssImportPath(
  componentDir: string,
  themeFile: string,
): string {
  const relative = path.posix.relative(componentDir, themeFile)
  return relative.startsWith('.') ? relative : `./${relative}`
}

export class AddComponent {
  private readonly dependencies: AddComponentDependencies

  constructor(dependencies: AddComponentDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: AddComponentInput): Promise<AddComponentResult> {
    const spec = getComponentSpec(input.component)
    const {
      componentSourceProvider,
      projectConfigStore,
      projectPathResolver,
      projectWriter,
    } = this.dependencies
    const projectConfig = await projectConfigStore.read(input.cwd)
    if (!projectConfig) {
      throw new CliError('未找到 components.json', {
        code: 'PROJECT_CONFIG_NOT_FOUND',
        hint: '请先在项目根目录执行 shadcn-actview init。',
      })
    }
    const config = await resolveThemeConfig(
      {},
      componentSourceProvider,
      projectConfig,
    )
    const paths = await projectPathResolver.resolve(
      input.cwd,
      projectConfig.aliases,
    )

    const [sources, componentCss, tokensCss] = await Promise.all([
      componentSourceProvider.readComponentSources(input.component),
      componentSourceProvider.readStyleComponentCss(
        config.style,
        input.component,
      ),
      componentSourceProvider.readThemeTokens(config),
    ])

    const directory = path.posix.join(paths.uiDir, input.component)
    const files: ProjectFile[] = []
    for (const source of sources) {
      const contents = source.name.endsWith('.tsx')
        ? `import './${spec.css}'\n${source.contents}`
        : source.contents
      files.push({ path: path.posix.join(directory, source.name), contents })
    }
    files.push({
      path: path.posix.join(directory, spec.css),
      contents: `@import '${cssImportPath(directory, paths.themeFile)}';\n\n${componentCss}`,
    })
    const writeResult = await projectWriter.write(files, {
      targetDir: input.cwd,
      force: input.force,
    })
    const themeResult = await projectWriter.write(
      [
        {
          path: paths.themeFile,
          contents: formatThemeCss(config, tokensCss),
          skipIfExists: true,
        },
      ],
      {
        targetDir: input.cwd,
        force: input.overwriteTheme,
      },
    )

    return {
      component: input.component,
      config,
      written: [...writeResult.written, ...themeResult.written],
      skipped: [...writeResult.skipped, ...themeResult.skipped],
      dependencies: spec.dependencies,
      warnings: paths.warnings,
    }
  }
}
