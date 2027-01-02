// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolvePackageLayout } from '../src/bootstrap/package-layout.ts'
import { BundledVersionProvider } from '../src/infrastructure/index.ts'

describe('package layout', () => {
  it('finds the CLI package root, templates and manifest in source mode', async () => {
    const layout = resolvePackageLayout()
    const pkg = JSON.parse(
      await readFile(join(layout.rootDir, 'package.json'), 'utf8'),
    ) as { name: string; version: string }

    expect(pkg.name).toBe('@actview/cli')
    expect(layout.version).toBe(pkg.version)
    expect(
      await readFile(
        join(layout.templatesDir, 'base/package.json.hbs'),
        'utf8',
      ),
    ).toContain('{{packageName}}')
    expect(
      new BundledVersionProvider(layout.versionsManifestPath).getManifest()
        .dependencies.actview,
    ).toBe('^5.0.1')
  })
})
