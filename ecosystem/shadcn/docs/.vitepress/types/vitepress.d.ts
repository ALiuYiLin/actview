export interface MarkdownRenderer {
  use: (...args: any[]) => any
  [key: string]: any
}

export interface UserConfig {
  title?: string
  description?: string
  lang?: string
  lastUpdated?: boolean
  cleanUrls?: boolean
  srcExclude?: string[]
  head?: any[]
  markdown?: {
    headers?: boolean
    lineNumbers?: boolean
    codeCopyButtonTitle?: string
    config?: (md: MarkdownRenderer) => void
    [key: string]: any
  }
  themeConfig?: any
  [key: string]: any
}

export interface Theme {
  extends?: Theme
  [key: string]: any
}

export declare function defineConfig(config: UserConfig): UserConfig

export declare const inBrowser: boolean
export declare function useData<T = any>(): any
