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
    return {
      components: listComponentNames(),
      themes: await this.dependencies.componentSourceProvider.listThemes(),
    }
  }
}
