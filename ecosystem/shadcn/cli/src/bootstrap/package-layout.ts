import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export interface PackageLayout {
  version: string
}

export function resolvePackageLayout(): PackageLayout {
  const packageJsonPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    '..',
    'package.json',
  )
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')) as {
    version?: string
  }
  return { version: pkg.version ?? '0.0.0' }
}
