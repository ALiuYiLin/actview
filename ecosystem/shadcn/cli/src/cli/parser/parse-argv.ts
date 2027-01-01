import {
  isComponentName,
  listComponentNames,
} from '../../domain/index.ts'
import type { ComponentName } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

export type HelpTopic = 'add' | 'init' | 'list'

export type ThemeOptionKey =
  | 'style'
  | 'theme'
  | 'baseColor'
  | 'chartColor'
  | 'font'
  | 'heading'
  | 'radius'

export type ThemeOptions = Partial<Record<ThemeOptionKey, string>>

export type ParsedCommand =
  | { kind: 'help'; topic?: HelpTopic }
  | { kind: 'version' }
  | { kind: 'list' }
  | {
      kind: 'add'
      options: {
        component: ComponentName
        force: boolean
        overwriteTheme: boolean
      }
    }
  | {
      kind: 'init'
      options: ThemeOptions & { overwriteTheme: boolean }
    }

const HELP_FLAGS = new Set(['-h', '--help'])
const VERSION_FLAGS = new Set(['-v', '--version'])
const HELP_TOPICS = new Set<HelpTopic>(['add', 'init', 'list'])
const VALUE_OPTIONS = new Map<string, ThemeOptionKey>([
  ['--style', 'style'],
  ['-s', 'style'],
  ['--theme', 'theme'],
  ['-t', 'theme'],
  ['--base-color', 'baseColor'],
  ['--chart-color', 'chartColor'],
  ['--font', 'font'],
  ['--heading', 'heading'],
  ['--radius', 'radius'],
])

export function parseArgv(argv: readonly string[]): ParsedCommand {
  if (argv.length === 0) return { kind: 'help' }

  const [command, ...rest] = argv
  if (command && HELP_FLAGS.has(command)) return { kind: 'help' }
  if (command === 'help') {
    const topic = rest[0]
    return {
      kind: 'help',
      topic: topic && HELP_TOPICS.has(topic as HelpTopic)
        ? topic as HelpTopic
        : undefined,
    }
  }
  if (command && VERSION_FLAGS.has(command)) return { kind: 'version' }
  if (command === 'version') return { kind: 'version' }

  if (command === 'list') {
    if (rest.some((token) => HELP_FLAGS.has(token))) {
      return { kind: 'help', topic: 'list' }
    }
    if (rest.length > 0) {
      throw new CliError(`list 不接受参数：${rest[0]}`, {
        code: 'UNEXPECTED_ARGUMENT',
        hint: '运行 shadcn-actview list --help 查看用法。',
      })
    }
    return { kind: 'list' }
  }

  if (command !== 'add' && command !== 'init') {
    throw new CliError(`未知命令：${command ?? ''}`, {
      code: 'UNKNOWN_COMMAND',
      hint: '运行 shadcn-actview --help 查看可用命令。',
    })
  }

  if (rest.some((token) => HELP_FLAGS.has(token))) {
    return { kind: 'help', topic: command }
  }

  const parsed = parseModuleOptions(rest, command)
  if (command === 'init') {
    if (parsed.positionals.length > 0) {
      throw new CliError(`init 不接受位置参数：${parsed.positionals[0]}`, {
        code: 'UNEXPECTED_ARGUMENT',
      })
    }
    return {
      kind: 'init',
      options: {
        ...parsed.options,
        overwriteTheme: parsed.overwriteTheme,
      },
    }
  }

  if (parsed.positionals.length === 0) {
    throw new CliError('缺少组件名', {
      code: 'MISSING_COMPONENT',
      hint: `可用组件：${listComponentNames().join(', ')}`,
    })
  }
  if (parsed.positionals.length > 1) {
    throw new CliError('add 只能接收一个组件名', {
      code: 'TOO_MANY_COMPONENTS',
    })
  }

  const component = parsed.positionals[0]!
  if (!isComponentName(component)) {
    throw new CliError(`未知组件：${component}`, {
      code: 'UNKNOWN_COMPONENT',
      hint: `可用组件：${listComponentNames().join(', ')}`,
    })
  }

  return {
    kind: 'add',
    options: {
      component,
      force: parsed.force,
      overwriteTheme: parsed.overwriteTheme,
    },
  }
}

interface ParsedModuleOptions {
  options: ThemeOptions
  force: boolean
  overwriteTheme: boolean
  positionals: string[]
}

function parseModuleOptions(
  args: readonly string[],
  command: 'add' | 'init',
): ParsedModuleOptions {
  const options: ThemeOptions = {}
  let force = false
  let overwriteTheme = false
  const positionals: string[] = []
  const allowThemeOptions = command === 'init'

  for (let index = 0; index < args.length; index += 1) {
    const token = args[index] ?? ''
    if (token === '--overwrite-theme') {
      overwriteTheme = true
      continue
    }
    if (token === '--force' || token === '-f') {
      if (command === 'init') {
        throw new CliError('init 不支持 --force', {
          code: 'UNKNOWN_OPTION',
          hint: '如需重建已存在的 theme.css，请使用 --overwrite-theme。',
        })
      }
      force = true
      continue
    }

    const equalsIndex = token.startsWith('--') ? token.indexOf('=') : -1
    if (equalsIndex > 0) {
      const flag = token.slice(0, equalsIndex)
      const key = allowThemeOptions ? VALUE_OPTIONS.get(flag) : undefined
      if (!key) {
        throw new CliError(`未知选项：${flag}`, {
          code: 'UNKNOWN_OPTION',
          hint: `运行 shadcn-actview ${command} --help 查看支持的选项。`,
        })
      }
      const value = token.slice(equalsIndex + 1)
      if (!value) {
        throw missingOptionValue(`选项 ${flag}`)
      }
      options[key] = value
      continue
    }

    const key = allowThemeOptions ? VALUE_OPTIONS.get(token) : undefined
    if (key) {
      const value = args[index + 1]
      if (!value || value.startsWith('-')) {
        throw missingOptionValue(`选项 ${token}`)
      }
      options[key] = value
      index += 1
      continue
    }

    if (token.startsWith('-')) {
      throw new CliError(`未知选项：${token}`, {
        code: 'UNKNOWN_OPTION',
        hint: `运行 shadcn-actview ${command} --help 查看支持的选项。`,
      })
    }
    positionals.push(token)
  }

  return { options, force, overwriteTheme, positionals }
}

function missingOptionValue(label: string): CliError {
  return new CliError(`${label} 缺少值`, {
    code: 'MISSING_OPTION_VALUE',
  })
}
