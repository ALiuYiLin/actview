import { isPackageManager } from '../../domain/index.ts'
import type { PackageManager } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'
import { INIT_OPTION_SCHEMA } from './option-schema.ts'
import type {
  BooleanInitOption,
  InitOptionDefinition,
} from './option-schema.ts'

export interface InitOptions {
  target?: string
  router?: boolean
  store?: boolean
  packageManager?: PackageManager
  install?: boolean
  yes: boolean
  force: boolean
}

export type ParsedCommand =
  | { kind: 'help'; topic?: 'init' }
  | { kind: 'version' }
  | { kind: 'init'; options: InitOptions }

const HELP_FLAGS = new Set(['-h', '--help'])
const VERSION_FLAGS = new Set(['-v', '--version'])

export function parseArgv(argv: readonly string[]): ParsedCommand {
  if (argv.length === 0) return { kind: 'help' }

  const [command, ...rest] = argv
  if (command && HELP_FLAGS.has(command)) return { kind: 'help' }
  if (command === 'help') {
    return { kind: 'help', topic: rest[0] === 'init' ? 'init' : undefined }
  }
  if (command && VERSION_FLAGS.has(command)) return { kind: 'version' }
  if (command === 'version') return { kind: 'version' }

  if (command !== 'init') {
    throw new CliError(`未知命令：${command ?? ''}`, {
      code: 'UNKNOWN_COMMAND',
      hint: '运行 actview --help 查看可用命令。',
    })
  }

  if (rest.some((token) => HELP_FLAGS.has(token))) {
    return { kind: 'help', topic: 'init' }
  }

  return { kind: 'init', options: parseInitOptions(rest) }
}

function parseInitOptions(args: readonly string[]): InitOptions {
  let target: string | undefined
  let packageManager: PackageManager | undefined
  let stopParsingOptions = false
  const booleans: Partial<Record<BooleanInitOption, boolean>> = {}

  for (let index = 0; index < args.length; index += 1) {
    const token = args[index] ?? ''

    if (stopParsingOptions) {
      target = assignTarget(target, token)
      continue
    }
    if (token === '--') {
      stopParsingOptions = true
      continue
    }
    if (!token.startsWith('-') || token === '-') {
      target = assignTarget(target, token)
      continue
    }

    const equalsIndex = token.indexOf('=')
    const flag = equalsIndex === -1 ? token : token.slice(0, equalsIndex)
    const definition: InitOptionDefinition | undefined =
      INIT_OPTION_SCHEMA[flag]
    if (!definition) {
      throw new CliError(`未知选项：${flag}`, {
        code: 'UNKNOWN_OPTION',
        hint: '运行 actview init --help 查看 init 支持的选项。',
      })
    }

    if (definition.kind === 'boolean') {
      if (equalsIndex !== -1) {
        throw new CliError(`选项 ${flag} 不接受值`, {
          code: 'UNEXPECTED_OPTION_VALUE',
        })
      }
      const previous = booleans[definition.key]
      if (previous !== undefined && previous !== definition.value) {
        throw new CliError(`选项冲突：${flag}`, {
          code: 'CONFLICTING_OPTIONS',
        })
      }
      booleans[definition.key] = definition.value
      continue
    }

    let value: string | undefined
    if (equalsIndex !== -1) {
      value = token.slice(equalsIndex + 1)
    } else {
      value = args[index + 1]
      index += 1
    }
    if (!value || value.startsWith('-')) {
      throw new CliError('选项 --pm 缺少包管理器名称', {
        code: 'MISSING_OPTION_VALUE',
        hint: '可选值：npm、pnpm、yarn、bun。',
      })
    }
    if (!isPackageManager(value)) {
      throw new CliError(`不支持的包管理器：${value}`, {
        code: 'INVALID_PACKAGE_MANAGER',
        hint: '可选值：npm、pnpm、yarn、bun。',
      })
    }
    if (packageManager !== undefined && packageManager !== value) {
      throw new CliError(`选项冲突：--pm ${packageManager} 与 --pm ${value}`, {
        code: 'CONFLICTING_OPTIONS',
      })
    }
    packageManager = value
  }

  return {
    target,
    router: booleans.router,
    store: booleans.store,
    packageManager,
    install: booleans.install,
    yes: booleans.yes ?? false,
    force: booleans.force ?? false,
  }
}

function assignTarget(current: string | undefined, value: string): string {
  if (current !== undefined) {
    throw new CliError('actview init 只能接收一个项目目录', {
      code: 'TOO_MANY_TARGETS',
    })
  }
  if (!value) {
    throw new CliError('项目目录不能为空', { code: 'EMPTY_TARGET' })
  }
  return value
}
