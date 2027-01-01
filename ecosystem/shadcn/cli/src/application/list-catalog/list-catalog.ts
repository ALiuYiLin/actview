import { listComponentNames } from '../../domain/index.ts'
import type { ComponentSourceProvider } from '../ports/index.ts'
import type { ListCatalogResult } from './types.ts'

export interface ListCatalogDependencies {
  componentSourceProvider: ComponentSourceProvider
}

export class ListCatalog {
  private readonly dependencies: ListCatalogDependencies

  constructor(dependencies: ListCatalogDependencies) {
    this.dependencies = dependencies
  }

  async execute(): Promise<ListCatalogResult> {
    const provider = this.dependencies.componentSourceProvider
    return {
      components: listComponentNames(),
      styles: await provider.listStyles(),
      baseColors: await provider.listTokenValues('base-colors'),
      themes: await provider.listTokenValues('accents'),
      chartColors: await provider.listTokenValues('charts'),
      fonts: await provider.listTokenValues('fonts'),
      headings: await provider.listTokenValues('headings'),
      radii: await provider.listTokenValues('radius'),
    }
  }
}
