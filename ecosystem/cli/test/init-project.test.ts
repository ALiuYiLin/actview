// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { InitProject } from '../src/application/index.ts'
import type {
  ConfirmPromptOptions,
  DependencyInstaller,
  InstallRequest,
  PackageManagerDetector,
  ProjectFile,
  ProjectWriter,
  ProjectWriteOptions,
  Prompter,
  SelectPromptOptions,
  TemplateRenderer,
  TemplateRenderRequest,
  TextPromptOptions,
  VersionProvider,
} from '../src/application/index.ts'
import { parseVersionManifest } from '../src/domain/index.ts'
import type { PackageManager, VersionManifest } from '../src/domain/index.ts'
import { CliError } from '../src/shared/index.ts'

const manifest = parseVersionManifest(
  JSON.parse(
    await readFile(
      new URL('../src/config/versions.json', import.meta.url),
      'utf8',
    ),
  ) as unknown,
)
const cwd = join(tmpdir(), 'actview-cli-init-test')

describe('InitProject', () => {
  it('always asks for router and store in interactive mode', async () => {
    const harness = createHarness({ detected: 'pnpm' })
    harness.prompter.confirmValues.push(true, false)
    harness.prompter.selectValues.push('yarn')

    const result = await harness.initProject.execute({
      cwd,
      target: 'demo-app',
      interactive: true,
      install: false,
    })

    expect(
      harness.prompter.calls.filter((call) => call.startsWith('confirm:')),
    ).toEqual([
      'confirm:是否启用 @actview/router 路由？',
      'confirm:是否启用 @actview/store 状态管理？',
    ])
    expect(harness.prompter.calls).toContain('select:使用哪个包管理器？')
    expect(result.features).toEqual({ router: true, store: false })
    expect(result.packageManager).toBe('yarn')
    expect(harness.renderer.requests[0]?.plan.templateLayers).toEqual([
      'base',
      'router',
    ])
    expect(
      harness.renderer.requests[0]?.context.dependencies,
    ).not.toHaveProperty('@actview/store')
    expect(harness.writer.options).toEqual({
      targetDir: resolve(cwd, 'demo-app'),
      force: false,
    })
  })

  it('does not let --yes answer router/store implicitly', async () => {
    const harness = createHarness()

    const error = await expectCliError(
      harness.initProject.execute({
        cwd,
        target: 'demo-app',
        interactive: true,
        yes: true,
        packageManager: 'npm',
        install: false,
      }),
      'MISSING_FEATURE_CHOICE',
    )

    expect(error.hint).toContain('--yes 不会替你作答')
    expect(harness.renderer.requests).toHaveLength(0)
    expect(harness.writer.files).toBeUndefined()
    expect(harness.prompter.calls).toEqual([])
  })

  it('creates the selected combination without prompts when all flags are present', async () => {
    const harness = createHarness({ detected: 'npm' })

    const result = await harness.initProject.execute({
      cwd,
      target: 'packages/demo-app',
      router: false,
      store: true,
      packageManager: 'pnpm',
      install: false,
      yes: true,
      interactive: false,
      force: true,
    })

    expect(harness.prompter.calls).toEqual([])
    expect(result.projectName).toBe('demo-app')
    expect(result.targetDir).toBe(resolve(cwd, 'packages/demo-app'))
    expect(result.features).toEqual({ router: false, store: true })
    expect(result.packageManager).toBe('pnpm')
    expect(result.installed).toBe(false)
    expect(harness.renderer.requests[0]?.plan.templateLayers).toEqual([
      'base',
      'store',
      'pnpm',
    ])
    expect(harness.renderer.requests[0]?.context).toMatchObject({
      router: false,
      store: true,
      installCommand: 'pnpm install',
      devCommand: 'pnpm dev',
    })
    expect(harness.writer.options).toEqual({
      targetDir: resolve(cwd, 'packages/demo-app'),
      force: true,
    })
  })

  it('installs dependencies with the selected package manager when requested', async () => {
    const harness = createHarness()

    const result = await harness.initProject.execute({
      cwd,
      target: 'installed-app',
      router: true,
      store: true,
      packageManager: 'bun',
      install: true,
      yes: true,
      interactive: false,
    })

    expect(result.installed).toBe(true)
    expect(result.installCommand).toBe('bun install')
    expect(result.devCommand).toBe('bun run dev')
    expect(harness.installer.requests).toEqual([
      {
        targetDir: resolve(cwd, 'installed-app'),
        packageManager: 'bun',
      },
    ])
  })

  it('reports install failure but keeps the generated project', async () => {
    const harness = createHarness()
    harness.installer.failure = new Error('network down')

    const error = await expectCliError(
      harness.initProject.execute({
        cwd,
        target: 'failed-install-app',
        router: true,
        store: false,
        packageManager: 'npm',
        install: true,
        yes: true,
        interactive: false,
      }),
      'DEPENDENCY_INSTALL_FAILED',
    )

    expect(error.message).toContain('项目已生成')
    expect(error.hint).toContain('npm install')
    expect(harness.writer.options).toBeDefined()
  })

  it('asks for the project target when needed and validates it', async () => {
    const harness = createHarness()
    harness.prompter.textValues.push('fresh-app')

    const result = await harness.initProject.execute({
      cwd,
      interactive: true,
      router: false,
      store: false,
      packageManager: 'npm',
      install: false,
    })

    expect(harness.prompter.calls).toEqual(['text:项目名称或目录'])
    expect(result.targetDir).toBe(resolve(cwd, 'fresh-app'))
  })

  it('requires a target in non-interactive mode', async () => {
    const harness = createHarness()
    await expectCliError(
      harness.initProject.execute({
        cwd,
        router: true,
        store: true,
        packageManager: 'npm',
        yes: true,
        interactive: false,
      }),
      'MISSING_PROJECT_TARGET',
    )
  })
})

