import type {
  CompleteProjectConfig,
  ProjectConfig,
} from '../../domain/index.ts'

export interface ProjectConfigStore {
  read(cwd: string): Promise<ProjectConfig | null>
  write(cwd: string, config: CompleteProjectConfig): Promise<void>
}
