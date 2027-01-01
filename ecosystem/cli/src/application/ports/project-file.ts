export interface ProjectFile {
  /** 相对于生成项目根目录的路径，统一使用 `/` 分隔。 */
  path: string
  contents: string | Uint8Array
}
