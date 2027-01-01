import type { ComponentName } from '../../domain/index.ts'

export interface ListCatalogResult {
  components: readonly ComponentName[]
  styles: readonly string[]
  baseColors: readonly string[]
  themes: readonly string[]
  chartColors: readonly string[]
  fonts: readonly string[]
  headings: readonly string[]
  radii: readonly string[]
}
