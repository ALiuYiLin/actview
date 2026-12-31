declare const __VP_HASH_MAP__: Record<string, string>
declare const __VP_LOCAL_SEARCH__: boolean
declare const __ALGOLIA__: boolean
declare const __CARBON__: boolean
declare const __ASSETS_DIR__: string

declare module '@siteData' {
  import type { SiteData } from '@actview/vitepress'
  const data: SiteData
  export default data
}

declare module '@theme/index' {
  import type { Theme } from '@actview/vitepress'
  const theme: Theme
  export default theme
}

declare module '@localSearchIndex' {
  const data: Record<string, () => Promise<{ default: string }>>
  export default data
}

declare module 'mark.js/src/vanilla.js' {
  import type Mark from 'mark.js'
  const mark: typeof Mark
  export default mark
}

declare module '*.css?scoped' {
  const css: string
  export default css
}
