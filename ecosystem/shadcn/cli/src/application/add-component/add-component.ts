import {
  getComponentSpec,
} from '../../domain/index.ts'
import type {
  ComponentSourceProvider,
  ProjectFile,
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
  projectWriter: ProjectWriter
}

export class AddComponent {
  private readonly dependencies: AddComponentDependencies

  constructor(dependencies: AddComponentDependencies) {
    this.dependencies = dependencies
  }

  async execute(input: AddComponentInput): Promise<AddComponentResult> {
    const spec = getComponentSpec(input.component)
    const { componentSourceProvider, projectWriter } = this.dependencies
    const config = await resolveThemeConfig(input, componentSourceProvider)

    const [sources, componentCss, tokensCss] = await Promise.all([
      componentSourceProvider.readComponentSources(input.component),
      componentSourceProvider.readStyleComponentCss(
        config.style,
        input.component,
      ),
      componentSourceProvider.readThemeTokens(config),
    ])

    const files: ProjectFile[] = []
    if ('files' in spec) {
      const directory = `components/${input.component}`
      for (const source of sources) {
        const contents = source.name.endsWith('.tsx')
          ? `import './${spec.css}'\n${source.contents}`
          : source.contents
        files.push({ path: `${directory}/${source.name}`, contents })
      }
      files.push({
        path: `${directory}/${spec.css}`,
        contents: `@import '../theme.css';\n\n${componentCss}`,
      })
    } else {
      const source = sources[0]
      files.push(
        {
          path: `components/${input.component}.tsx`,
          contents: `import './${spec.css}'\n${source.contents}`,
        },
        {
          path: `components/${spec.css}`,
          contents: `@import './theme.css';\n\n${componentCss}`,
        },
      )
    }
    files.push({
      path: 'components/theme.css',
      contents: formatThemeCss(config, tokensCss),
      skipIfExists: true,
    })
    const writeResult = await projectWriter.write(files, {
      targetDir: input.cwd,
      force: input.force,
    })

    return {
      component: input.component,
      config,
      written: writeResult.written,
      skipped: writeResult.skipped,
      dependencies: spec.dependencies,
    }
  }
}
