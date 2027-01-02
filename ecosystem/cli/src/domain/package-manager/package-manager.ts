export const PACKAGE_MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'] as const

export type PackageManager = (typeof PACKAGE_MANAGERS)[number]

export function isPackageManager(value: unknown): value is PackageManager {
  return (
    typeof value === 'string' &&
    PACKAGE_MANAGERS.includes(value as PackageManager)
  )
}
