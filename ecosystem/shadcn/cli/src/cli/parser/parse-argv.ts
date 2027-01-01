import {
  isComponentName,
  listComponentNames,
} from '../../domain/index.ts'
import type { ComponentName } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

export type HelpTopic = 'add' | 'init' | 'list'

export type ParsedCommand =
  | { kind: 'help'; topic?: HelpTopic }
  | { kind: 'version' }
  | { kind: 'list' }
  | {
      kind: 'add'
      options: { component: ComponentName; theme?: string; force: boolean }
    }
  | {
      kind: 'init'
      options: { theme?: string; force: boolean }
    }

const HELP_FLAGS = new Set(['-h', '--help'])
const VERSION_FLAGS = new Set(['-v', '--version'])
const HELP_TOPICS = new Set<HelpTopic>(['add', 'init', 'list'])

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
      options: { theme: parsed.theme, force: parsed.force },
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
      theme: parsed.theme,
      force: parsed.force,
    },
  }
}

interface ModuleOptions {
  theme?: string
  force: boolean
  positionals: string[]
}

function parseModuleOptions(
  args: readonly string[],
  command: 'add' | 'init',
): ModuleOptions {
  let theme: string | undefined
  let force = false
  const positionals: string[] = []

  for (let index = 0; index < args.length; index += 1) {
    const token = args[index] ?? ''
    if (token === '--force' || token === '-f') {
      force = true
      continue
    }
    if (token === '--theme' || token === '-t') {
      const value = args[index + 1]
      if (!value || value.startsWith('-')) {
        throw new CliError('选项 --theme 缺少主题名称', {
          code: 'MISSING_OPTION_VALUE',
          hint: '例如：--theme luma',
        })
      }
      theme = value
      index += 1
      continue
    }
    if (token.startsWith('--theme=')) {
      const value = token.slice('--theme='.length)
      if (!value) {
        throw new CliError('选项 --theme 缺少主题名称', {
          code: 'MISSING_OPTION_VALUE',
          hint: '例如：--theme luma',
        })
      }
      theme = value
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

  return { theme, force, positionals }
}
