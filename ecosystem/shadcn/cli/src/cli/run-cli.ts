import type {
  AddComponent,
  InitTheme,
  ListCatalog,
} from '../application/index.ts'
import { CliError } from '../shared/index.ts'
import {
  formatAddResult,
  formatCliError,
  formatHelp,
  formatInitResult,
  formatListResult,
  formatUnexpectedError,
  formatVersion,
} from './output/index.ts'
import { parseArgv } from './parser/index.ts'

export interface CliRunOptions {
  cwd: string
  version: string
}

export interface CliDependencies {
  addComponent: AddComponent
  initTheme: InitTheme
  listCatalog: ListCatalog
}

export async function runCli(
  argv: readonly string[],
  dependencies: CliDependencies,
  options: CliRunOptions,
): Promise<number> {
  try {
    const command = parseArgv(argv)

    switch (command.kind) {
      case 'help':
        console.log(formatHelp(command.topic, options.version))
        return 0
      case 'version':
        console.log(formatVersion(options.version))
        return 0
      case 'list': {
        const result = await dependencies.listCatalog.execute()
        console.log(formatListResult(result))
        return 0
      }
      case 'init': {
        const result = await dependencies.initTheme.execute({
          style: command.options.style,
          theme: command.options.theme,
          baseColor: command.options.baseColor,
          chartColor: command.options.chartColor,
          font: command.options.font,
          heading: command.options.heading,
          radius: command.options.radius,
          cwd: options.cwd,
          force: command.options.force,
        })
        console.log(formatInitResult(result))
        return 0
      }
      case 'add': {
        const result = await dependencies.addComponent.execute({
          component: command.options.component,
          style: command.options.style,
          theme: command.options.theme,
          baseColor: command.options.baseColor,
          chartColor: command.options.chartColor,
          font: command.options.font,
          heading: command.options.heading,
          radius: command.options.radius,
          cwd: options.cwd,
          force: command.options.force,
        })
        console.log(formatAddResult(result))
        return 0
      }
    }
  } catch (error) {
    const debug = process.env.SHADCN_ACTVIEW_DEBUG === '1'
    if (error instanceof CliError) {
      console.error(formatCliError(error, debug))
      return 1
    }
    console.error(formatUnexpectedError(error, debug))
    return 1
  }
}
