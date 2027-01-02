// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { buildTemplateContext } from '../src/application/index.ts'
import {
  createScaffoldPlan,
  formatCommand,
  getDevCommand,
  getInstallCommand,
  parseVersionManifest,
} from '../src/domain/index.ts'
import type {
  FeatureSelection,
  PackageManager,
  ProjectOptions,
} from '../src/domain/index.ts'
import { HandlebarsTemplateRenderer } from '../src/infrastructure/index.ts'

const manifest = parseVersionManifest(
  JSON.parse(
    await readFile(
      new URL('../src/config/versions.json', import.meta.url),
      'utf8',
    ),
  ) as unknown,
)
const templatesRoot = fileURLToPath(new URL('../templates/', import.meta.url))
const renderer = new HandlebarsTemplateRenderer(templatesRoot)

const featureCases: FeatureSelection[] = [
  { router: false, store: false },
  { router: true, store: false },
  { router: false, store: true },
  { router: true, store: true },
]
const packageManagers: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun']

describe('HandlebarsTemplateRenderer', () => {
  it.each(
    featureCases.flatMap((features) =>
      packageManagers.map((packageManager) => ({ features, packageManager })),
    ),
  )(
    'renders a valid project for router=$features.router store=$features.store pm=$packageManager',
    async ({ features, packageManager }) => {
      const plan = createScaffoldPlan({ features, packageManager, manifest })
      const projectOptions: ProjectOptions = {
        name: 'demo-app',
        targetDir: '/tmp/demo-app',
        features,
        packageManager,
        install: false,
        force: false,
      }
      const files = await renderer.render({
        plan,
        context: buildTemplateContext(projectOptions, plan),
      })
      const fileMap = new Map(files.map((file) => [file.path, file.contents]))
      const texts = files.flatMap((file) =>
        typeof file.contents === 'string' ? [file.contents] : [],
      )

      expect([...fileMap.keys()].some((path) => path.endsWith('.hbs'))).toBe(
        false,
      )
      expect(fileMap.has('_gitignore')).toBe(false)
      expect(fileMap.has('.gitignore')).toBe(true)
      expect(fileMap.has('src/router.ts')).toBe(features.router)
      expect(fileMap.has('src/pages/HomePage.tsx')).toBe(features.router)
      expect(fileMap.has('src/stores/counter.ts')).toBe(features.store)
      expect(fileMap.has('pnpm-workspace.yaml')).toBe(packageManager === 'pnpm')
      expect(fileMap.get('public/favicon.svg')).toBeInstanceOf(Uint8Array)
      expect(texts.some((text) => text.includes('{{'))).toBe(false)

      const pkg = JSON.parse(readText(fileMap, 'package.json')) as {
        dependencies: Record<string, string>
        devDependencies: Record<string, string>
      }
      expect(pkg.dependencies).toHaveProperty('actview', '^5.0.1')
      expect(pkg.dependencies).toHaveProperty('@actview/jsx', '^2.0.0')
      if (features.router) {
        expect(pkg.dependencies).toHaveProperty('@actview/router', '^1.0.20')
      } else {
        expect(Object.hasOwn(pkg.dependencies, '@actview/router')).toBe(false)
      }
      if (features.store) {
        expect(pkg.dependencies).toHaveProperty('@actview/store', '^1.0.0')
      } else {
        expect(Object.hasOwn(pkg.dependencies, '@actview/store')).toBe(false)
      }
      expect(
        Object.values({ ...pkg.dependencies, ...pkg.devDependencies }).some(
          (version) => version.startsWith('workspace:'),
        ),
      ).toBe(false)

      const main = readText(fileMap, 'src/main.tsx')
      expect(main.includes('app.use(createPinia())')).toBe(features.store)
      expect(main.includes('app.use(router)')).toBe(features.router)
      if (features.router && features.store) {
        expect(main.indexOf('app.use(createPinia())')).toBeLessThan(
          main.indexOf('app.use(router)'),
        )
      }

      const counter = readText(fileMap, 'src/components/Counter.tsx')
      expect(counter.includes('useCounterStore')).toBe(features.store)
      expect(counter.includes("from 'actview'")).toBe(!features.store)

      const readme = readText(fileMap, 'README.md')
      expect(readme).toContain(formatCommand(getInstallCommand(packageManager)))
      expect(readme).toContain(formatCommand(getDevCommand(packageManager)))
      expect(readme.includes('未启用')).toBe(
        !features.router || !features.store,
      )
    },
  )
})

function readText(
  files: ReadonlyMap<string, string | Uint8Array>,
  path: string,
): string {
  const contents = files.get(path)
  if (contents === undefined) throw new Error(`Missing rendered file: ${path}`)
  return typeof contents === 'string'
    ? contents
    : Buffer.from(contents).toString('utf8')
}
