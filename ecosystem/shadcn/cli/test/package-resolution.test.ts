// @vitest-environment node
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { afterEach, describe, expect, it } from 'vitest'
import { resolvePackageRoot } from '../src/infrastructure/packages/package-component-source-provider.ts'
import { CliError } from '../src/shared/index.ts'

const tempDirs: string[] = []

afterEach(async () => {
  await Promise.all(
    tempDirs
      .splice(0)
      .map((dir) => fs.rm(dir, { recursive: true, force: true })),
  )
})

async function createResolver(): Promise<{
  dir: string
  resolve: (specifier: string) => string
}> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'shadcn-resolve-'))
  tempDirs.push(dir)
  const probe = path.join(dir, 'probe.mjs')
  await fs.writeFile(probe, '', 'utf8')
  return { dir, resolve: createRequire(probe).resolve }
}

async function createPackage(
  dir: string,
  name: string,
  manifest: Record<string, unknown>,
): Promise<string> {
  const packageDir = path.join(dir, 'node_modules', ...name.split('/'))
  await fs.mkdir(path.join(packageDir, 'dist', 'esm'), { recursive: true })
  await fs.writeFile(
    path.join(packageDir, 'package.json'),
    JSON.stringify(manifest),
    'utf8',
  )
  await fs.writeFile(
    path.join(packageDir, 'dist', 'esm', 'index.mjs'),
    'export const marker = true\n',
    'utf8',
  )
  return packageDir
}

describe('resolvePackageRoot', () => {
  it('falls back to the package entry when ./package.json is not exported', async () => {
    const { dir, resolve } = await createResolver()
    const name = '@actview/no-package-export'
    const packageDir = await createPackage(dir, name, {
      name,
      version: '0.0.0',
      type: 'module',
      exports: {
        '.': {
          import: './dist/esm/index.mjs',
          default: './dist/esm/index.mjs',
        },
        './*': {
          import: './dist/esm/*.mjs',
          default: './dist/esm/*.mjs',
        },
      },
    })

    const root = resolvePackageRoot(name, resolve)

    expect(await fs.realpath(root)).toBe(await fs.realpath(packageDir))
  })

  it('uses the ./package.json export when the package provides it', async () => {
    const { dir, resolve } = await createResolver()
    const name = '@actview/with-package-export'
    const packageDir = await createPackage(dir, name, {
      name,
      version: '0.0.0',
      type: 'module',
      exports: {
        '.': './dist/esm/index.mjs',
        './package.json': './package.json',
      },
    })

    const root = resolvePackageRoot(name, resolve)

    expect(await fs.realpath(root)).toBe(await fs.realpath(packageDir))
  })

  it('keeps the original resolver error in PACKAGE_NOT_FOUND', async () => {
    const { resolve } = await createResolver()
    let caught: unknown

    try {
      resolvePackageRoot('@actview/missing-package', resolve)
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(CliError)
    const error = caught as CliError
    expect(error.code).toBe('PACKAGE_NOT_FOUND')
    expect(error.message).toBe('无法解析依赖包：@actview/missing-package')
    expect(error.hint).toContain('MODULE_NOT_FOUND')
    expect(error.cause).toBeInstanceOf(Error)
  })

  it('keeps ./package.json exported in the published shadcn manifest', async () => {
    const manifest = JSON.parse(
      await fs.readFile(
        new URL('../../components/package.json', import.meta.url),
        'utf8',
      ),
    ) as {
      exports: Record<string, unknown>
      publishConfig: { exports: Record<string, unknown> }
    }

    expect(manifest.exports['./package.json']).toBe('./package.json')
    expect(manifest.publishConfig.exports['./package.json']).toBe(
      './package.json',
    )
  })

  it('publishes the components.json schema referenced by generated config', async () => {
    const manifest = JSON.parse(
      await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'),
    ) as { files: string[] }
    const schema = JSON.parse(
      await fs.readFile(
        new URL('../schema/components.json', import.meta.url),
        'utf8',
      ),
    ) as {
      $id: string
      properties: {
        aliases: {
          properties: {
            components: { default: string }
            ui: { default: string }
          }
        }
      }
    }

    expect(manifest.files).toContain('schema')
    expect(schema.$id).toBe(
      'https://unpkg.com/@actview/shadcn-cli/schema/components.json',
    )
    expect(schema.properties.aliases.properties.components.default).toBe(
      '@/components',
    )
    expect(schema.properties.aliases.properties.ui.default).toBe(
      '@/components/ui',
    )
  })
})
