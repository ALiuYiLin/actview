// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import {
  createScaffoldPlan,
  formatCommand,
  getDevCommand,
  getInstallCommand,
  parseVersionManifest,
  validateProjectName,
} from '../src/domain/index.ts'
import type { FeatureSelection } from '../src/domain/index.ts'
import { EnvironmentPackageManagerDetector } from '../src/infrastructure/index.ts'
import { CliError } from '../src/shared/index.ts'

const manifest = parseVersionManifest(
  JSON.parse(
    await readFile(
      new URL('../src/config/versions.json', import.meta.url),
      'utf8',
    ),
  ) as unknown,
)

describe('project name validation', () => {
  it.each(['my-app', 'actview2', 'a.b_c'])('accepts %s', (name) => {
    expect(validateProjectName(name)).toBeUndefined()
  })

  it.each(['', 'MyApp', '.hidden', 'node_modules', 'has space', 'a/b', '中文'])(
    'rejects %j',
    (name) => {
      expect(validateProjectName(name)).toBeTypeOf('string')
    },
  )
})

describe('scaffold plan', () => {
  it.each([
    [{ router: false, store: false }, 'npm', ['base']],
    [{ router: true, store: false }, 'npm', ['base', 'router']],
    [{ router: false, store: true }, 'yarn', ['base', 'store']],
    [
      { router: true, store: true },
      'pnpm',
      ['base', 'router', 'store', 'pnpm'],
    ],
  ] satisfies Array<[FeatureSelection, 'npm' | 'yarn' | 'pnpm', string[]]>)(
    'selects layers for %j with %s',
    (features, packageManager, layers) => {
      const plan = createScaffoldPlan({ features, packageManager, manifest })
      expect(plan.templateLayers).toEqual(layers)
    },
  )

  it('includes router/store dependencies only when enabled', () => {
    const none = createScaffoldPlan({
      features: { router: false, store: false },
      packageManager: 'npm',
      manifest,
    })
    const all = createScaffoldPlan({
      features: { router: true, store: true },
      packageManager: 'npm',
      manifest,
    })

    expect(none.dependencies.dependencies).toEqual({
      actview: '^5.0.1',
      '@actview/jsx': '^2.0.0',
    })
    expect(all.dependencies.dependencies).toMatchObject({
      actview: '^5.0.1',
      '@actview/jsx': '^2.0.0',
      '@actview/router': '^1.0.20',
      '@actview/store': '^1.0.0',
    })
    expect(all.dependencies.devDependencies).toMatchObject({
      '@actview/compiler': '^1.0.0',
      vite: '^6.4.3',
    })
  })
})

describe('package manager commands', () => {
  it('builds install and dev commands', () => {
    expect(getInstallCommand('pnpm')).toEqual({
      command: 'pnpm',
      args: ['install'],
    })
    expect(formatCommand(getDevCommand('npm'))).toBe('npm run dev')
    expect(formatCommand(getDevCommand('pnpm'))).toBe('pnpm dev')
    expect(formatCommand(getDevCommand('yarn'))).toBe('yarn dev')
    expect(formatCommand(getDevCommand('bun'))).toBe('bun run dev')
  })

  it('detects the invoking package manager from npm_config_user_agent', () => {
    expect(
      new EnvironmentPackageManagerDetector({
        npm_config_user_agent: 'pnpm/11.22.0 npm/? node/v24.0.0 win32 x64',
      }).detect(),
    ).toBe('pnpm')
    expect(
      new EnvironmentPackageManagerDetector({
        npm_config_user_agent: 'yarn/1.22.22 npm/? node/v24.0.0',
      }).detect(),
    ).toBe('yarn')
    expect(new EnvironmentPackageManagerDetector({}).detect()).toBeUndefined()
    expect(
      new EnvironmentPackageManagerDetector({
        npm_config_user_agent: 'deno/2.0.0',
      }).detect(),
    ).toBeUndefined()
  })
})

describe('version manifest', () => {
  it('rejects malformed manifests', () => {
    expectCliErrorCode(
      () => parseVersionManifest({ dependencies: {}, devDependencies: {} }),
      'INVALID_VERSION_MANIFEST',
    )
    expectCliErrorCode(
      () =>
        parseVersionManifest({
          dependencies: { actview: 5 },
          featureDependencies: { router: {}, store: {} },
          devDependencies: {},
        }),
      'INVALID_VERSION_MANIFEST',
    )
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
