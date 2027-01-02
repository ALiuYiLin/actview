import fs from 'node:fs/promises'
import path from 'node:path'
import type {
  ProjectFile,
  ProjectWriteOptions,
  ProjectWriteResult,
  ProjectWriter,
} from '../../application/index.ts'
import { CliError } from '../../shared/index.ts'

async function pathExists(file: string): Promise<boolean> {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

export class IncrementalProjectWriter implements ProjectWriter {
  async write(
    files: readonly ProjectFile[],
    options: ProjectWriteOptions,
  ): Promise<ProjectWriteResult> {
    const targetDir = path.resolve(options.targetDir)
    const written: string[] = []
    const skipped: string[] = []

    for (const file of files) {
      const targetPath = path.resolve(targetDir, file.path)
      const relativePath = path.relative(targetDir, targetPath)
      if (
        !relativePath ||
        relativePath.startsWith('..') ||
        path.isAbsolute(relativePath)
      ) {
        throw new CliError(`非法的输出路径：${file.path}`, {
          code: 'INVALID_OUTPUT_PATH',
        })
      }

      if (await pathExists(targetPath)) {
        if (!options.force) {
          if (file.skipIfExists) {
            skipped.push(file.path)
            continue
          }
          throw new CliError(`目标文件已存在：${file.path}`, {
            code: 'FILE_EXISTS',
            hint: '确认要覆盖时请追加 --force。',
          })
        }
      }

      try {
        await fs.mkdir(path.dirname(targetPath), { recursive: true })
        await fs.writeFile(targetPath, file.contents, 'utf8')
        written.push(file.path)
      } catch (error) {
        throw new CliError(`无法写入文件：${file.path}`, {
          code: 'PROJECT_WRITE_FAILED',
          hint: '请检查目标目录权限后重试。',
          cause: error,
        })
      }
    }

    return { written, skipped }
  }
}
