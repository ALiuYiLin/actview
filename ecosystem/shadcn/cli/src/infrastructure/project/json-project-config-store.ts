import fs from 'node:fs/promises'
import path from 'node:path'
import type { ProjectConfigStore } from '../../application/index.ts'
import {
  DEFAULT_COMPONENTS_ALIAS,
  DEFAULT_UI_ALIAS,
  deriveUiAlias,
} from '../../domain/index.ts'
import type {
  CompleteProjectConfig,
  ProjectConfig,
} from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

const CONFIG_FILE = 'components.json'
const CONFIG_SCHEMA =
  'https://unpkg.com/@actview/shadcn-cli/schema/components.json'

const THEME_FIELDS = [
  'style',
  'baseColor',
  'theme',
  'chartColor',
  'font',
  'heading',
  'radius',
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function configError(
  file: string,
  message: string,
  cause?: unknown,
): CliError {
  return new CliError(`项目配置无效：${file}（${message}）`, {
    code: 'INVALID_PROJECT_CONFIG',
    hint: '请修正 components.json，或删除后重新执行 shadcn-actview init。',
    cause,
  })
}

function readString(
  record: Record<string, unknown>,
  field: string,
  file: string,
): string | undefined {
  if (!(field in record)) return undefined
  const value = record[field]
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw configError(file, `字段 "${field}" 必须是非空字符串`)
  }
  return value.trim()
}

function readAlias(
  record: Record<string, unknown>,
  field: string,
  file: string,
  fallback: string,
): string {
  if (!(field in record)) return fallback
  const value = record[field]
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw configError(file, `字段 "aliases.${field}" 必须是非空字符串`)
  }
  return value.trim()
}

export class JsonProjectConfigStore implements ProjectConfigStore {
  async read(cwd: string): Promise<ProjectConfig | null> {
    const file = path.join(cwd, CONFIG_FILE)
    let source: string
    try {
      source = await fs.readFile(file, 'utf8')
    } catch (error) {
      if (
        isRecord(error)
        && 'code' in error
        && error.code === 'ENOENT'
      ) {
        return null
      }
      throw new CliError(`无法读取项目配置：${file}`, {
        code: 'PROJECT_CONFIG_READ_FAILED',
        hint: '请检查项目根目录权限后重试。',
        cause: error,
      })
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(source)
    } catch (error) {
      throw configError(file, 'JSON 解析失败', error)
    }
    if (!isRecord(parsed)) {
      throw configError(file, '根节点必须是对象')
    }

    const config: ProjectConfig = {
      aliases: {
        components: DEFAULT_COMPONENTS_ALIAS,
        ui: DEFAULT_UI_ALIAS,
      },
    }
    for (const field of THEME_FIELDS) {
      const value = readString(parsed, field, file)
      if (value !== undefined) config[field] = value
    }

    if ('aliases' in parsed) {
      if (!isRecord(parsed.aliases)) {
        throw configError(file, '字段 "aliases" 必须是对象')
      }
      const components = readAlias(
        parsed.aliases,
        'components',
        file,
        DEFAULT_COMPONENTS_ALIAS,
      )
      config.aliases = {
        components,
        ui: readAlias(
          parsed.aliases,
          'ui',
          file,
          deriveUiAlias(components),
        ),
      }
    }

    return config
  }

  async write(cwd: string, config: CompleteProjectConfig): Promise<void> {
    const file = path.join(cwd, CONFIG_FILE)
    const contents = {
      $schema: CONFIG_SCHEMA,
      style: config.style,
      baseColor: config.baseColor,
      theme: config.theme,
      chartColor: config.chartColor,
      font: config.font,
      heading: config.heading,
      radius: config.radius,
      aliases: {
        components: config.aliases.components,
        ui: config.aliases.ui,
      },
    }
    try {
      await fs.writeFile(
        file,
        `${JSON.stringify(contents, null, 2)}\n`,
        'utf8',
      )
    } catch (error) {
      throw new CliError(`无法写入项目配置：${file}`, {
        code: 'PROJECT_CONFIG_WRITE_FAILED',
        hint: '请检查项目根目录权限后重试。',
        cause: error,
      })
    }
  }
}
