// 页面编译器接口。
//
// Node 层负责 Markdown→HTML、页面元数据和模块加载编排；页面编译器把页面
// 结果转换为 ActView 页面模块源码。生成的模块会作为虚拟 .tsx 模块交给
// ActView 的 Vite 编译器。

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
  /** ActView 页面 TSX 源码。 */
  code: string
  map?: unknown
}

export type PageCompiler = (
  page: MarkdownPageResult,
  context: PageCompilerContext,
) => PageCompilerResult | Promise<PageCompilerResult>
