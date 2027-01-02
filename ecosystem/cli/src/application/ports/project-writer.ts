import type { ProjectFile } from './project-file.ts'

export interface ProjectWriteOptions {
  targetDir: string
  force: boolean
}

export interface ProjectWriter {
  write(
    files: readonly ProjectFile[],
    options: ProjectWriteOptions,
  ): Promise<void>
}
