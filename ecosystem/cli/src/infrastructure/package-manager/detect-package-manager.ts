import { isPackageManager } from '../../domain/index.ts'
import type { PackageManager } from '../../domain/index.ts'
import type { PackageManagerDetector } from '../../application/index.ts'

type Environment = Readonly<Record<string, string | undefined>>

export class EnvironmentPackageManagerDetector implements PackageManagerDetector {
  private readonly env: Environment

  constructor(env: Environment = process.env) {
    this.env = env
  }

  detect(): PackageManager | undefined {
    const userAgent = this.env.npm_config_user_agent
    if (!userAgent) return undefined

    const match = /^(npm|pnpm|yarn|bun)\//.exec(userAgent)
    if (!match) return undefined
    return isPackageManager(match[1]) ? match[1] : undefined
  }
}
