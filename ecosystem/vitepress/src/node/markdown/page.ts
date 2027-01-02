// 框架无关的 Markdown 页面管线。
//
// 负责：页面 Markdown 渲染、includes、动态参数、rewrites、frontmatter、
// headers、标题/描述、lastUpdated、dead links、transformPageData 与缓存。
//
// 不负责：把页面源码组装成 Vue SFC 或 ActView 组件模块。页面模块组装属于
// 独立的页面编译器；这里只产出 HTML、页面元数据和原始 env/blocks。

import { resolveTitleFromToken } from '@mdit-vue/shared'
import { createDebug } from 'obug'
import fs from 'fs-extra'
import { LRUCache } from 'lru-cache'
import path from 'node:path'
import type { SiteConfig } from '../config'
import {
  createMarkdownRenderer,
  type MarkdownOptions,
  type MarkdownRenderer,
} from './markdown'
import { getPageDataTransformer } from '../plugins/dynamicRoutesPlugin'
import {
  EXTERNAL_URL_RE,
  getLocaleForPath,
  slash,
  treatAsHtml,
  type HeadConfig,
  type MarkdownEnv,
  type PageData,
} from '../shared'
import { getGitTimestamp } from '../utils/getGitTimestamp'
import { processIncludes } from '../utils/processIncludes'

const debug = createDebug('vitepress:md')
const cache = new LRUCache<string, MarkdownPageResult>({ max: 1024 })

export interface MarkdownPageResult {
  /** markdown-it 渲染得到的 HTML。 */
  html: string
  pageData: PageData
  deadLinks: { url: string; file: string; line?: number }[]
  includes: string[]
  /** markdown-it 环境，保留原始 blocks 和插件元数据供页面编译器消费。 */
  env: MarkdownEnv
}

export function clearPageCache(relativePath?: string) {
  if (!relativePath) {
    cache.clear()
    return
  }

  relativePath = JSON.stringify({ relativePath }).slice(1)
  cache.find((_, key) => key.endsWith(relativePath!) && cache.delete(key))
}

let __pages: string[] = []
let __dynamicRoutes = new Map<string, [string, string]>()
let __rewrites = new Map<string, string>()
let __ts: number

function getResolutionCache(siteConfig: SiteConfig) {
  // @ts-expect-error internal
  if (siteConfig.__dirty) {
    __pages = siteConfig.pages.map((p) => slash(p.replace(/\.md$/, '')))

    __dynamicRoutes = new Map(
      siteConfig.dynamicRoutes.map((r) => [
        r.fullPath,
        [slash(path.join(siteConfig.srcDir, r.route)), r.loaderPath],
      ]),
    )

    __rewrites = new Map(
      Object.entries(siteConfig.rewrites.map).map(([key, value]) => [
        slash(path.join(siteConfig.srcDir, key)),
        slash(path.join(siteConfig.srcDir, value!)),
      ]),
    )

    __ts = Date.now()

    // @ts-expect-error internal
    siteConfig.__dirty = false
  }

  return {
    pages: __pages,
    dynamicRoutes: __dynamicRoutes,
    rewrites: __rewrites,
    ts: __ts,
  }
}

