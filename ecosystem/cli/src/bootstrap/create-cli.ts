import { InitProject } from '../application/index.ts'
import { runCli } from '../cli/index.ts'
import {
  AtomicProjectWriter,
  BundledVersionProvider,
  ClackPrompter,
  EnvironmentPackageManagerDetector,
  HandlebarsTemplateRenderer,
  SpawnDependencyInstaller,
} from '../infrastructure/index.ts'
import { resolvePackageLayout } from './package-layout.ts'
import type { Cli } from './types.ts'

export function createCli(): Cli {
  const layout = resolvePackageLayout()
  const versionProvider = new BundledVersionProvider(
    layout.versionsManifestPath,
  )
  const initProject = new InitProject({
    prompter: new ClackPrompter(),
    packageManagerDetector: new EnvironmentPackageManagerDetector(process.env),
    versionProvider,
    templateRenderer: new HandlebarsTemplateRenderer(layout.templatesDir),
    projectWriter: new AtomicProjectWriter(),
    dependencyInstaller: new SpawnDependencyInstaller(),
  })

  return {
    run(argv, runtime = {}) {
      return runCli(
        argv,
        { initProject },
        {
          cwd: runtime.cwd ?? process.cwd(),
          interactive:
            runtime.interactive ??
            (Boolean(process.stdin.isTTY) && Boolean(process.stdout.isTTY)),
          version: layout.version,
        },
      )
    },
  }
}
