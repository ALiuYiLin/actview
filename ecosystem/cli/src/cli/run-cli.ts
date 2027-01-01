import type { InitProject } from '../application/index.ts'
import { CliError } from '../shared/index.ts'
import { runInitCommand } from './commands/index.ts'
import {
  formatCliError,
  formatHelp,
  formatInitResult,
  formatUnexpectedError,
  formatVersion,
} from './output/index.ts'
import { parseArgv } from './parser/index.ts'

export interface CliRunOptions {
  cwd: string
  interactive: boolean
  version: string
}

export interface CliDependencies {
  initProject: InitProject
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
      case 'init': {
        const result = await runInitCommand(
          command.options,
          { cwd: options.cwd, interactive: options.interactive },
          dependencies.initProject,
        )
        console.log(formatInitResult(result, options.cwd))
        return 0
      }
    }
  } catch (error) {
    const debug = process.env.ACTVIEW_CLI_DEBUG === '1'
    if (error instanceof CliError) {
      if (error.code === 'PROMPT_CANCELLED') return 1
      console.error(formatCliError(error, debug))
      return 1
    }
    console.error(formatUnexpectedError(error, debug))
    return 1
  }
}
