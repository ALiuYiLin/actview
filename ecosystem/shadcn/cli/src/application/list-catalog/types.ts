import type { ComponentName } from '../../domain/index.ts'

export interface ListCatalogResult {
  components: readonly ComponentName[]
  themes: readonly string[]
}
