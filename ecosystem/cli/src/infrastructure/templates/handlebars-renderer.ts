import { readFile } from 'node:fs/promises'
import Handlebars from 'handlebars'
import type {
  ProjectFile,
  TemplateRenderer,
  TemplateRenderRequest,
} from '../../application/index.ts'
import { registerTemplateHelpers } from './helpers.ts'
import { collectTemplateFiles } from './template-catalog.ts'

export class HandlebarsTemplateRenderer implements TemplateRenderer {
  private readonly templatesRoot: string
  private readonly handlebars = Handlebars.create()

  constructor(templatesRoot: string) {
    this.templatesRoot = templatesRoot
    registerTemplateHelpers(this.handlebars)
  }

  async render(
    request: TemplateRenderRequest,
  ): Promise<readonly ProjectFile[]> {
    const entries = await collectTemplateFiles(
      this.templatesRoot,
      request.plan.templateLayers,
    )
    const files: ProjectFile[] = []

    for (const entry of entries) {
      if (entry.render) {
        const source = await readFile(entry.absolutePath, 'utf8')
        const template = this.handlebars.compile(source, {
          noEscape: true,
          strict: false,
        })
        files.push({
          path: entry.outputPath,
          contents: template(request.context),
        })
      } else {
        files.push({
          path: entry.outputPath,
          contents: await readFile(entry.absolutePath),
        })
      }
    }

    return files
  }
}
