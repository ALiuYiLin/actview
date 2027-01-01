export interface ProjectFile {
  /** 相对于项目根目录的路径，统一使用 `/` 分隔。 */
  path: string
  contents: string
  /** 文件已存在时保留现有内容，除非 --force。 */
  skipIfExists?: boolean
}

export interface ProjectWriteOptions {
  targetDir: string
  force: boolean
}

export interface ProjectWriteResult {
  written: string[]
  skipped: string[]
}

export interface ProjectWriter {
  write(
    files: readonly ProjectFile[],
    options: ProjectWriteOptions,
  ): Promise<ProjectWriteResult>
}