export async function createMarkdownPageRenderFn(
  srcDir: string,
  options: MarkdownOptions = {},
  base = '/',
  includeLastUpdatedData = false,
  cleanUrls = false,
  siteConfig: SiteConfig,
) {
  const md = await createMarkdownRenderer(
    srcDir,
    options,
    base,
    siteConfig?.logger,
  )

  return async (
    src: string,
    file: string,
    publicDir: string,
  ): Promise<MarkdownPageResult> => {
    const { pages, dynamicRoutes, rewrites, ts } =
      getResolutionCache(siteConfig)

    const dynamicRoute = dynamicRoutes.get(file)
    const fileOrig = dynamicRoute?.[0] || file
    const transformPageData = [
      siteConfig?.transformPageData,
      getPageDataTransformer(dynamicRoute?.[1]!),
    ].filter((fn) => fn != null)

    file = rewrites.get(file) || file
    const relativePath = slash(path.relative(srcDir, file))

    const cacheKey = JSON.stringify({
      src,
      ts,
      relativePath,
      root: siteConfig?.root,
    })
    if (options.cache !== false) {
      const cached = cache.get(cacheKey)
      if (cached) {
        debug(`[cache hit] ${relativePath}`)
        return cached
      }
    }

    const start = Date.now()

    // resolve params for dynamic routes
    let params
    src = src.replace(
      /^__VP_PARAMS_START([^]+?)__VP_PARAMS_END__/,
      (_, paramsString) => {
        params = JSON.parse(paramsString)
        return ''
      },
    )

    // resolve includes
    const includes: string[] = []
    src = processIncludes(md, srcDir, src, fileOrig, includes, cleanUrls)

    const localeIndex = getLocaleForPath(siteConfig?.site, relativePath)

    // reset env before render
    const env: MarkdownEnv = {
      path: file,
      relativePath,
      cleanUrls,
      includes,
      realPath: fileOrig,
      localeIndex,
    }
    const html = await md.renderAsync(src, env)
    const {
      content,
      frontmatter = {},
      headers = [],
      linkLines = [],
      links = [],
      title = '',
    } = env
    const contentLineOffset = countLineBreaks(
      content && src.endsWith(content) ? src.slice(0, -content.length) : '',
    )

    const deadLinks: MarkdownPageResult['deadLinks'] = []
    const recordDeadLink = (url: string, line?: number) => {
      deadLinks.push(
        line == null ? { url, file: fileOrig } : { url, file: fileOrig, line },
      )
    }

    function shouldIgnoreDeadLink(url: string) {
      if (!siteConfig.ignoreDeadLinks) {
        return false
      }
      if (siteConfig.ignoreDeadLinks === true) {
        return true
      }
      if (siteConfig.ignoreDeadLinks === 'localhostLinks') {
        return url.replace(EXTERNAL_URL_RE, '').startsWith('//localhost')
      }

      return siteConfig.ignoreDeadLinks.some((ignore) => {
        if (typeof ignore === 'string') return url === ignore
        if (ignore instanceof RegExp) return ignore.test(url)
        if (typeof ignore === 'function') return ignore(url, fileOrig)
        return false
      })
    }

    if (links && siteConfig.ignoreDeadLinks !== true) {
      const dir = path.dirname(file)
      for (const [index, rawUrl] of links.entries()) {
        let url = rawUrl
        const line =
          linkLines[index] == null
            ? undefined
            : linkLines[index] + contentLineOffset
        const { pathname } = new URL(url, 'http://a.com')
        if (!treatAsHtml(pathname)) continue

        url = url.replace(/[?#].*$/, '').replace(/\.(html|md)$/, '')
        if (url.endsWith('/')) url += `index`

        let resolved = decodeURIComponent(
          slash(
            url.startsWith('/')
              ? url.slice(1)
              : path.relative(srcDir, path.resolve(dir, url)),
          ),
        )
        resolved =
          siteConfig?.rewrites.inv[resolved + '.md']?.slice(0, -3) || resolved

        if (
          !pages.includes(resolved) &&
          !fs.existsSync(path.resolve(dir, publicDir, `${resolved}.html`)) &&
          !shouldIgnoreDeadLink(url)
        ) {
          recordDeadLink(url, line)
        }
      }
    }

    let pageData: PageData = {
      title: inferTitle(md, frontmatter, title),
      titleTemplate: frontmatter.titleTemplate as any,
      description: inferDescription(frontmatter),
      frontmatter,
      headers,
      params,
      relativePath,
      filePath: slash(path.relative(srcDir, fileOrig)),
    }

    if (includeLastUpdatedData && frontmatter.lastUpdated !== false) {
      if (frontmatter.lastUpdated instanceof Date) {
        pageData.lastUpdated = +frontmatter.lastUpdated
      } else {
        pageData.lastUpdated = await getGitTimestamp(fileOrig)
      }
    }

    for (const fn of transformPageData) {
      if (fn) {
        const dataToMerge = await fn(pageData, { siteConfig })
        if (dataToMerge) pageData = { ...pageData, ...dataToMerge }
      }
    }

    debug(`[render] ${file} in ${Date.now() - start}ms.`)

    const result = { html, pageData, deadLinks, includes, env }
    if (options.cache !== false) cache.set(cacheKey, result)
    return result
  }
}

const inferTitle = (
  md: MarkdownRenderer,
  frontmatter: Record<string, any>,
  title: string,
) => {
  if (typeof frontmatter.title === 'string') {
    const titleToken = md.parseInline(frontmatter.title, {})[0]
    if (titleToken) {
      return resolveTitleFromToken(titleToken, {
        shouldAllowHtml: false,
        shouldEscapeText: false,
      })
    }
  }
  return title
}

const inferDescription = (frontmatter: Record<string, any>) => {
  const { description, head } = frontmatter

  if (description !== undefined) {
    return description
  }

  return (head && getHeadMetaContent(head, 'description')) || ''
}

function countLineBreaks(str: string) {
  return str.match(/\r?\n/g)?.length ?? 0
}

const getHeadMetaContent = (head: HeadConfig[], name: string) => {
  if (!head || !head.length) {
    return undefined
  }

  const meta = head.find(([tag, attrs = {}]) => {
    return tag === 'meta' && attrs.name === name && attrs.content
  })

  return meta && meta[1].content
}
