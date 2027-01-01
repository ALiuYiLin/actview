import {
  AddComponent,
  InitTheme,
  ListCatalog,
} from '../application/index.ts'
import { runCli } from '../cli/index.ts'
import {
  IncrementalProjectWriter,
  JsonProjectConfigStore,
  PackageComponentSourceProvider,
  TsconfigProjectPathResolver,
} from '../infrastructure/index.ts'
import { resolvePackageLayout } from './package-layout.ts'
import type { Cli } from './types.ts'

export function createCli(): Cli {
  const layout = resolvePackageLayout()
  const componentSourceProvider = new PackageComponentSourceProvider()
  const projectWriter = new IncrementalProjectWriter()
  const projectConfigStore = new JsonProjectConfigStore()
  const projectPathResolver = new TsconfigProjectPathResolver()
  const addComponent = new AddComponent({
    componentSourceProvider,
    projectConfigStore,
    projectPathResolver,
    projectWriter,
  })
  const initTheme = new InitTheme({
    componentSourceProvider,
    projectConfigStore,
    projectPathResolver,
    projectWriter,
  })
  const listCatalog = new ListCatalog({ componentSourceProvider })

  return {
    run(argv, runtime = {}) {
      return runCli(
        argv,
        { addComponent, initTheme, listCatalog },
        {
          cwd: runtime.cwd ?? process.cwd(),
          version: layout.version,
        },
      )
    },
  }
}
