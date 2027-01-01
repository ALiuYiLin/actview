// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { CliError } from '../src/shared/index.ts'
import { parseArgv } from '../src/cli/parser/index.ts'

describe('parseArgv', () => {
  it('shows help when called without arguments', () => {
    expect(parseArgv([])).toEqual({ kind: 'help' })
    expect(parseArgv(['--help'])).toEqual({ kind: 'help' })
    expect(parseArgv(['help', 'init'])).toEqual({ kind: 'help', topic: 'init' })
  })

  it('recognizes the version command', () => {
    expect(parseArgv(['--version'])).toEqual({ kind: 'version' })
    expect(parseArgv(['version'])).toEqual({ kind: 'version' })
  })

  it('parses init options before and after the target', () => {
    expect(
      parseArgv([
        'init',
        '--router',
        'my-app',
        '--no-store',
        '--pm=pnpm',
        '--no-install',
      ]),
    ).toEqual({
      kind: 'init',
      options: {
        target: 'my-app',
        router: true,
        store: false,
        packageManager: 'pnpm',
        install: false,
        yes: false,
        force: false,
      },
    })
  })

  it('supports short flags and -- as the end of options', () => {
    expect(parseArgv(['init', '-y', '-f', '--', '--my-app'])).toMatchObject({
      kind: 'init',
      options: {
        target: '--my-app',
        yes: true,
        force: true,
      },
    })
  })

  it('shows init help when --help appears after init', () => {
    expect(parseArgv(['init', 'my-app', '--help'])).toEqual({
      kind: 'help',
      topic: 'init',
    })
  })

  it.each([
    [['deploy'], 'UNKNOWN_COMMAND'],
    [['init', '--unknown'], 'UNKNOWN_OPTION'],
    [['init', '--router', '--no-router'], 'CONFLICTING_OPTIONS'],
    [['init', '--pm'], 'MISSING_OPTION_VALUE'],
    [['init', '--pm', 'deno'], 'INVALID_PACKAGE_MANAGER'],
    [['init', 'a', 'b'], 'TOO_MANY_TARGETS'],
    [['init', '--router=true'], 'UNEXPECTED_OPTION_VALUE'],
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
