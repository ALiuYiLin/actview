import fs from 'node:fs/promises'
import path from 'node:path'
import {
  createPathsMatcher,
  getTsconfig,
} from 'get-tsconfig'
import type { TsConfigResult } from 'get-tsconfig'
import type { ProjectPathResolver } from '../../application/index.ts'
import type {
  ProjectAliases,
  ProjectPaths,
} from '../../domain/index.ts'
import { deriveUiAlias } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

const CONFIG_NAMES = ['tsconfig.json', 'jsconfig.json'] as const

function toProjectPath(cwd: string, absolutePath: string): string {
  const relative = path.relative(cwd, absolutePath)
  return relative.split(path.sep).join('/')
}

function assertInsideProject(
  cwd: string,
  absolutePath: string,
  alias: string,
): string {
  const relative = path.relative(cwd, absolutePath)
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new CliError(`路径别名 "${alias}" 指向项目目录之外`, {
      code: 'ALIAS_OUTSIDE_PROJECT',
      hint: '请让 components.json 中的 aliases 指向当前项目内部目录。',
    })
  }
  return absolutePath
}

function isExplicitPath(alias: string): boolean {
  return alias.startsWith('.') || path.isAbsolute(alias)
}

function resolveFromTsconfig(
  alias: string,
  tsconfig: TsConfigResult,
): string | undefined {
  const compilerOptions = tsconfig.config.compilerOptions
  const paths = compilerOptions?.paths ?? {}
  const configDir = path.dirname(tsconfig.path)
  const baseUrl = compilerOptions?.baseUrl ?? '.'
  const resolvedBaseUrl = path.resolve(configDir, baseUrl)

  // get-tsconfig's matcher needs a wildcard segment to resolve aliases. Also
  // handle the common case where the alias is exactly the prefix of a
  // `prefix/*` mapping, such as `@app` for `@app/*` or `@/components` for
  // `@/components/*`.
  for (const [pattern, mappings] of Object.entries(paths).sort(
    ([left], [right]) => right.length - left.length,
  )) {
    const cleanPattern = pattern.replace(/\/\*$/, '')
    if (
      cleanPattern !== alias
      || !Array.isArray(mappings)
      || mappings.length === 0
    ) {
      continue
    }
    const mapping = String(mappings[0]).replace(/\/\*$/, '')
    return path.resolve(resolvedBaseUrl, mapping)
  }

  const matcher = createPathsMatcher(tsconfig)
  const matches = matcher?.(alias) ?? []
  if (matches[0]) {
    return path.isAbsolute(matches[0])
      ? matches[0]
      : path.resolve(path.dirname(tsconfig.path), matches[0])
  }

  return undefined
}

async function findTsconfig(
  cwd: string,
): Promise<TsConfigResult | null> {
  for (const name of CONFIG_NAMES) {
    const file = path.join(cwd, name)
    try {
      await fs.access(file)
    } catch {
      continue
    }
    try {
      const config = getTsconfig(file, name)
      if (config) return config
    } catch {
      return null
    }
  }
  return null
}

export class TsconfigProjectPathResolver implements ProjectPathResolver {
  async resolve(
    cwd: string,
    aliases: ProjectAliases,
  ): Promise<ProjectPaths> {
    const projectRoot = path.resolve(cwd)
    const warnings: string[] = []
    const tsconfig = await findTsconfig(projectRoot)

    const resolveAlias = (
      alias: string,
      fallbackRelative: string,
      fallbackHint: string,
    ): string => {
      let resolved: string | undefined
      if (isExplicitPath(alias)) {
        resolved = path.resolve(projectRoot, alias)
      } else if (tsconfig) {
        resolved = resolveFromTsconfig(alias, tsconfig)
      }

      if (!resolved) {
        warnings.push(
          `无法解析路径别名 "${alias}"，已回退到 ${fallbackHint}。请检查 tsconfig.json 或 jsconfig.json 的 compilerOptions.paths。`,
        )
        resolved = path.resolve(projectRoot, fallbackRelative)
      }
      return assertInsideProject(projectRoot, resolved, alias)
    }

    const componentsDir = resolveAlias(
      aliases.components,
      'components',
      'components/',
    )
    const uiDir = aliases.ui === deriveUiAlias(aliases.components)
      ? path.join(componentsDir, 'ui')
      : resolveAlias(
          aliases.ui,
          path.relative(projectRoot, path.join(componentsDir, 'ui')),
          `${toProjectPath(projectRoot, path.join(componentsDir, 'ui')) || '.'}/`,
        )
    const themeFile = path.join(componentsDir, 'theme.css')

    return {
      componentsDir: toProjectPath(projectRoot, componentsDir),
      uiDir: toProjectPath(projectRoot, uiDir),
      themeFile: toProjectPath(projectRoot, themeFile),
      warnings,
    }
  }
}
