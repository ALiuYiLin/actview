import type {
  ProjectAliases,
  ProjectPaths,
} from '../../domain/index.ts'

export interface ProjectPathResolver {
  resolve(cwd: string, aliases: ProjectAliases): Promise<ProjectPaths>
}
