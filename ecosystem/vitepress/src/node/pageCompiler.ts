// 页面编译器接口。
//
// Node 层负责 Markdown→HTML、页面元数据和模块加载编排；将页面结果转换为
// ActView 可执行模块的编译器由独立实现提供（后续的 markdownToActView）。
// 本接口只定义两者的交接边界，不包含页面组件源码生成。

import type { SiteConfig } from './config'
import type { MarkdownPageResult } from './markdown/page'

export interface PageCompilerContext {
  /** Markdown 源文件绝对路径。 */
  id: string
  /** 当前站点配置。 */
  siteConfig: SiteConfig
  /** 是否正在生成 SSR bundle。 */
  ssr: boolean
}

export interface PageCompilerResult {
  /** 可直接交给 Vite 模块图的 JavaScript 源码。 */
  code: string
  map?: unknown
}

export type PageCompiler = (
  page: MarkdownPageResult,
  context: PageCompilerContext
) => PageCompilerResult | Promise<PageCompilerResult>
