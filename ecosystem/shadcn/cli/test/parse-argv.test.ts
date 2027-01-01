import { describe, expect, it } from 'vitest'
import { parseArgv } from '../src/cli/parser/index.ts'
import { CliError } from '../src/shared/index.ts'

describe('parseArgv', () => {
  it('shows help for no arguments and help flags', () => {
    expect(parseArgv([])).toEqual({ kind: 'help' })
    expect(parseArgv(['--help'])).toEqual({ kind: 'help' })
    expect(parseArgv(['help', 'add'])).toEqual({ kind: 'help', topic: 'add' })
  })

  it('recognizes version', () => {
    expect(parseArgv(['--version'])).toEqual({ kind: 'version' })
    expect(parseArgv(['version'])).toEqual({ kind: 'version' })
  })

  it('parses add defaults and theme options', () => {
    expect(parseArgv(['add', 'button'])).toEqual({
      kind: 'add',
      options: { component: 'button', theme: undefined, force: false },
    })
    expect(
      parseArgv(['add', 'dialog', '--theme', 'lyra', '--force']),
    ).toEqual({
      kind: 'add',
      options: { component: 'dialog', theme: 'lyra', force: true },
    })
    expect(parseArgv(['add', '-t', 'sera', 'button'])).toMatchObject({
      kind: 'add',
      options: { component: 'button', theme: 'sera' },
    })
  })

  it('parses init and list', () => {
    expect(parseArgv(['init', '--theme=lyra'])).toEqual({
      kind: 'init',
      options: { theme: 'lyra', force: false },
    })
    expect(parseArgv(['list'])).toEqual({ kind: 'list' })
    expect(parseArgv(['list', '--help'])).toEqual({
      kind: 'help',
      topic: 'list',
    })
  })

  it.each([
    [['deploy'], 'UNKNOWN_COMMAND'],
    [['add'], 'MISSING_COMPONENT'],
    [['add', 'button', 'dialog'], 'TOO_MANY_COMPONENTS'],
    [['add', 'unknown'], 'UNKNOWN_COMPONENT'],
    [['add', 'button', '--unknown'], 'UNKNOWN_OPTION'],
    [['add', 'button', '--theme'], 'MISSING_OPTION_VALUE'],
    [['init', 'extra'], 'UNEXPECTED_ARGUMENT'],
    [['list', 'extra'], 'UNEXPECTED_ARGUMENT'],
  ])('rejects invalid argv %j', (argv, code) => {
    expectCliErrorCode(() => parseArgv(argv), code)
  })
})

function expectCliErrorCode(action: () => unknown, code: string): void {
  try {
    action()
  } catch (error) {
    expect(error).toBeInstanceOf(CliError)
    expect((error as CliError).code).toBe(code)
    return
  }
  throw new Error(`Expected CliError with code ${code}`)
}
