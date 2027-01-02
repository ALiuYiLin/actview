import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CliError } from '../shared/index.ts'

export interface PackageLayout {
  rootDir: string
  version: string
  templatesDir: string
  versionsManifestPath: string
}

export function resolvePackageLayout(
  moduleUrl: string = import.meta.url,
): PackageLayout {
  const modulePath = fileURLToPath(moduleUrl)
  let currentDir = dirname(modulePath)
  let rootDir: string | undefined
  let version: string | undefined

  while (true) {
    const packageFile = join(currentDir, 'package.json')
    if (existsSync(packageFile)) {
      try {
        const pkg = JSON.parse(readFileSync(packageFile, 'utf8')) as {
          name?: unknown
          version?: unknown
        }
        if (pkg.name === '@actview/cli' && typeof pkg.version === 'string') {
          rootDir = currentDir
          version = pkg.version
          break
        }
      } catch {
        // 尝试继续向上查找 CLI 自己的 package.json。
      }
    }
    const parentDir = dirname(currentDir)
    if (parentDir === currentDir) break
    currentDir = parentDir
  }

  if (!rootDir || !version) {
    throw new CliError('找不到 @actview/cli 的包根目录', {
      code: 'PACKAGE_LAYOUT_NOT_FOUND',
    })
  }

  const bundled = modulePath.split(sep).includes('dist')
  const preferredManifest = join(
    rootDir,
    bundled ? 'dist/config/versions.json' : 'src/config/versions.json',
  )
  const fallbackManifest = join(
    rootDir,
    bundled ? 'src/config/versions.json' : 'dist/config/versions.json',
  )

  return {
    rootDir,
    version,
    templatesDir: join(rootDir, 'templates'),
    versionsManifestPath: existsSync(preferredManifest)
      ? preferredManifest
      : fallbackManifest,
  }
}