interface HarnessOptions {
  detected?: PackageManager
}

function createHarness(options: HarnessOptions = {}) {
  const prompter = new FakePrompter()
  const renderer = new FakeTemplateRenderer()
  const writer = new FakeProjectWriter()
  const installer = new FakeDependencyInstaller()
  const initProject = new InitProject({
    prompter,
    packageManagerDetector: new FakePackageManagerDetector(options.detected),
    versionProvider: new FakeVersionProvider(manifest),
    templateRenderer: renderer,
    projectWriter: writer,
    dependencyInstaller: installer,
  })
  return { initProject, prompter, renderer, writer, installer }
}

class FakePrompter implements Prompter {
  calls: string[] = []
  textValues: string[] = []
  confirmValues: boolean[] = []
  selectValues: string[] = []

  async text(options: TextPromptOptions): Promise<string> {
    this.calls.push(`text:${options.message}`)
    return this.textValues.shift() ?? options.initialValue ?? ''
  }

  async confirm(options: ConfirmPromptOptions): Promise<boolean> {
    this.calls.push(`confirm:${options.message}`)
    return this.confirmValues.shift() ?? options.initialValue
  }

  async select<T extends string>(options: SelectPromptOptions<T>): Promise<T> {
    this.calls.push(`select:${options.message}`)
    return (this.selectValues.shift() ??
      options.initialValue ??
      options.options[0]!.value) as T
  }
}

class FakePackageManagerDetector implements PackageManagerDetector {
  private readonly detected: PackageManager | undefined

  constructor(detected: PackageManager | undefined) {
    this.detected = detected
  }

  detect(): PackageManager | undefined {
    return this.detected
  }
}

class FakeVersionProvider implements VersionProvider {
  private readonly manifest: VersionManifest

  constructor(manifest: VersionManifest) {
    this.manifest = manifest
  }

  getManifest(): VersionManifest {
    return this.manifest
  }
}

class FakeTemplateRenderer implements TemplateRenderer {
  requests: TemplateRenderRequest[] = []

  async render(
    request: TemplateRenderRequest,
  ): Promise<readonly ProjectFile[]> {
    this.requests.push(request)
    return [
      {
        path: 'marker.json',
        contents: JSON.stringify(request.plan),
      },
    ]
  }
}

class FakeProjectWriter implements ProjectWriter {
  files: readonly ProjectFile[] | undefined
  options: ProjectWriteOptions | undefined

  async write(
    files: readonly ProjectFile[],
    options: ProjectWriteOptions,
  ): Promise<void> {
    this.files = files
    this.options = options
  }
}

class FakeDependencyInstaller implements DependencyInstaller {
  requests: InstallRequest[] = []
  failure: Error | undefined

  async install(request: InstallRequest): Promise<void> {
    this.requests.push(request)
    if (this.failure) throw this.failure
  }
}

async function expectCliError(
  promise: Promise<unknown>,
  code: string,
): Promise<CliError> {
  try {
    await promise
  } catch (error) {
    expect(error).toBeInstanceOf(CliError)
    const cliError = error as CliError
    expect(cliError.code).toBe(code)
    return cliError
  }
  throw new Error(`Expected CliError with code ${code}`)
}
