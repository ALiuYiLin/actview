import { readdir } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import type { TemplateLayer } from '../../domain/index.ts'
import { CliError } from '../../shared/index.ts'

export interface TemplateFileEntry {
  layer: TemplateLayer
  absolutePath: string
  outputPath: string
  render: boolean
}

const LAYER_DIRECTORIES: Record<TemplateLayer, string> = {
  base: 'base',
  router: 'features/router',
  store: 'features/store',
  pnpm: 'overlays/pnpm',
}

export async function collectTemplateFiles(
  templatesRoot: string,
  layers: readonly TemplateLayer[],
): Promise<TemplateFileEntry[]> {
  const files: TemplateFileEntry[] = []
  const seenOutputPaths = new Map<string, TemplateFileEntry>()

  for (const layer of layers) {
    const layerRoot = join(templatesRoot, LAYER_DIRECTORIES[layer])
    let relativePaths: string[]
    try {
      relativePaths = await walkFiles(layerRoot)
    } catch (error) {
      throw new CliError(`无法读取模板目录：${layerRoot}`, {
        code: 'TEMPLATE_LAYER_NOT_FOUND',
        cause: error,
      })
    }

    for (const relativePath of relativePaths) {
      const absolutePath = join(layerRoot, relativePath)
      const render = relativePath.endsWith('.hbs')
      const outputPath = mapOutputPath(relativePath)
      const entry: TemplateFileEntry = {
        layer,
        absolutePath,
        outputPath,
        render,
      }
      const duplicate = seenOutputPaths.get(outputPath)
      if (duplicate) {
        throw new CliError(
          `模板输出路径冲突：${outputPath}（${duplicate.layer} 与 ${layer}）`,
          { code: 'TEMPLATE_OUTPUT_CONFLICT' },
        )
      }
      seenOutputPaths.set(outputPath, entry)
      files.push(entry)
    }
  }

  return files
}

async function walkFiles(root: string, current = root): Promise<string[]> {
  const entries = await readdir(current, { withFileTypes: true })
  entries.sort((left, right) => left.name.localeCompare(right.name))

  const files: string[] = []
  for (const entry of entries) {
    const absolutePath = join(current, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(root, absolutePath)))
    } else if (entry.isFile()) {
      files.push(relative(root, absolutePath).split(sep).join('/'))
    }
  }
  return files
}

function mapOutputPath(relativePath: string): string {
  const withoutExtension = relativePath.endsWith('.hbs')
    ? relativePath.slice(0, -4)
    : relativePath
  const segments = withoutExtension.split('/')
  const fileName = segments[segments.length - 1]
  if (fileName === '_gitignore') {
    segments[segments.length - 1] = '.gitignore'
  }
  return segments.join('/')
}
