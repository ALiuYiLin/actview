import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  rename,
  rm,
  rmdir,
  stat,
  writeFile,
} from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import type {
  ProjectFile,
  ProjectWriteOptions,
  ProjectWriter,
} from '../../application/index.ts'
import { CliError } from '../../shared/index.ts'

export class AtomicProjectWriter implements ProjectWriter {
  async write(
    files: readonly ProjectFile[],
    options: ProjectWriteOptions,
  ): Promise<void> {
    const targetDir = resolve(options.targetDir)
    let targetExists = false
    let targetIsEmpty = false

    try {
      try {
        const targetStats = await stat(targetDir)
        targetExists = true
        if (!targetStats.isDirectory()) {
          throw new CliError(`目标路径已存在且不是目录：${targetDir}`, {
            code: 'TARGET_NOT_DIRECTORY',
          })
        }
        targetIsEmpty = (await readdir(targetDir)).length === 0
        if (!targetIsEmpty && !options.force) {
          throw new CliError(`目标目录已存在且不为空：${targetDir}`, {
            code: 'TARGET_DIRECTORY_NOT_EMPTY',
            hint: '确认要覆盖生成文件时，请追加 --force。',
          })
        }
      } catch (error) {
        if (error instanceof CliError) throw error
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      }

      await mkdir(dirname(targetDir), { recursive: true })
      const stagingDir = await mkdtemp(
        join(dirname(targetDir), '.actview-cli-'),
      )

      try {
        for (const file of files) {
          const outputPath = resolve(stagingDir, file.path)
          const pathFromStaging = relative(stagingDir, outputPath)
          if (
            !pathFromStaging ||
            pathFromStaging.startsWith('..') ||
            isAbsolute(pathFromStaging)
          ) {
            throw new CliError(`非法的模板输出路径：${file.path}`, {
              code: 'INVALID_TEMPLATE_OUTPUT_PATH',
            })
          }
          await mkdir(dirname(outputPath), { recursive: true })
          await writeFile(outputPath, file.contents)
        }

        if (!targetExists) {
          await rename(stagingDir, targetDir)
        } else if (targetIsEmpty) {
          await rmdir(targetDir)
          await rename(stagingDir, targetDir)
        } else {
          // 已存在的目录使用覆盖合并，保留模板之外的现有文件。
          await cp(stagingDir, targetDir, { recursive: true, force: true })
        }
      } finally {
        await rm(stagingDir, { recursive: true, force: true }).catch(() => {})
      }
    } catch (error) {
      if (error instanceof CliError) throw error
      throw new CliError(`无法写入项目目录：${targetDir}`, {
        code: 'PROJECT_WRITE_FAILED',
        hint: '请检查目录权限后重试。',
        cause: error,
      })
    }
  }
}
